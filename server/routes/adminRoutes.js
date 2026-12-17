const express = require('express');
const {
  getDashboardStats,
  getUsers,
  updateUserRole,
  updateUserStatus,
  getAllEventsAdmin,
  updateEventStatus,
  toggleFeaturedEvent,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', updateUserStatus);
router.get('/events', getAllEventsAdmin);
router.patch('/events/:id/status', updateEventStatus);
router.patch('/events/:id/featured', toggleFeaturedEvent);

module.exports = router;
