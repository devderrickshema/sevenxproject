import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsApi, applicationsApi } from '../api/services';
import JobCard from '../components/jobs/JobCard';
import { StatCard, EmptyState, StatusBadge, Spinner } from '../components/ui/Spinner';
import { formatDate } from '../utils/helpers';
import {
  Briefcase,
  FileText,
  Star,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [recommended, setRecommended] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [recRes, appRes] = await Promise.all([
        jobsApi.getRecommended(),
        applicationsApi.getMyApplications(),
      ]);
      setRecommended(recRes.data.jobs || []);
      setApplications(appRes.data.applications || []);
    } catch {
      if (!silent) toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Derived stats
  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    reviewed: applications.filter((a) => ['reviewed', 'shortlisted'].includes(a.status)).length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  const recentApps = applications.slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Here's what's happening with your job search today.
            </p>
          </div>
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="btn-ghost flex items-center gap-2 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Applied"
            value={stats.total}
            icon={<FileText className="w-5 h-5" />}
            color="blue"
          />
          <StatCard
            label="Pending Review"
            value={stats.pending}
            icon={<Clock className="w-5 h-5" />}
            color="yellow"
          />
          <StatCard
            label="In Progress"
            value={stats.reviewed}
            icon={<TrendingUp className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            label="Not Selected"
            value={stats.rejected}
            icon={<XCircle className="w-5 h-5" />}
            color="red"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left col: applications + profile completion */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile completion */}
            <ProfileCompletionCard user={user} />

            {/* Recent Applications */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-500" />
                  Recent Applications
                </h2>
                <Link
                  to="/applications"
                  className="text-brand-600 dark:text-brand-400 text-sm hover:underline flex items-center gap-1"
                >
                  View all <ChevronRight className="w-3 h-3" />
                </Link>
              </div>

              {recentApps.length === 0 ? (
                <EmptyState
                  icon={<Briefcase className="w-8 h-8" />}
                  title="No applications yet"
                  description="Start applying to jobs to track your progress here."
                  action={
                    <Link to="/jobs" className="btn-primary text-sm py-2 px-4 mt-3 inline-block">
                      Browse Jobs
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {recentApps.map((app) => (
                    <ApplicationRow key={app._id} app={app} />
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right col: recommended jobs */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                Recommended for You
              </h2>
              <Link
                to="/jobs"
                className="text-brand-600 dark:text-brand-400 text-sm hover:underline flex items-center gap-1"
              >
                All jobs <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {recommended.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={<Star className="w-8 h-8 text-yellow-400" />}
                  title="No recommendations yet"
                  description="Complete your profile with skills and preferences to get personalized job matches."
                  action={
                    <Link
                      to="/profile"
                      className="btn-primary text-sm py-2 px-4 mt-3 inline-block"
                    >
                      Complete Profile
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="space-y-4">
                {recommended.slice(0, 4).map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileCompletionCard({ user }) {
  const fields = [
    { label: 'Name', done: !!(user?.firstName && user?.lastName) },
    { label: 'Email', done: !!user?.email },
    { label: 'Skills', done: (user?.skills?.length || 0) > 0 },
    { label: 'Location', done: !!user?.location },
    { label: 'Bio', done: !!user?.bio },
  ];
  const completed = fields.filter((f) => f.done).length;
  const percent = Math.round((completed / fields.length) * 100);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-gray-900 dark:text-white">Profile Strength</h2>
        <span className="text-sm font-bold text-brand-600 dark:text-brand-400">{percent}%</span>
      </div>
      <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-4">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="space-y-2">
        {fields.map((f) => (
          <li key={f.label} className="flex items-center gap-2 text-sm">
            {f.done ? (
              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
            ) : (
              <div className="w-4 h-4 rounded-full border-2 border-gray-300 dark:border-gray-600 flex-shrink-0" />
            )}
            <span
              className={
                f.done
                  ? 'text-gray-700 dark:text-gray-300'
                  : 'text-gray-400 dark:text-gray-500'
              }
            >
              {f.label}
            </span>
          </li>
        ))}
      </ul>
      {percent < 100 && (
        <Link
          to="/profile"
          className="mt-4 block text-center text-sm btn-secondary py-2"
        >
          Complete Profile
        </Link>
      )}
    </div>
  );
}

function ApplicationRow({ app }) {
  return (
    <li className="flex items-start gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
        <Briefcase className="w-4 h-4 text-brand-600 dark:text-brand-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {app.job?.title || 'Job removed'}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
          {app.job?.company} · {formatDate(app.createdAt)}
        </p>
      </div>
      <StatusBadge status={app.status} />
    </li>
  );
}
