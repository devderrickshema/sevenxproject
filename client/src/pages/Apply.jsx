import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { jobsApi, applicationsApi } from '../api/services';
import { InputField, TextareaField, Spinner } from '../components/ui/Spinner';
import { formatSalary } from '../utils/helpers';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Briefcase,
  User,
  FileText,
  Upload,
  X,
  MapPin,
  Building2,
  DollarSign,
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ---------- Validation schemas per step ---------- */
const step1Schema = z.object({
  firstName: z.string().min(2, 'Required'),
  lastName: z.string().min(2, 'Required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(7, 'Valid phone number required'),
  location: z.string().min(2, 'Required'),
  linkedinUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  portfolioUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

const step2Schema = z.object({
  yearsOfExperience: z.coerce.number().min(0, 'Required').max(50),
  currentTitle: z.string().min(2, 'Required'),
  coverLetter: z.string().min(100, 'Cover letter must be at least 100 characters').max(2000),
  expectedSalary: z.coerce.number().optional(),
  noticePeriod: z.string().optional(),
  referralSource: z.string().optional(),
});

const STEPS = [
  { label: 'Personal Info', icon: User },
  { label: 'Application', icon: Briefcase },
  { label: 'Resume', icon: FileText },
];

const NOTICE_PERIODS = ['Immediately', '1 week', '2 weeks', '1 month', '2 months', '3+ months'];
const REFERRAL_SOURCES = [
  'LinkedIn',
  'Job Board',
  'Company Website',
  'Friend / Referral',
  'SevenX Recruit',
  'Other',
];

export default function Apply() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState(null);
  const [step2Data, setStep2Data] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    jobsApi
      .getJob(id)
      .then((res) => setJob(res.data.job))
      .catch(() => toast.error('Failed to load job'))
      .finally(() => setLoadingJob(false));
  }, [id]);

  const form1 = useForm({ resolver: zodResolver(step1Schema) });
  const form2 = useForm({ resolver: zodResolver(step2Schema) });

  const onStep1 = (data) => {
    setStep1Data(data);
    setStep(1);
    window.scrollTo(0, 0);
  };

  const onStep2 = (data) => {
    setStep2Data(data);
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleFile = (file) => {
    if (!file) return;
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB');
      return;
    }
    setResumeFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!resumeFile) {
      toast.error('Please upload your resume');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      // Merge step data
      const payload = { ...step1Data, ...step2Data };
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== undefined && v !== '') formData.append(k, String(v));
      });
      await applicationsApi.submit(id, formData);
      setSubmitted(true);
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-4">Job not found.</p>
          <Link to="/jobs" className="btn-primary">
            Browse Jobs
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Success screen ---------- */
  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 flex items-center justify-center px-4">
        <div className="max-w-lg w-full text-center card py-12 px-8">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Application Submitted!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            You've successfully applied for{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-300">{job.title}</span> at{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-300">{job.company}</span>.
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-8">
            The hiring team will review your application and reach out if you're a good fit.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/dashboard" className="btn-primary">
              Go to Dashboard
            </Link>
            <Link to="/jobs" className="btn-secondary">
              Browse More Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Job summary banner */}
        <div className="card mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-gray-900 dark:text-white">{job.title}</h1>
              <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> {job.company}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {job.location}
                </span>
                {job.salaryMin && (
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </span>
                )}
              </div>
            </div>
            <Link
              to={`/jobs/${id}`}
              className="text-sm text-brand-600 dark:text-brand-400 hover:underline hidden sm:block flex-shrink-0"
            >
              View Job
            </Link>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = i === step;
            const done = i < step;
            return (
              <div key={i} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                      done
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : active
                        ? 'border-brand-600 text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30'
                        : 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span
                    className={`mt-1.5 text-xs font-medium ${
                      active
                        ? 'text-brand-600 dark:text-brand-400'
                        : done
                        ? 'text-gray-600 dark:text-gray-400'
                        : 'text-gray-400 dark:text-gray-600'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 mt-[-16px] transition-all ${
                      i < step
                        ? 'bg-brand-600'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step 0 – Personal Info */}
        {step === 0 && (
          <form onSubmit={form1.handleSubmit(onStep1)} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white">Personal Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="First Name *"
                  {...form1.register('firstName')}
                  error={form1.formState.errors.firstName?.message}
                />
                <InputField
                  label="Last Name *"
                  {...form1.register('lastName')}
                  error={form1.formState.errors.lastName?.message}
                />
              </div>
              <InputField
                label="Email Address *"
                type="email"
                {...form1.register('email')}
                error={form1.formState.errors.email?.message}
              />
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Phone Number *"
                  placeholder="+1 234 567 8900"
                  {...form1.register('phone')}
                  error={form1.formState.errors.phone?.message}
                />
                <InputField
                  label="Current Location *"
                  placeholder="City, Country"
                  {...form1.register('location')}
                  error={form1.formState.errors.location?.message}
                />
              </div>
              <InputField
                label="LinkedIn URL"
                placeholder="https://linkedin.com/in/..."
                {...form1.register('linkedinUrl')}
                error={form1.formState.errors.linkedinUrl?.message}
              />
              <InputField
                label="Portfolio / GitHub"
                placeholder="https://..."
                {...form1.register('portfolioUrl')}
                error={form1.formState.errors.portfolioUrl?.message}
              />
            </div>
            <StepNav step={step} setStep={setStep} isLast={false} />
          </form>
        )}

        {/* Step 1 – Application Details */}
        {step === 1 && (
          <form onSubmit={form2.handleSubmit(onStep2)} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white">Application Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Current / Recent Title *"
                  placeholder="e.g. Frontend Developer"
                  {...form2.register('currentTitle')}
                  error={form2.formState.errors.currentTitle?.message}
                />
                <InputField
                  label="Years of Experience *"
                  type="number"
                  min="0"
                  max="50"
                  {...form2.register('yearsOfExperience')}
                  error={form2.formState.errors.yearsOfExperience?.message}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Expected Salary (USD/yr)"
                  type="number"
                  placeholder="e.g. 80000"
                  {...form2.register('expectedSalary')}
                  error={form2.formState.errors.expectedSalary?.message}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Notice Period
                  </label>
                  <select
                    {...form2.register('noticePeriod')}
                    className="input-field w-full"
                  >
                    <option value="">Select...</option>
                    {NOTICE_PERIODS.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  How did you hear about us?
                </label>
                <select {...form2.register('referralSource')} className="input-field w-full">
                  <option value="">Select...</option>
                  {REFERRAL_SOURCES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <TextareaField
                  label="Cover Letter *"
                  placeholder={`Dear Hiring Team,\n\nI am excited to apply for the ${job.title} position at ${job.company}...`}
                  rows={8}
                  {...form2.register('coverLetter')}
                  error={form2.formState.errors.coverLetter?.message}
                />
                <p className="text-right text-xs text-gray-400 mt-1">
                  {form2.watch('coverLetter')?.length || 0}/2000 (min 100)
                </p>
              </div>
            </div>
            <StepNav step={step} setStep={setStep} isLast={false} />
          </form>
        )}

        {/* Step 2 – Resume */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="card space-y-5">
              <h2 className="font-semibold text-gray-900 dark:text-white">Upload Resume</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Upload your resume in PDF or Word format (max 5MB).
              </p>

              {!resumeFile ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
                    dragOver
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-brand-400 dark:hover:border-brand-500'
                  }`}
                  onClick={() => document.getElementById('resume-input').click()}
                >
                  <Upload className="w-10 h-10 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Drag & drop your resume here
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    or click to browse files
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-600 mt-2">
                    PDF, DOC, DOCX · Max 5MB
                  </p>
                  <input
                    id="resume-input"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files[0])}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {resumeFile.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {(resumeFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <button
                    onClick={() => setResumeFile(null)}
                    className="text-gray-400 hover:text-red-500 flex-shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Review summary */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Review Summary</h3>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                {[
                  ['Name', `${step1Data?.firstName} ${step1Data?.lastName}`],
                  ['Email', step1Data?.email],
                  ['Phone', step1Data?.phone],
                  ['Location', step1Data?.location],
                  ['Current Title', step2Data?.currentTitle],
                  ['Experience', `${step2Data?.yearsOfExperience} years`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span className="text-gray-500 dark:text-gray-400">{label}: </span>
                    <span className="font-medium text-gray-900 dark:text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <StepNav
              step={step}
              setStep={setStep}
              isLast={true}
              onSubmit={handleSubmit}
              submitting={submitting}
              canSubmit={!!resumeFile}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function StepNav({ step, setStep, isLast, onSubmit, submitting, canSubmit }) {
  return (
    <div className="flex items-center justify-between pt-2">
      {step > 0 ? (
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          className="btn-secondary flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
      ) : (
        <Link to="/" className="btn-secondary flex items-center gap-2">
          <ChevronLeft className="w-4 h-4" /> Cancel
        </Link>
      )}

      {isLast ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting || !canSubmit}
          className="btn-primary flex items-center gap-2 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Submit Application <CheckCircle2 className="w-4 h-4" />
            </>
          )}
        </button>
      ) : (
        <button type="submit" className="btn-primary flex items-center gap-2">
          Next <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
