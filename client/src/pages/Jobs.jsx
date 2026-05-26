import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { jobsApi } from '../api/services';
import JobCard from '../components/jobs/JobCard';
import JobFilters from '../components/jobs/JobFilters';
import { Spinner, EmptyState, Pagination } from '../components/ui/Spinner';
import { Briefcase } from 'lucide-react';

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filterOptions, setFilterOptions] = useState({ locations: [], jobTypes: [], experienceLevels: [] });
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    salaryMin: searchParams.get('salaryMin') || '',
    salaryMax: searchParams.get('salaryMax') || '',
    page: parseInt(searchParams.get('page') || '1'),
    limit: 10,
    sort: '-createdAt',
  });

  // Load filter options once
  useEffect(() => {
    jobsApi.getFilters().then(({ data }) => setFilterOptions(data.filters)).catch(() => {});
  }, []);

  // Fetch jobs whenever filters change
  const fetchJobs = useCallback(async () => {
    setSearching(true);
    try {
      const { data } = await jobsApi.getAll(filters);
      setJobs(data.jobs);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Failed to load jobs:', err.message);
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
    // Sync URL search params
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v && k !== 'limit' && k !== 'sort') params[k] = String(v);
    });
    setSearchParams(params, { replace: true });
  }, [filters]);

  const handleFilterChange = (newFilters) => setFilters({ ...newFilters, limit: 10, sort: '-createdAt' });
  const handlePageChange = (page) => {
    setFilters((f) => ({ ...f, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [searchInput, setSearchInput] = useState(filters.search);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search: searchInput, page: 1 }));
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Find Your Next Role</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {pagination?.total ? `${pagination.total.toLocaleString()} jobs available` : 'Searching...'}
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search job titles, skills, or companies..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-6">
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>
      </div>

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        <div className="w-64 flex-shrink-0">
          <JobFilters
            filters={filters}
            onChange={handleFilterChange}
            locations={filterOptions.locations}
          />
        </div>

        {/* Job Listings */}
        <div className="flex-1 min-w-0">
          {/* Mobile filter button (rendered inside JobFilters) */}
          <JobFilters
            filters={filters}
            onChange={handleFilterChange}
            locations={filterOptions.locations}
          />

          {/* Sort bar */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {searching ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching...
                </span>
              ) : (
                <>
                  <span className="font-medium text-slate-900 dark:text-white">{pagination?.total || 0}</span> results
                  {filters.search && <> for "<em>{filters.search}</em>"</>}
                </>
              )}
            </p>
            <select
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
              className="input-field w-auto text-xs py-1.5"
            >
              <option value="-createdAt">Newest First</option>
              <option value="-viewCount">Most Viewed</option>
              <option value="-applicationCount">Most Applied</option>
              <option value="salary.max">Highest Salary</option>
            </select>
          </div>

          {jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No jobs found"
              description="Try adjusting your search terms or filters to find more opportunities."
              action={
                <button onClick={() => { setFilters({ search: '', location: '', jobType: '', experienceLevel: '', salaryMin: '', salaryMax: '', page: 1, limit: 10, sort: '-createdAt' }); setSearchInput(''); }} className="btn-secondary text-sm">
                  Clear all filters
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        </div>
      </div>
    </div>
  );
}
