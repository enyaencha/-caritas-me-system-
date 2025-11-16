// =====================================================
// ACTIVITY ROUTES
// =====================================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getAllActivities,
    getActivityById,
    createActivity,
    updateActivity,
    deleteActivity,
    getActivityStats
} = require('../controllers/activity.controller');

// Activity statistics route (must come before /:id)
router.get('/stats', protect, getActivityStats);

// Main CRUD routes
router.route('/')
    .get(protect, getAllActivities)
    .post(protect, createActivity);

router.route('/:id')
    .get(protect, getActivityById)
    .put(protect, updateActivity)
    .delete(protect, deleteActivity);

module.exports = router;
