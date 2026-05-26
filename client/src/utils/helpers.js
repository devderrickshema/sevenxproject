/**
 * Helper Utilities
 */

import { formatDistanceToNow, format } from 'date-fns';

// Format date as "2 days ago" or "Jan 15, 2024"
export const timeAgo = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '';
  try {
    return format(new Date(date), fmt);
  } catch {
    return '';
  }
};

// Format salary range
export const formatSalary = (salary) => {
  if (!salary || !salary.isVisible) return 'Competitive';
  const fmt = (n) => n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`;
  if (salary.min && salary.max) return `${fmt(salary.min)} – ${fmt(salary.max)}`;
  if (salary.min) return `From ${fmt(salary.min)}`;
  return 'Competitive';
};

// Capitalize first letter
export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

// Experience level labels
export const expLevelLabel = {
  entry: 'Entry Level',
  mid: 'Mid Level',
  senior: 'Senior Level',
  lead: 'Lead',
  executive: 'Executive',
};

// Job type labels
export const jobTypeLabel = {
  'full-time': 'Full-Time',
  'part-time': 'Part-Time',
  'contract': 'Contract',
  'remote': 'Remote',
  'internship': 'Internship',
};

// Status color mapping for badges
export const statusConfig = {
  pending:     { label: 'Pending',     color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400' },
  reviewing:   { label: 'Reviewing',   color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400' },
  shortlisted: { label: 'Shortlisted', color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400' },
  interview:   { label: 'Interview',   color: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-900/20 dark:text-cyan-400' },
  offered:     { label: 'Offered',     color: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400' },
  rejected:    { label: 'Rejected',    color: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400' },
  withdrawn:   { label: 'Withdrawn',   color: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-400' },
  active:      { label: 'Active',      color: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400' },
  closed:      { label: 'Closed',      color: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-400' },
  draft:       { label: 'Draft',       color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400' },
};

// Truncate text
export const truncate = (str, n = 120) =>
  str && str.length > n ? `${str.slice(0, n)}...` : str;

// Generate avatar initials
export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
};

// Avatar background color from name
export const avatarColor = (name = '') => {
  const colors = [
    'bg-brand-500', 'bg-violet-500', 'bg-emerald-500',
    'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500',
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx] || 'bg-brand-500';
};

// Build query string from object
export const buildQueryString = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.set(key, val);
    }
  });
  return query.toString();
};
