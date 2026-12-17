const SavedEvent = require('../models/SavedEvent');
const Event = require('../models/Event');
const { AppError, asyncHandler } = require('../utils/errors');
const { isValidObjectId } = require('../utils/validators');

const getSavedEvents = asyncHandler(async (req, res) => {
  const saved = await SavedEvent.find({ userId: req.user._id })
    .populate({
      path: 'eventId',
      populate: { path: 'organizerId', select: 'name profileImage' },
    })
    .sort({ createdAt: -1 })
    .lean();

  const events = saved
    .filter((item) => item.eventId)
    .map((item) => ({
      savedId: item._id,
      savedAt: item.createdAt,
      event: item.eventId,
    }));

  res.json({
    success: true,
    savedEvents: events,
  });
});

const toggleSavedEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  if (!isValidObjectId(eventId)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const existing = await SavedEvent.findOne({
    userId: req.user._id,
    eventId,
  });

  if (existing) {
    await existing.deleteOne();
    return res.json({
      success: true,
      saved: false,
      message: 'Event removed from saved wishlist.',
    });
  }

  await SavedEvent.create({
    userId: req.user._id,
    eventId,
  });

  res.status(201).json({
    success: true,
    saved: true,
    message: 'Event saved to your wishlist.',
  });
});

module.exports = {
  getSavedEvents,
  toggleSavedEvent,
};
