/**
 * Application Controller
 */

const Application = require('../models/Application');
const Job = require('../models/Job');

/**
 * @desc    Submit a job application
 * @route   POST /api/applications
 * @access  Private (Candidate)
 */
const submitApplication = async (req, res, next) => {
  try {
    const { jobId, personalInfo, professionalInfo, coverLetter, expectedSalary, availableFrom, referralSource } = req.body;

    if (!jobId) return res.status(400).json({ success: false, message: 'Job ID is required.' });

    // Check job exists and is active
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    if (job.status !== 'active') return res.status(400).json({ success: false, message: 'This job is no longer accepting applications.' });

    // Check deadline
    if (job.applicationDeadline && new Date() > job.applicationDeadline) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
    }

    // Check for duplicate application
    const existing = await Application.findOne({ job: jobId, applicant: req.user.id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job.' });
    }

    // Handle file upload
    let resumeUrl = null;
    let resumeFileName = null;
    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
      resumeFileName = req.file.originalname;
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user.id,
      personalInfo,
      professionalInfo,
      coverLetter,
      resumeUrl,
      resumeFileName,
      expectedSalary,
      availableFrom,
      referralSource,
      statusHistory: [{ status: 'pending', changedBy: req.user.id }],
    });

    // Increment application count on job
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

    const populated = await Application.findById(application._id)
      .populate('job', 'title company location jobType')
      .populate('applicant', 'name email');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully! Good luck!',
      application: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's applications
 * @route   GET /api/applications/my
 * @access  Private (Candidate)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { applicant: req.user.id };
    if (status) query.status = status;

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('job', 'title company location jobType salary experienceLevel status')
        .sort('-createdAt')
        .skip(skip)
        .limit(pageSize),
      Application.countDocuments(query),
    ]);

    res.json({
      success: true,
      applications,
      pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application
 * @route   GET /api/applications/:id
 * @access  Private
 */
const getApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('applicant', 'name email profile');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    // Only applicant or admin can view
    if (application.applicant._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Withdraw application
 * @route   PATCH /api/applications/:id/withdraw
 * @access  Private (Candidate - own application)
 */
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (application.applicant.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (['offered', 'rejected', 'withdrawn'].includes(application.status)) {
      return res.status(400).json({ success: false, message: `Cannot withdraw a ${application.status} application.` });
    }

    application.status = 'withdrawn';
    application.isWithdrawn = true;
    application.statusHistory.push({ status: 'withdrawn', changedBy: req.user.id });
    await application.save();

    res.json({ success: true, message: 'Application withdrawn.', application });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitApplication, getMyApplications, getApplication, withdrawApplication };
