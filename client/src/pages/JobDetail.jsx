import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Clock, Users, ExternalLink, Star, CheckCircle, ArrowLeft, Share2, Bookmark } from 'lucide-react';
import { jobsApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { Spinner, StatusBadge } from '../components/ui/Spinner';
import { timeAgo, formatSalary, expLevelLabel, jobTypeLabel } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await jobsApi.getOne(id);
        setJob(data.job);
        setHasApplied(data.hasApplied);
      } catch (err) {
        toast.error('Job not found.');
        navigate('/jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-24 flex justify-center">
      <Spinner size="xl" />
    </div>
  );

  if (!job) return null;

  const isExpired = job.applicationDeadline && new Date() > new Date(job.applicationDeadline);
  const canApply = isAuthenticated && !isAdmin && !hasApplied && job.status === 'active' && !isExpired;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-brand-500 to-violet-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-sm flex-shrink-0">
                {job.company?.name?.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {job.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400 px-2.5 py-0.5 rounded-full mb-2">
                        <Star className="w-3 h-3 fill-current" /> Featured Job
                      </span>
                    )}
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">{job.title}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {job.company?.name}
                      {job.company?.website && (
                        <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 ml-2 text-brand-600 hover:underline text-sm">
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handleShare} className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                      <Share2 className="w-4 h-4" />
                    </button>
                    <StatusBadge status={job.status} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}{job.isRemote && ' (Remote ok)'}</span>
                  <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" />{expLevelLabel[job.experienceLevel]}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{timeAgo(job.createdAt)}</span>
                  <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{job.applicationCount} applicants</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 border-brand-100 dark:border-brand-800">
                    {jobTypeLabel[job.jobType]}
                  </span>
                  {job.skills?.map((skill) => (
                    <span key={skill} className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">About this Role</h2>
            <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          {/* Requirements */}
          {job.requirements?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Requirements</h2>
              <ul className="space-y-2.5">
                {job.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <CheckCircle className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Responsibilities */}
          {job.responsibilities?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Responsibilities</h2>
              <ul className="space-y-2.5">
                {job.responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <div className="w-1.5 h-1.5 bg-brand-500 rounded-full flex-shrink-0 mt-2" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Apply Card */}
          <div className="card p-6 sticky top-24">
            {job.salary?.isVisible && (
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{formatSalary(job.salary)}</p>
                  <p className="text-xs text-slate-500">per year</p>
                </div>
              </div>
            )}

            {hasApplied ? (
              <div className="w-full py-3 px-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-1" />
                <p className="text-sm font-medium text-green-700 dark:text-green-400">Application Submitted</p>
                <p className="text-xs text-green-600/70 mt-0.5">Good luck!</p>
              </div>
            ) : canApply ? (
              <Link to={`/apply/${job._id}`} className="btn-primary w-full justify-center py-3 text-base">
                Apply Now
              </Link>
            ) : !isAuthenticated ? (
              <div className="space-y-2">
                <Link to="/login" className="btn-primary w-full justify-center">
                  Sign In to Apply
                </Link>
                <Link to="/register" className="btn-secondary w-full justify-center text-sm">
                  Create Account
                </Link>
              </div>
            ) : isExpired ? (
              <div className="w-full py-3 text-center text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 font-medium">
                Application Deadline Passed
              </div>
            ) : null}

            {job.applicationDeadline && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-3">
                Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
              </p>
            )}

            {/* Job Details */}
            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-700 space-y-3">
              {[
                { label: 'Job Type', value: jobTypeLabel[job.jobType] },
                { label: 'Experience', value: expLevelLabel[job.experienceLevel] },
                { label: 'Category', value: job.category },
                { label: 'Views', value: `${job.viewCount} views` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">{label}</span>
                  <span className="font-medium text-slate-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Benefits */}
          {job.benefits?.length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Benefits & Perks</h3>
              <div className="flex flex-wrap gap-2">
                {job.benefits.map((b) => (
                  <span key={b} className="text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-900 px-2.5 py-1 rounded-full">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
