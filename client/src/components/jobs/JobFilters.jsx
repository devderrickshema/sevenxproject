import { useState } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'remote', 'internship'];
const EXP_LEVELS = ['entry', 'mid', 'senior', 'lead', 'executive'];
const EXP_LABELS = { entry: 'Entry Level', mid: 'Mid Level', senior: 'Senior', lead: 'Lead', executive: 'Executive' };
const TYPE_LABELS = { 'full-time': 'Full-Time', 'part-time': 'Part-Time', 'contract': 'Contract', 'remote': 'Remote', 'internship': 'Internship' };

export default function JobFilters({ filters, onChange, locations = [] }) {
  const [showMobile, setShowMobile] = useState(false);

  const update = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  const clear = () => onChange({ search: '', location: '', jobType: '', experienceLevel: '', salaryMin: '', salaryMax: '', page: 1 });

  const hasFilters = filters.location || filters.jobType || filters.experienceLevel || filters.salaryMin || filters.salaryMax;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Clear Filters */}
      {hasFilters && (
        <button onClick={clear} className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors font-medium">
          <X className="w-3.5 h-3.5" /> Clear all filters
        </button>
      )}

      {/* Location */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Location</h3>
        <input
          type="text"
          placeholder="City, state or remote..."
          value={filters.location || ''}
          onChange={(e) => update('location', e.target.value)}
          className="input-field text-sm"
        />
        {locations.length > 0 && (
          <div className="mt-2 space-y-1 max-h-36 overflow-y-auto scrollbar-thin">
            {locations.slice(0, 8).map((loc) => (
              <button
                key={loc}
                onClick={() => update('location', filters.location === loc ? '' : loc)}
                className={`w-full text-left text-sm px-2.5 py-1.5 rounded-lg transition-colors ${
                  filters.location === loc
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Job Type */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Job Type</h3>
        <div className="space-y-2">
          {JOB_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="jobType"
                checked={filters.jobType === type}
                onChange={() => update('jobType', filters.jobType === type ? '' : type)}
                className="w-4 h-4 text-brand-600 border-slate-300 focus:ring-brand-500"
              />
              <span className={`text-sm transition-colors ${filters.jobType === type ? 'text-brand-600 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                {TYPE_LABELS[type]}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Experience Level */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Experience Level</h3>
        <div className="space-y-2">
          {EXP_LEVELS.map((level) => (
            <label key={level} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="experienceLevel"
                checked={filters.experienceLevel === level}
                onChange={() => update('experienceLevel', filters.experienceLevel === level ? '' : level)}
                className="w-4 h-4 text-brand-600 border-slate-300 focus:ring-brand-500"
              />
              <span className={`text-sm transition-colors ${filters.experienceLevel === level ? 'text-brand-600 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                {EXP_LABELS[level]}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Salary Range */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Salary Range (USD/yr)</h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <input
              type="number"
              placeholder="Min"
              value={filters.salaryMin || ''}
              onChange={(e) => update('salaryMin', e.target.value)}
              className="input-field text-sm"
              min="0"
              step="10000"
            />
          </div>
          <div>
            <input
              type="number"
              placeholder="Max"
              value={filters.salaryMax || ''}
              onChange={(e) => update('salaryMax', e.target.value)}
              className="input-field text-sm"
              min="0"
              step="10000"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="card p-5 sticky top-24">
          <div className="flex items-center gap-2 mb-5">
            <SlidersHorizontal className="w-4 h-4 text-brand-600" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Filters</h2>
            {hasFilters && <span className="ml-auto w-5 h-5 bg-brand-600 rounded-full text-white text-xs flex items-center justify-center">!</span>}
          </div>
          <FilterContent />
        </div>
      </aside>

      {/* Mobile filter button */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setShowMobile(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
            hasFilters
              ? 'border-brand-300 bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 dark:border-brand-800'
              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters {hasFilters && '(active)'}
        </button>
      </div>

      {/* Mobile modal */}
      {showMobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMobile(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto p-5 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-900 dark:text-white">Filters</h2>
              <button onClick={() => setShowMobile(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <FilterContent />
            <button onClick={() => setShowMobile(false)} className="btn-primary w-full justify-center mt-6">
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
}
