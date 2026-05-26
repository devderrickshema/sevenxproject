const express = require('express');
const router = express.Router();
const { getJobs, getJob, getRecommendations, createJob, updateJob, deleteJob, getFilterOptions } = require('../controllers/jobController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/', getJobs);
router.get('/filters', getFilterOptions);
router.get('/recommended', protect, getRecommendations);
router.get('/:id', optionalAuth, getJob);

// Admin routes
router.post('/', protect, authorize('admin'), createJob);
router.put('/:id', protect, authorize('admin'), updateJob);
router.delete('/:id', protect, authorize('admin'), deleteJob);

module.exports = router;
