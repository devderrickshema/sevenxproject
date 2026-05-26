import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/services';
import { StatCard, StatusBadge, Spinner } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/helpers';
import {
  Users,
  Briefcase,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentApps = data?.recentApplications || [];
  const recentJobs = data?.recentJobs || [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          Welcome back — here's what's happening today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Users"
          value={stats.totalUsers ?? '—'}
          icon={<Users className="w-5 h-5" />}
          color="blue"
          sub={`+${stats.newUsersThisMonth ?? 0} this month`}
        />
        <StatCard
          label="Active Jobs"
          value={stats.activeJobs ?? '—'}
          icon={<Briefcase className="w-5 h-5" />}
          color="green"
          sub={`${stats.totalJobs ?? 0} total`}
        />
        <StatCard
          label="Applications"
          value={stats.totalApplications ?? '—'}
          icon={<FileText className="w-5 h-5" />}
          color="purple"
          sub={`${stats.pendingApplications ?? 0} pending`}
        />
        <StatCard
          label="Hired"
          value={stats.hiredCount ?? '—'}
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="yellow"
          sub="All time"
        />
      </div>

      {/* Status breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-500" />
            Application Status Breakdown
          </h2>
          {data?.statusBreakdown?.length > 0 ? (
            <div className="space-y-3">
              {data.statusBreakdown.map(({ status, count }) => {
                const max = Math.max(...data.statusBreakdown.map((s) => s.count));
                const pct = max > 0 ? Math.round((count / max) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-1">
                      <StatusBadge status={status} />
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {count}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-brand-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500">No data available.</p>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-500" />
              Recent Jobs
            </h2>
            <Link
              to="/admin/jobs"
              className="text-brand-600 dark:text-brand-400 text-sm hover:underline flex items-center gap-1"
            >
              Manage <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          {recentJobs.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">No jobs posted yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentJobs.map((job) => (
                <li
                  key={job._id}
                  className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {job.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {job.company} · {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      job.isActive
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {job.isActive ? 'Active' : 'Closed'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-500" />
            Recent Applications
          </h2>
          <Link
            to="/admin/applications"
            className="text-brand-600 dark:text-brand-400 text-sm hover:underline flex items-center gap-1"
          >
            View all <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        {recentApps.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">No applications yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Applicant
                  </th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Job
                  </th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Date
                  </th>
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentApps.map((app) => (
                  <tr
                    key={app._id}
                    className="border-b border-gray-50 dark:border-gray-800/50 last:border-0"
                  >
                    <td className="py-3 font-medium text-gray-900 dark:text-white">
                      {app.firstName} {app.lastName}
                    </td>
                    <td className="py-3 text-gray-500 dark:text-gray-400">
                      {app.job?.title || '—'}
                    </td>
                    <td className="py-3 text-gray-500 dark:text-gray-400">
                      {formatDate(app.createdAt)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
