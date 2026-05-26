// applications.js
const express = require('express');
const router = express.Router();
const { submitApplication, getMyApplications, getApplication, withdrawApplication } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('candidate'), upload.single('resume'), submitApplication);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.get('/:id', protect, getApplication);
router.patch('/:id/withdraw', protect, authorize('candidate'), withdrawApplication);

module.exports = router;
