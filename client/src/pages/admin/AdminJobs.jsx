import { useState, useEffect, useCallback } from 'react';
import { adminApi, jobsApi } from '../../api/services';
import { Modal, InputField, SelectField, TextareaField, Spinner, EmptyState, Pagination } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/helpers';
import { Plus, Pencil, Trash2, Search, Briefcase, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_JOB = {
  title: '',
  company: '',
  location: '',
  jobType: 'full-time',
  experienceLevel: 'mid',
  description: '',
  requirements: '',
  responsibilities: '',
  skills: '',
  salaryMin: '',
  salaryMax: '',
  salaryCurrency: 'USD',
  isRemote: false,
  isActive: true,
};

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'freelance', 'internship', 'remote'];
const EXP_LEVELS = ['entry', 'junior', 'mid', 'senior', 'lead', 'executive'];

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [formData, setFormData] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await jobsApi.getJobs({ page, limit: 10, search });
      setJobs(res.data.jobs || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const openCreate = () => {
    setEditJob(null);
    setFormData(EMPTY_JOB);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditJob(job);
    setFormData({
      ...job,
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : job.skills || '',
      requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : job.requirements || '',
      responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities.join('\n') : job.responsibilities || '',
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async () => {
    if (!formData.title || !formData.company || !formData.location || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        skills: formData.skills
          ? formData.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        requirements: formData.requirements
          ? formData.requirements.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
        responsibilities: formData.responsibilities
          ? formData.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : undefined,
      };

      if (editJob) {
        await jobsApi.updateJob(editJob._id, payload);
        toast.success('Job updated successfully');
      } else {
        await jobsApi.createJob(payload);
        toast.success('Job created successfully');
      }
      setModalOpen(false);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await jobsApi.deleteJob(jobId);
      toast.success('Job deleted');
      setDeleteConfirm(null);
      fetchJobs();
    } catch {
      toast.error('Failed to delete job');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Job Listings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Manage all job postings
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Post New Job
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search jobs..."
          className="input-field pl-9 w-full"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Briefcase className="w-8 h-8" />}
              title="No jobs found"
              description="Create your first job posting to get started."
              action={
                <button onClick={openCreate} className="btn-primary text-sm py-2 px-4 mt-3">
                  Post a Job
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Job', 'Type', 'Location', 'Posted', 'Status', 'Actions'].map((h) => (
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
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">{job.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{job.company}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="capitalize text-gray-600 dark:text-gray-400">
                        {job.jobType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {formatDate(job.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          job.isActive
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {job.isActive ? 'Active' : 'Closed'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(job)}
                          className="p-1.5 text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(job)}
                          className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editJob ? 'Edit Job' : 'Post New Job'}
        size="xl"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {editJob ? 'Save Changes' : 'Post Job'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <InputField
              label="Job Title *"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Senior Frontend Developer"
            />
          </div>
          <InputField
            label="Company *"
            name="company"
            value={formData.company}
            onChange={handleChange}
          />
          <InputField
            label="Location *"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Remote, New York"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Job Type
            </label>
            <select name="jobType" value={formData.jobType} onChange={handleChange} className="input-field w-full">
              {JOB_TYPES.map((t) => (
                <option key={t} value={t} className="capitalize">{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Experience Level
            </label>
            <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="input-field w-full">
              {EXP_LEVELS.map((l) => (
                <option key={l} value={l} className="capitalize">{l}</option>
              ))}
            </select>
          </div>

          <InputField
            label="Min Salary (USD)"
            name="salaryMin"
            type="number"
            value={formData.salaryMin}
            onChange={handleChange}
            placeholder="e.g. 60000"
          />
          <InputField
            label="Max Salary (USD)"
            name="salaryMax"
            type="number"
            value={formData.salaryMax}
            onChange={handleChange}
            placeholder="e.g. 100000"
          />

          <div className="col-span-2">
            <InputField
              label="Skills (comma-separated)"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g. React, Node.js, MongoDB"
            />
          </div>

          <div className="col-span-2">
            <TextareaField
              label="Job Description *"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the role..."
            />
          </div>

          <div className="col-span-2">
            <TextareaField
              label="Requirements (one per line)"
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows={3}
              placeholder="3+ years React experience&#10;Strong TypeScript skills"
            />
          </div>

          <div className="col-span-2">
            <TextareaField
              label="Responsibilities (one per line)"
              name="responsibilities"
              value={formData.responsibilities}
              onChange={handleChange}
              rows={3}
              placeholder="Build scalable web applications&#10;Collaborate with design team"
            />
          </div>

          <div className="col-span-2 flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isRemote"
                checked={formData.isRemote}
                onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Remote position</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Active (visible to applicants)</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Job"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={() => handleDelete(deleteConfirm._id)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium transition-colors"
            >
              Delete
            </button>
          </div>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-gray-900 dark:text-white">
            {deleteConfirm?.title}
          </span>
          ? This action cannot be undone and will also remove all associated applications.
        </p>
      </Modal>
    </div>
  );
}
