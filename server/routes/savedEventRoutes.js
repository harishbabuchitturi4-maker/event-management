const express = require('express');
const { getSavedEvents, toggleSavedEvent } = require('../controllers/savedEventController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', getSavedEvents);
router.post('/:eventId', toggleSavedEvent);

module.exports = router;
