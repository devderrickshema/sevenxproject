import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase, DollarSign, Star, TrendingUp } from 'lucide-react';
import { timeAgo, formatSalary, expLevelLabel, jobTypeLabel } from '../../utils/helpers';
import { StatusBadge } from '../ui/Spinner';

export default function JobCard({ job, showMatchScore = false }) {
  const typeColors = {
    'full-time': 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400',
    'part-time': 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    'contract':  'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
    'remote':    'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
    'internship':'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-400',
  };

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="card-hover block p-5 group animate-fade-in"
    >
      <div className="flex items-start gap-4">
        {/* Company Logo / Initials */}
        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-brand-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:shadow-glow transition-shadow">
          {job.company?.logo ? (
            <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-cover rounded-xl" />
          ) : (
            job.company?.name?.charAt(0) || '?'
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
                {job.title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{job.company?.name}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              {job.isFeatured && (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-current" /> Featured
                </span>
              )}
              {showMatchScore && job.matchScore > 0 && (
                <span className="flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" /> {job.matchScore}% match
                </span>
              )}
            </div>
          </div>

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3">
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              {job.location}
              {job.isRemote && <span className="text-brand-600 dark:text-brand-400">(Remote ok)</span>}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
              {expLevelLabel[job.experienceLevel] || job.experienceLevel}
            </span>
            {job.salary?.isVisible && (
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <DollarSign className="w-3.5 h-3.5 flex-shrink-0" />
                {formatSalary(job.salary)}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5 flex-shrink-0" />
              {timeAgo(job.createdAt)}
            </span>
          </div>

          {/* Footer row */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`badge ${typeColors[job.jobType] || 'bg-slate-100 text-slate-600'} text-xs px-2.5 py-0.5 rounded-full font-medium`}>
                {jobTypeLabel[job.jobType] || job.jobType}
              </span>
              {job.skills?.slice(0, 3).map((skill) => (
                <span key={skill} className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 px-2 py-0.5 rounded-full">
                  {skill}
                </span>
              ))}
              {job.skills?.length > 3 && (
                <span className="text-xs text-slate-400 dark:text-slate-500">+{job.skills.length - 3}</span>
              )}
            </div>
            {showMatchScore && job.matchReason && (
              <p className="text-xs text-brand-500 dark:text-brand-400 italic truncate max-w-[160px]">{job.matchReason}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
