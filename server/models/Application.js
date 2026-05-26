/**
 * Application Model
 */

const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Applicant reference is required'],
    },
    // Step 1: Personal Info
    personalInfo: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      location: { type: String, required: true },
      linkedin: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    // Step 2: Professional Info
    professionalInfo: {
      currentTitle: { type: String, default: '' },
      currentCompany: { type: String, default: '' },
      yearsOfExperience: { type: Number, default: 0 },
      skills: [{ type: String }],
      education: { type: String, default: '' },
    },
    // Step 3: Application Details
    coverLetter: {
      type: String,
      maxlength: [5000, 'Cover letter cannot exceed 5000 characters'],
      default: '',
    },
    resumeUrl: {
      type: String,
      default: null,
    },
    resumeFileName: {
      type: String,
      default: null,
    },
    expectedSalary: { type: Number, default: 0 },
    availableFrom: { type: Date, default: null },
    referralSource: {
      type: String,
      enum: ['linkedin', 'indeed', 'company-website', 'referral', 'other', ''],
      default: '',
    },
    // Application Status
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
      default: 'pending',
    },
    // Admin notes
    adminNotes: {
      type: String,
      default: '',
      select: false, // Hidden from candidates
    },
    // Status history for tracking
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: String,
      },
    ],
    // Interview details
    interview: {
      scheduledAt: { type: Date, default: null },
      type: { type: String, enum: ['phone', 'video', 'in-person', ''], default: '' },
      link: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    isWithdrawn: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Compound index: one application per job per user ────────────────────────
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ applicant: 1, createdAt: -1 });
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ status: 1, createdAt: -1 });

// ─── Status badge color helper ────────────────────────────────────────────────
applicationSchema.virtual('statusColor').get(function () {
  const colors = {
    pending: 'yellow',
    reviewing: 'blue',
    shortlisted: 'purple',
    interview: 'cyan',
    offered: 'green',
    rejected: 'red',
    withdrawn: 'gray',
  };
  return colors[this.status] || 'gray';
});

module.exports = mongoose.model('Application', applicationSchema);
