const crypto = require('crypto');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { processBookingPayment } = require('../services/paymentService');
const { sendBookingConfirmationEmail } = require('../services/emailService');
const { AppError, asyncHandler } = require('../utils/errors');
const { isValidObjectId, isValidEmail, sanitizeString } = require('../utils/validators');

function generateBookingId() {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EVT-${year}-${code}`;
}

const createBooking = asyncHandler(async (req, res) => {
  const { eventId, ticketType, quantity: rawQty, attendeeDetails = {} } = req.body;

  if (!isValidObjectId(eventId)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const quantity = Number(rawQty);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw new AppError('Ticket quantity must be between 1 and 10.', 400);
  }

  const fullName = sanitizeString(attendeeDetails.fullName || req.user.name, 80);
  const email = sanitizeString(attendeeDetails.email || req.user.email, 120).toLowerCase();
  const phone = sanitizeString(attendeeDetails.phone || req.user.phone || '', 30);
  const notes = sanitizeString(attendeeDetails.notes || '', 300);

  if (!fullName || fullName.length < 2) {
    throw new AppError('Attendee full name is required.', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Valid attendee email is required.', 400);
  }

  const targetEvent = await Event.findById(eventId);
  if (!targetEvent) {
    throw new AppError('Event not found.', 404);
  }
  if (targetEvent.status !== 'published') {
    throw new AppError('This event is not open for bookings.', 400);
  }

  const deadlineEnd = new Date(targetEvent.registrationDeadline);
  deadlineEnd.setHours(23, 59, 59, 999);
  if (deadlineEnd < new Date()) {
    throw new AppError('Registration deadline for this event has passed.', 400);
  }

  // Determine authoritative ticket price on the server
  let chosenType = sanitizeString(ticketType, 60) || 'Standard Pass';
  let unitPrice = targetEvent.ticketPrice;

  if (Array.isArray(targetEvent.ticketTypes) && targetEvent.ticketTypes.length > 0) {
    const matched = targetEvent.ticketTypes.find(
      (t) => t.name.toLowerCase() === chosenType.toLowerCase()
    );
    if (matched) {
      chosenType = matched.name;
      unitPrice = matched.price;
    } else {
      chosenType = targetEvent.ticketTypes[0].name;
      unitPrice = targetEvent.ticketTypes[0].price;
    }
  }

  const totalAmount = Number((unitPrice * quantity).toFixed(2));

  // Atomic conditional ticket decrement prevents overselling under concurrent requests
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      availableTickets: { $gte: quantity },
    },
    {
      $inc: {
        availableTickets: -quantity,
        bookingsCount: 1,
        ticketsSold: quantity,
      },
    },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError(
      'Not enough tickets remaining for your requested quantity. Please try fewer tickets.',
      409
    );
  }

  const paymentResult = await processBookingPayment({
    amount: totalAmount,
    requestedMode: req.body.paymentMode || 'demo',
  });

  const bookingId = generateBookingId();
  const qrPayload = JSON.stringify({
    bookingId,
    eventId: updatedEvent._id.toString(),
    eventTitle: updatedEvent.title,
    attendee: fullName,
    ticketType: chosenType,
    quantity,
    mode: paymentResult.paymentMode,
  });

  let booking;
  try {
    booking = await Booking.create({
      bookingId,
      userId: req.user._id,
      eventId: updatedEvent._id,
      ticketType: chosenType,
      unitPrice,
      quantity,
      totalAmount,
      attendeeDetails: { fullName, email, phone, notes },
      bookingStatus: 'confirmed',
      paymentMode: paymentResult.paymentMode,
      paymentStatus: paymentResult.paymentStatus,
      qrData: qrPayload,
    });
  } catch (err) {
    // Roll back atomic ticket decrement if booking record fails to persist
    await Event.findByIdAndUpdate(eventId, {
      $inc: {
        availableTickets: quantity,
        bookingsCount: -1,
        ticketsSold: -quantity,
      },
    });
    throw err;
  }

  const emailStatus = await sendBookingConfirmationEmail({
    to: email,
    booking,
    event: updatedEvent,
  });

  const populatedBooking = await Booking.findById(booking._id)
    .populate('eventId', 'title date startTime endTime venue city image category status')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Booking confirmed! (Demo Booking Mode)',
    booking: populatedBooking,
    paymentInfo: paymentResult,
    emailStatus,
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id })
    .populate('eventId', 'title date startTime endTime venue city image category status ticketPrice')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    bookings,
  });
});

const getBookingById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = isValidObjectId(id) ? { _id: id } : { bookingId: id };

  const booking = await Booking.findOne(query)
    .populate('eventId', 'title date startTime endTime venue city image category organizerId status')
    .populate('userId', 'name email profileImage')
    .lean();

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const isBookingOwner = booking.userId?._id?.toString() === req.user._id.toString();
  const isEventOrganizer =
    booking.eventId?.organizerId?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isBookingOwner && !isEventOrganizer && !isAdmin) {
    throw new AppError('You are not authorized to view this booking.', 403);
  }

  res.json({
    success: true,
    booking,
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid booking ID.', 400);
  }

  const booking = await Booking.findById(id).populate('eventId');
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('You can only cancel your own bookings.', 403);
  }

  if (booking.bookingStatus === 'cancelled') {
    throw new AppError('This booking is already cancelled.', 400);
  }

  if (booking.eventId && new Date(booking.eventId.date) < new Date() && booking.eventId.status !== 'cancelled') {
    throw new AppError('Past event bookings cannot be cancelled.', 400);
  }

  // Atomic transition from confirmed -> cancelled prevents double ticket restoration
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, bookingStatus: 'confirmed' },
    {
      $set: {
        bookingStatus: 'cancelled',
        paymentStatus: 'refunded',
        cancelledAt: new Date(),
      },
    },
    { new: true }
  ).populate('eventId', 'title date startTime endTime venue city image category status');

  if (!cancelled) {
    throw new AppError('Booking could not be cancelled.', 409);
  }

  if (booking.eventId) {
    await Event.findByIdAndUpdate(booking.eventId._id, {
      $inc: {
        availableTickets: booking.quantity,
        ticketsSold: -booking.quantity,
      },
    });
  }

  res.json({
    success: true,
    message: 'Booking cancelled and tickets restored to event availability.',
    booking: cancelled,
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
