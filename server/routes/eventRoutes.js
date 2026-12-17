const express = require('express');
const {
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
} = require('../controllers/eventController');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getEvents);
router.get('/stats', getPlatformStats);
router.get('/categories', getCategoriesSummary);
router.get('/organizer/my', authenticate, authorize('organizer', 'admin'), getOrganizerEvents);

router.get('/:id', optionalAuthenticate, getEventById);
router.post('/', authenticate, authorize('organizer', 'admin'), createEvent);
router.put('/:id', authenticate, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', authenticate, authorize('organizer', 'admin'), deleteEvent);
router.patch('/:id/cancel', authenticate, authorize('organizer', 'admin'), cancelEvent);

router.get('/:id/participants', authenticate, authorize('organizer', 'admin'), getEventParticipants);
router.get(
  '/:id/participants/csv',
  authenticate,
  authorize('organizer', 'admin'),
  exportParticipantsCsv
);

router.post('/:id/reviews', authenticate, addOrUpdateReview);

module.exports = router;
