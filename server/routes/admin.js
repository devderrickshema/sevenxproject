const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, toggleUserStatus, getAllApplications, updateApplicationStatus } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { getJobs, createJob, updateJob, deleteJob } = require('../controllers/jobController');

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);

// User management
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);

// Application management
router.get('/applications', getAllApplications);
router.patch('/applications/:id/status', updateApplicationStatus);

// Job management (same controllers, admin-protected)
router.get('/jobs', getJobs);
router.post('/jobs', createJob);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);

module.exports = router;
