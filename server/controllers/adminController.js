/**
 * Admin Controller
 * Analytics and management endpoints
 */

const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

/**
 * @desc    Get dashboard analytics
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
const getDashboard = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalJobs,
      totalApplications,
      activeJobs,
      newUsersThisMonth,
      newApplicationsThisWeek,
      applicationsByStatus,
      recentApplications,
      jobsByType,
      topJobs,
    ] = await Promise.all([
      User.countDocuments({ role: 'candidate' }),
      Job.countDocuments(),
      Application.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo }, role: 'candidate' }),
      Application.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Application.find()
        .populate('job', 'title company')
        .populate('applicant', 'name email')
        .sort('-createdAt')
        .limit(8)
        .lean(),
      Job.aggregate([
        { $group: { _id: '$jobType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Job.find({ status: 'active' })
        .sort('-applicationCount')
        .limit(5)
        .select('title company applicationCount viewCount')
        .lean(),
    ]);

    res.json({
      success: true,
      analytics: {
        totals: { users: totalUsers, jobs: totalJobs, applications: totalApplications, activeJobs },
        growth: { newUsersThisMonth, newApplicationsThisWeek },
        applicationsByStatus,
        recentApplications,
        jobsByType,
        topJobs,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (Admin)
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const [users, total] = await Promise.all([
      User.find(query).sort('-createdAt').skip(skip).limit(pageSize),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      users,
      pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/admin/users/:id/toggle-status
 * @access  Admin
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot deactivate admin accounts.' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications (Admin)
 * @route   GET /api/admin/applications
 * @access  Admin
 */
const getAllApplications = async (req, res, next) => {
  try {
    const { status, jobId, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (jobId) query.job = jobId;

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('job', 'title company location')
        .populate('applicant', 'name email avatar')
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
 * @desc    Update application status (Admin)
 * @route   PATCH /api/admin/applications/:id/status
 * @access  Admin
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['pending', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    application.status = status;
    application.statusHistory.push({ status, changedBy: req.user.id, note });
    if (req.body.adminNotes) application.adminNotes = req.body.adminNotes;
    await application.save();

    res.json({ success: true, message: `Application status updated to ${status}.`, application });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, getAllUsers, toggleUserStatus, getAllApplications, updateApplicationStatus };
