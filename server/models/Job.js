/**
 * Job Model
 */

const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    company: {
      name: { type: String, required: true, trim: true },
      logo: { type: String, default: null },
      website: { type: String, default: '' },
      description: { type: String, default: '' },
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
    },
    requirements: [{ type: String, trim: true }],
    responsibilities: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }], // For recommendation engine
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    isRemote: { type: Boolean, default: false },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'remote', 'internship'],
      required: [true, 'Job type is required'],
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'executive'],
      required: [true, 'Experience level is required'],
    },
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['yearly', 'monthly', 'hourly'], default: 'yearly' },
      isVisible: { type: Boolean, default: true },
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    benefits: [{ type: String, trim: true }],
    applicationDeadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft', 'paused'],
      default: 'active',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    viewCount: { type: Number, default: 0 },
    applicationCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
jobSchema.index({ title: 'text', description: 'text', 'company.name': 'text' });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ experienceLevel: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ isFeatured: 1 });

// ─── Virtual: Is expired ──────────────────────────────────────────────────────
jobSchema.virtual('isExpired').get(function () {
  if (!this.applicationDeadline) return false;
  return new Date() > this.applicationDeadline;
});

// ─── Virtual: Formatted salary ───────────────────────────────────────────────
jobSchema.virtual('salaryRange').get(function () {
  if (!this.salary.isVisible) return 'Competitive';
  if (this.salary.min && this.salary.max) {
    return `$${this.salary.min.toLocaleString()} - $${this.salary.max.toLocaleString()} ${this.salary.period}`;
  }
  if (this.salary.min) return `From $${this.salary.min.toLocaleString()} ${this.salary.period}`;
  return 'Competitive';
});

module.exports = mongoose.model('Job', jobSchema);
