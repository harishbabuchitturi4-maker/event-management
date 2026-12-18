const Event = require('../models/Event');
const Booking = require('../models/Booking');
const SavedEvent = require('../models/SavedEvent');
const Review = require('../models/Review');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../utils/errors');
const { isValidObjectId, sanitizeString, escapeCsvCell } = require('../utils/validators');

const { EVENT_CATEGORIES } = Event;

function parseEventPayload(body, isCreate = true) {
  const title = sanitizeString(body.title, 140);
  const description = sanitizeString(body.description, 5000);
  const category = sanitizeString(body.category, 40);
  const image = sanitizeString(body.image, 600);
  const startTime = sanitizeString(body.startTime, 20);
  const endTime = sanitizeString(body.endTime, 20);
  const venue = sanitizeString(body.venue, 160);
  const city = sanitizeString(body.city, 80);
  const contactEmail = sanitizeString(body.contactEmail, 120);
  const contactPhone = sanitizeString(body.contactPhone, 30);

  const date = body.date ? new Date(body.date) : null;
  const registrationDeadline = body.registrationDeadline
    ? new Date(body.registrationDeadline)
    : date;
  const ticketPrice = Number(body.ticketPrice);
  const totalTickets = Number(body.totalTickets);

  if (isCreate || body.title !== undefined) {
    if (!title || title.length < 3) throw new AppError('Event title must be at least 3 characters.', 400);
  }
  if (isCreate || body.description !== undefined) {
    if (!description || description.length < 20) {
      throw new AppError('Event description must be at least 20 characters.', 400);
    }
  }
  if (isCreate || body.category !== undefined) {
    if (!EVENT_CATEGORIES.includes(category)) {
      throw new AppError(`Invalid category. Allowed: ${EVENT_CATEGORIES.join(', ')}`, 400);
    }
  }
  if (isCreate || body.image !== undefined) {
    if (!image) throw new AppError('Event cover image is required.', 400);
  }
  if (isCreate || body.date !== undefined) {
    if (!date || Number.isNaN(date.getTime())) throw new AppError('Valid event date is required.', 400);
  }
  if (isCreate || body.startTime !== undefined) {
    if (!startTime) throw new AppError('Start time is required.', 400);
  }
  if (isCreate || body.endTime !== undefined) {
    if (!endTime) throw new AppError('End time is required.', 400);
  }
  if (isCreate || body.venue !== undefined) {
    if (!venue) throw new AppError('Venue is required.', 400);
  }
  if (isCreate || body.city !== undefined) {
    if (!city) throw new AppError('City is required.', 400);
  }
  if (isCreate || body.ticketPrice !== undefined) {
    if (Number.isNaN(ticketPrice) || ticketPrice < 0) {
      throw new AppError('Ticket price must be 0 or greater.', 400);
    }
  }
  if (isCreate || body.totalTickets !== undefined) {
    if (!Number.isInteger(totalTickets) || totalTickets < 1) {
      throw new AppError('Total tickets must be a whole number of at least 1.', 400);
    }
  }
  if (registrationDeadline && Number.isNaN(registrationDeadline.getTime())) {
    throw new AppError('Valid registration deadline is required.', 400);
  }

  let ticketTypes = [];
  if (Array.isArray(body.ticketTypes) && body.ticketTypes.length > 0) {
    ticketTypes = body.ticketTypes
      .filter((t) => t && t.name)
      .map((t) => ({
        name: sanitizeString(t.name, 50),
        price: Math.max(0, Number(t.price ?? ticketPrice) || 0),
        description: sanitizeString(t.description || '', 160),
      }));
  }

  if (isCreate && ticketTypes.length === 0) {
    ticketTypes = [
      {
        name: ticketPrice === 0 ? 'Free Pass' : 'Standard Pass',
        price: ticketPrice,
        description: 'General admission ticket with full event access',
      },
    ];
  }

  return {
    title,
    description,
    category,
    image,
    date,
    startTime,
    endTime,
    venue,
    city,
    ticketPrice,
    totalTickets,
    ticketTypes,
    registrationDeadline,
    contactEmail,
    contactPhone,
  };
}

const getEvents = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    city = '',
    date = '',
    sort = 'date',
    featured = '',
    page = 1,
    limit = 9,
  } = req.query;

  const filter = { status: 'published' };

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { city: regex }, { venue: regex }];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (city && city !== 'All') {
    filter.city = new RegExp(`^${city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (date) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (date === 'today') {
      const endOfToday = new Date(startOfToday);
      endOfToday.setDate(endOfToday.getDate() + 1);
      filter.date = { $gte: startOfToday, $lt: endOfToday };
    } else if (date === 'week') {
      const nextWeek = new Date(startOfToday);
      nextWeek.setDate(nextWeek.getDate() + 7);
      filter.date = { $gte: startOfToday, $lte: nextWeek };
    } else if (date === 'month') {
      const nextMonth = new Date(startOfToday);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      filter.date = { $gte: startOfToday, $lte: nextMonth };
    } else if (date === 'upcoming') {
      filter.date = { $gte: startOfToday };
    } else {
      const exactDate = new Date(date);
      if (!Number.isNaN(exactDate.getTime())) {
        const dayStart = new Date(exactDate.getFullYear(), exactDate.getMonth(), exactDate.getDate());
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);
        filter.date = { $gte: dayStart, $lt: dayEnd };
      }
    }
  }

  let sortOption = { date: 1, createdAt: -1 };
  if (sort === 'popular') {
    sortOption = { ticketsSold: -1, bookingsCount: -1, isFeatured: -1 };
  } else if (sort === 'newest') {
    sortOption = { createdAt: -1 };
  } else if (sort === 'price_asc') {
    sortOption = { ticketPrice: 1, date: 1 };
  } else if (sort === 'price_desc') {
    sortOption = { ticketPrice: -1, date: 1 };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [events, total, cities] = await Promise.all([
    Event.find(filter)
      .populate('organizerId', 'name profileImage email')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Event.countDocuments(filter),
    Event.distinct('city', { status: 'published' }),
  ]);

  res.json({
    success: true,
    events,
    cities: cities.sort(),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const getPlatformStats = asyncHandler(async (req, res) => {
  const [totalPublishedEvents, totalBookings, organizersCount, cities, ticketAgg] =
    await Promise.all([
      Event.countDocuments({ status: 'published' }),
      Booking.countDocuments({ bookingStatus: 'confirmed' }),
      User.countDocuments({ role: 'organizer', isActive: true }),
      Event.distinct('city', { status: 'published' }),
      Booking.aggregate([
        { $match: { bookingStatus: 'confirmed' } },
        { $group: { _id: null, totalTickets: { $sum: '$quantity' } } },
      ]),
    ]);

  res.json({
    success: true,
    stats: {
      totalEvents: totalPublishedEvents,
      totalBookings,
      activeOrganizers: organizersCount,
      citiesCovered: cities.length,
      totalTicketsReserved: ticketAgg[0]?.totalTickets || 0,
    },
  });
});

const getCategoriesSummary = asyncHandler(async (req, res) => {
  const counts = await Event.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  const categories = EVENT_CATEGORIES.map((name) => ({
    name,
    count: countMap.get(name) || 0,
  }));

  res.json({ success: true, categories });
});

const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id)
    .populate('organizerId', 'name email profileImage phone')
    .lean();

  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwnerOrAdmin =
    req.user &&
    (req.user.role === 'admin' ||
      event.organizerId?._id?.toString() === req.user._id.toString());

  if (event.status !== 'published' && !isOwnerOrAdmin) {
    throw new AppError('This event is not currently published.', 404);
  }

  const [relatedEvents, reviews, savedDoc] = await Promise.all([
    Event.find({
      _id: { $ne: event._id },
      status: 'published',
      category: event.category,
    })
      .populate('organizerId', 'name profileImage')
      .sort({ date: 1 })
      .limit(3)
      .lean(),
    Review.find({ eventId: event._id })
      .populate('userId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    req.user
      ? SavedEvent.findOne({ userId: req.user._id, eventId: event._id }).lean()
      : Promise.resolve(null),
  ]);

  res.json({
    success: true,
    event,
    relatedEvents,
    reviews,
    isSaved: Boolean(savedDoc),
  });
});

const createEvent = asyncHandler(async (req, res) => {
  const parsed = parseEventPayload(req.body, true);

  const requestedStatus = sanitizeString(req.body.status, 20);
  let status = 'published';
  if (requestedStatus === 'draft') {
    status = 'draft';
  } else if (requestedStatus === 'pending') {
    status = 'pending';
  } else if (requestedStatus === 'published') {
    status = 'published';
  }

  const event = await Event.create({
    ...parsed,
    availableTickets: parsed.totalTickets,
    organizerId: req.user._id,
    status,
    isFeatured: req.user.role === 'admin' ? Boolean(req.body.isFeatured) : false,
  });

  res.status(201).json({
    success: true,
    message:
      status === 'draft'
        ? 'Event saved as draft.'
        : status === 'pending'
          ? 'Event submitted for admin approval.'
          : 'Event published successfully!',
    event,
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to edit this event.', 403);
  }

  const parsed = parseEventPayload(req.body, false);

  const updatableFields = [
    'title',
    'description',
    'category',
    'image',
    'date',
    'startTime',
    'endTime',
    'venue',
    'city',
    'ticketPrice',
    'registrationDeadline',
    'contactEmail',
    'contactPhone',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      event[field] = parsed[field];
    }
  }

  if (Array.isArray(req.body.ticketTypes) && parsed.ticketTypes.length > 0) {
    event.ticketTypes = parsed.ticketTypes;
  } else if (req.body.ticketPrice !== undefined) {
    if (Array.isArray(event.ticketTypes) && event.ticketTypes.length > 0) {
      event.ticketTypes[0].price = parsed.ticketPrice;
      if (
        event.ticketTypes.length === 1 &&
        (event.ticketTypes[0].name === 'Standard Pass' || event.ticketTypes[0].name === 'Free Pass')
      ) {
        event.ticketTypes[0].name = parsed.ticketPrice === 0 ? 'Free Pass' : 'Standard Pass';
      }
    } else {
      event.ticketTypes = [
        {
          name: parsed.ticketPrice === 0 ? 'Free Pass' : 'Standard Pass',
          price: parsed.ticketPrice,
          description: 'General admission ticket with full event access',
        },
      ];
    }
  }

  if (req.body.totalTickets !== undefined) {
    const newTotal = parsed.totalTickets;
    const reservedCount = event.totalTickets - event.availableTickets;
    if (newTotal < reservedCount) {
      throw new AppError(
        `Cannot reduce total tickets below ${reservedCount} already reserved tickets.`,
        400
      );
    }
    event.totalTickets = newTotal;
    event.availableTickets = newTotal - reservedCount;
  }

  if (req.body.status !== undefined) {
    const nextStatus = sanitizeString(req.body.status, 20);
    if (['draft', 'pending', 'published', 'cancelled'].includes(nextStatus)) {
      event.status = nextStatus;
    }
  }

  await event.save();

  res.json({
    success: true,
    message: 'Event updated successfully.',
    event,
  });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to delete this event.', 403);
  }

  const activeBookings = await Booking.countDocuments({
    eventId: event._id,
    bookingStatus: 'confirmed',
  });

  if (activeBookings > 0 && req.user.role !== 'admin') {
    throw new AppError(
      'This event has active bookings. Please cancel the event instead of deleting it.',
      400
    );
  }

  await Promise.all([
    SavedEvent.deleteMany({ eventId: event._id }),
    Review.deleteMany({ eventId: event._id }),
    Booking.deleteMany({ eventId: event._id }),
    event.deleteOne(),
  ]);

  res.json({
    success: true,
    message: 'Event deleted successfully.',
  });
});

const cancelEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to cancel this event.', 403);
  }

  event.status = 'cancelled';
  await event.save();

  res.json({
    success: true,
    message: 'Event marked as cancelled.',
    event,
  });
});

const getOrganizerEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizerId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  const eventIds = events.map((e) => e._id);
  const bookings = await Booking.find({
    eventId: { $in: eventIds },
    bookingStatus: 'confirmed',
  }).lean();

  const revenueByEvent = new Map();
  let totalRevenue = 0;
  let totalTicketsSold = 0;

  for (const b of bookings) {
    const key = b.eventId.toString();
    const prev = revenueByEvent.get(key) || { revenue: 0, bookings: 0, tickets: 0 };
    prev.revenue += b.totalAmount;
    prev.bookings += 1;
    prev.tickets += b.quantity;
    revenueByEvent.set(key, prev);
    totalRevenue += b.totalAmount;
    totalTicketsSold += b.quantity;
  }

  const enrichedEvents = events.map((e) => {
    const agg = revenueByEvent.get(e._id.toString()) || { revenue: 0, bookings: 0, tickets: 0 };
    return {
      ...e,
      revenue: agg.revenue,
      confirmedBookings: agg.bookings,
      confirmedTickets: agg.tickets,
    };
  });

  res.json({
    success: true,
    events: enrichedEvents,
    stats: {
      totalEvents: events.length,
      publishedEvents: events.filter((e) => e.status === 'published').length,
      draftEvents: events.filter((e) => e.status === 'draft').length,
      pendingEvents: events.filter((e) => e.status === 'pending').length,
      totalBookings: bookings.length,
      totalTicketsSold,
      totalRevenue,
    },
  });
});

const getEventParticipants = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('Access denied.', 403);
  }

  const bookings = await Booking.find({ eventId: event._id })
    .populate('userId', 'name email profileImage')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    eventTitle: event.title,
    participants: bookings,
  });
});

const exportParticipantsCsv = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('Access denied.', 403);
  }

  const bookings = await Booking.find({ eventId: event._id }).sort({ createdAt: -1 }).lean();

  const headers = [
    'Booking ID',
    'Attendee Name',
    'Attendee Email',
    'Phone',
    'Ticket Type',
    'Quantity',
    'Total Amount',
    'Booking Status',
    'Payment Mode',
    'Booked At',
  ];

  const rows = bookings.map((b) => [
    escapeCsvCell(b.bookingId),
    escapeCsvCell(b.attendeeDetails?.fullName || ''),
    escapeCsvCell(b.attendeeDetails?.email || ''),
    escapeCsvCell(b.attendeeDetails?.phone || ''),
    escapeCsvCell(b.ticketType),
    escapeCsvCell(b.quantity),
    escapeCsvCell(b.totalAmount),
    escapeCsvCell(b.bookingStatus),
    escapeCsvCell(b.paymentMode),
    escapeCsvCell(new Date(b.createdAt).toISOString()),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const safeFilename = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${safeFilename || 'event'}-participants.csv"`
  );
  res.send(csvContent);
});

const addOrUpdateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event || event.status !== 'published') {
    throw new AppError('Published event not found.', 404);
  }

  const rating = Number(req.body.rating);
  const comment = sanitizeString(req.body.comment, 1000);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError('Rating must be a whole number from 1 to 5.', 400);
  }
  if (!comment || comment.length < 3) {
    throw new AppError('Review comment must be at least 3 characters.', 400);
  }

  await Review.findOneAndUpdate(
    { userId: req.user._id, eventId: event._id },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  );

  const stats = await Review.aggregate([
    { $match: { eventId: event._id } },
    {
      $group: {
        _id: '$eventId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  event.averageRating = Number((stats[0]?.avgRating || 0).toFixed(1));
  event.reviewCount = stats[0]?.count || 0;
  await event.save();

  const reviews = await Review.find({ eventId: event._id })
    .populate('userId', 'name profileImage')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.status(201).json({
    success: true,
    message: 'Review saved.',
    averageRating: event.averageRating,
    reviewCount: event.reviewCount,
    reviews,
  });
});

module.exports = {
  getEvents,
  getPlatformStats,
  getCategoriesSummary,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  cancelEvent,
  getOrganizerEvents,
  getEventParticipants,
  exportParticipantsCsv,
  addOrUpdateReview,
};
