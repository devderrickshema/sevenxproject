/**
 * Job Controller
 */

const Job = require('../models/Job');
const Application = require('../models/Application');
const { getRecommendedJobs } = require('../utils/recommendationEngine');

/**
 * @desc    Get all jobs with search, filter, pagination
 * @route   GET /api/jobs
 * @access  Public
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      category,
      page = 1,
      limit = 10,
      sort = '-createdAt',
    } = req.query;

    const query = { status: 'active' };

    // Text search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'company.name': { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Filters
    if (location) query.location = { $regex: location, $options: 'i' };
    if (jobType) query.jobType = jobType;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (category) query.category = { $regex: category, $options: 'i' };

    // Salary range
    if (salaryMin) query['salary.min'] = { $gte: parseInt(salaryMin) };
    if (salaryMax) query['salary.max'] = { $lte: parseInt(salaryMax) };

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const pageSize = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * pageSize;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('postedBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Job.countDocuments(query),
    ]);

    res.json({
      success: true,
      jobs,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
        hasNext: pageNum < Math.ceil(total / pageSize),
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job by ID
 * @route   GET /api/jobs/:id
 * @access  Public
 */
const getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Increment view count
    await Job.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    // Check if current user already applied
    let hasApplied = false;
    if (req.user) {
      const existing = await Application.findOne({ job: req.params.id, applicant: req.user.id });
      hasApplied = !!existing;
    }

    res.json({ success: true, job, hasApplied });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recommended jobs for authenticated user
 * @route   GET /api/jobs/recommended
 * @access  Private
 */
const getRecommendations = async (req, res, next) => {
  try {
    const jobs = await Job.find({ status: 'active' }).lean();
    const recommended = getRecommendedJobs(jobs, req.user.profile || {}, 6);

    res.json({ success: true, jobs: recommended });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create job (Admin)
 * @route   POST /api/jobs
 * @access  Admin
 */
const createJob = async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user.id });
    res.status(201).json({ success: true, message: 'Job created successfully!', job });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update job (Admin)
 * @route   PUT /api/jobs/:id
 * @access  Admin
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    res.json({ success: true, message: 'Job updated successfully!', job });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete job (Admin)
 * @route   DELETE /api/jobs/:id
 * @access  Admin
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    // Also delete all related applications
    await Application.deleteMany({ job: req.params.id });

    res.json({ success: true, message: 'Job and all related applications deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get distinct filter options (for frontend dropdowns)
 * @route   GET /api/jobs/filters
 * @access  Public
 */
const getFilterOptions = async (req, res, next) => {
  try {
    const [locations, categories] = await Promise.all([
      Job.distinct('location', { status: 'active' }),
      Job.distinct('category', { status: 'active' }),
    ]);

    res.json({
      success: true,
      filters: {
        locations: locations.sort(),
        categories: categories.sort(),
        jobTypes: ['full-time', 'part-time', 'contract', 'remote', 'internship'],
        experienceLevels: ['entry', 'mid', 'senior', 'lead', 'executive'],
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobs, getJob, getRecommendations, createJob, updateJob, deleteJob, getFilterOptions };
