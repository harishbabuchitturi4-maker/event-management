const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { AppError, asyncHandler } = require('../utils/errors');
const { isValidObjectId, sanitizeString } = require('../utils/validators');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalEvents,
    publishedEvents,
    pendingEvents,
    totalBookings,
    confirmedBookings,
    activeOrganizers,
    revenueAgg,
    eventsByCategory,
    recentBookings,
  ] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments({ status: 'pending' }),
    Booking.countDocuments(),
    Booking.countDocuments({ bookingStatus: 'confirmed' }),
    User.countDocuments({ role: 'organizer', isActive: true }),
    Booking.aggregate([
      { $match: { bookingStatus: 'confirmed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalTickets: { $sum: '$quantity' },
        },
      },
    ]),
    Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, ticketsSold: { $sum: '$ticketsSold' } } },
      { $sort: { count: -1 } },
    ]),
    Booking.find()
      .populate('userId', 'name email')
      .populate('eventId', 'title city date')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalEvents,
      publishedEvents,
      pendingEvents,
      totalBookings,
      confirmedBookings,
      activeOrganizers,
      totalDemoRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalTicketsBooked: revenueAgg[0]?.totalTickets || 0,
    },
    eventsByCategory,
    recentBookings,
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', page = 1, limit = 20 } = req.query;
  const filter = {};

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (role && role !== 'all') {
    filter.role = role;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    users,
    pagination: {
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const role = sanitizeString(req.body.role, 20);

  if (!isValidObjectId(id)) {
    throw new AppError('Invalid user ID.', 400);
  }
  if (!['user', 'organizer', 'admin'].includes(role)) {
    throw new AppError('Invalid role specified.', 400);
  }
  if (id === req.user._id.toString() && role !== 'admin') {
    throw new AppError('Admins cannot demote their own active admin role.', 400);
  }

  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  res.json({
    success: true,
    message: `Updated ${user.name}'s role to ${role}.`,
    user,
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid user ID.', 400);
  }
  if (id === req.user._id.toString()) {
    throw new AppError('You cannot deactivate your own admin account.', 400);
  }

  const isActive = Boolean(req.body.isActive);
  const user = await User.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  res.json({
    success: true,
    message: `User ${isActive ? 'activated' : 'deactivated'} successfully.`,
    user,
  });
});

const getAllEventsAdmin = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { city: regex }, { venue: regex }];
  }

  const events = await Event.find(filter)
    .populate('organizerId', 'name email role')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    events,
  });
});

const updateEventStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const status = sanitizeString(req.body.status, 20);

  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }
  if (!['published', 'rejected', 'pending', 'cancelled', 'draft'].includes(status)) {
    throw new AppError('Invalid event status.', 400);
  }

  const event = await Event.findByIdAndUpdate(id, { status }, { new: true })
    .populate('organizerId', 'name email');

  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  res.json({
    success: true,
    message: `Event status updated to ${status}.`,
    event,
  });
});

const toggleFeaturedEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  event.isFeatured = !event.isFeatured;
  await event.save();

  res.json({
    success: true,
    message: event.isFeatured ? 'Event marked as featured.' : 'Event removed from featured.',
    event,
  });
});

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserRole,
  updateUserStatus,
  getAllEventsAdmin,
  updateEventStatus,
  toggleFeaturedEvent,
};
