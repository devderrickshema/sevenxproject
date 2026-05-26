import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api/services';
import { Spinner, EmptyState, Pagination, StatusBadge, Modal } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/helpers';
import { Search, FileText, Eye, ChevronDown, Download, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'hired', label: 'Hired' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewApp, setViewApp] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getApplications({ page, limit: 15, search, status: statusFilter });
      setApplications(res.data.applications || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      await adminApi.updateApplicationStatus(appId, newStatus);
      toast.success(`Status updated to "${newStatus}"`);
      // Update in-place
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
      );
      if (viewApp?._id === appId) setViewApp((v) => ({ ...v, status: newStatus }));
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Applications</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Review and manage all job applications
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or job title..."
            className="input-field pl-9 w-full"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field w-full sm:w-44"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ value: '', label: 'All' }, ...STATUS_OPTIONS].map((s) => (
          <button
            key={s.value}
            onClick={() => { setStatusFilter(s.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              statusFilter === s.value
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : applications.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<FileText className="w-8 h-8" />}
              title="No applications found"
              description="Try adjusting your search or filter criteria."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Applicant', 'Job', 'Applied', 'Status', 'Change Status', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{app.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900 dark:text-white">{app.job?.title || '—'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{app.job?.company}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(app.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          disabled={updatingId === app._id}
                          className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 pr-6 appearance-none cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        {updatingId === app._id ? (
                          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 border border-brand-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewApp(app)}
                        className="p-1.5 text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* Application detail modal */}
      <Modal
        isOpen={!!viewApp}
        onClose={() => setViewApp(null)}
        title="Application Details"
        size="lg"
        footer={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 dark:text-gray-400">Status:</label>
              <select
                value={viewApp?.status || ''}
                onChange={(e) => handleStatusChange(viewApp._id, e.target.value)}
                disabled={updatingId === viewApp?._id}
                className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <button onClick={() => setViewApp(null)} className="btn-secondary">
              Close
            </button>
          </div>
        }
      >
        {viewApp && (
          <div className="space-y-5">
            {/* Header info */}
            <div className="grid sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <InfoRow label="Full Name" value={`${viewApp.firstName} ${viewApp.lastName}`} />
              <InfoRow label="Email" value={viewApp.email} />
              <InfoRow label="Phone" value={viewApp.phone || '—'} />
              <InfoRow label="Location" value={viewApp.location || '—'} />
              <InfoRow label="Current Title" value={viewApp.currentTitle || '—'} />
              <InfoRow label="Experience" value={viewApp.yearsOfExperience != null ? `${viewApp.yearsOfExperience} years` : '—'} />
              {viewApp.expectedSalary && (
                <InfoRow label="Expected Salary" value={`$${Number(viewApp.expectedSalary).toLocaleString()}/yr`} />
              )}
              {viewApp.noticePeriod && (
                <InfoRow label="Notice Period" value={viewApp.noticePeriod} />
              )}
            </div>

            {/* Job */}
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                Applied For
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {viewApp.job?.title || '—'}{' '}
                <span className="font-normal text-gray-500 dark:text-gray-400">
                  @ {viewApp.job?.company}
                </span>
              </p>
            </div>

            {/* Links */}
            {(viewApp.linkedinUrl || viewApp.portfolioUrl) && (
              <div className="flex flex-wrap gap-3">
                {viewApp.linkedinUrl && (
                  <a
                    href={viewApp.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-sm text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                )}
                {viewApp.portfolioUrl && (
                  <a
                    href={viewApp.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-sm text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Portfolio
                  </a>
                )}
              </div>
            )}

            {/* Resume */}
            {viewApp.resumeUrl && (
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Resume
                </p>
                <a
                  href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${viewApp.resumeUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 rounded-xl text-sm font-medium hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </a>
              </div>
            )}

            {/* Cover letter */}
            {viewApp.coverLetter && (
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Cover Letter
                </p>
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {viewApp.coverLetter}
                </div>
              </div>
            )}

            {/* Status history */}
            {viewApp.statusHistory?.length > 1 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Status History
                </p>
                <ol className="relative border-l border-gray-200 dark:border-gray-700 ml-2 space-y-3">
                  {viewApp.statusHistory.map((h, i) => (
                    <li key={i} className="ml-4">
                      <div className="absolute -left-1.5 w-3 h-3 bg-brand-500 rounded-full border-2 border-white dark:border-gray-900" />
                      <div className="flex items-center gap-2">
                        <StatusBadge status={h.status} />
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {formatDate(h.changedAt)}
                        </span>
                      </div>
                      {h.note && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{h.note}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{value}</p>
    </div>
  );
}
