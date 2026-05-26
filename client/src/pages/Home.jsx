import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, ArrowRight, Users, Building2, TrendingUp, Zap, Star, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const POPULAR_SEARCHES = ['React Developer', 'Product Manager', 'UX Designer', 'DevOps Engineer', 'Data Scientist'];

const STATS = [
  { icon: Briefcase, value: '2,400+', label: 'Active Jobs', color: 'text-brand-600' },
  { icon: Building2, value: '850+', label: 'Companies', color: 'text-violet-600' },
  { icon: Users, value: '12,000+', label: 'Candidates', color: 'text-emerald-600' },
  { icon: TrendingUp, value: '94%', label: 'Placement Rate', color: 'text-amber-600' },
];

const FEATURES = [
  { icon: Zap, title: 'AI-Powered Matching', description: 'Our recommendation engine matches you to jobs based on your skills and preferences automatically.' },
  { icon: Star, title: 'Verified Companies', description: 'Every company on our platform is verified to ensure you\'re applying to legitimate opportunities.' },
  { icon: CheckCircle, title: 'Application Tracking', description: 'Track every application from submission to offer in your personal dashboard.' },
];

const RECENT_JOBS = [
  { title: 'Senior Frontend Developer', company: 'TechFlow Inc.', location: 'San Francisco, CA', type: 'Full-Time', salary: '$130k–$170k' },
  { title: 'Product Manager', company: 'Growthly', location: 'Remote', type: 'Full-Time', salary: '$115k–$145k' },
  { title: 'DevOps Engineer', company: 'CloudBase', location: 'Seattle, WA', type: 'Full-Time', salary: '$140k–$180k' },
];

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="overflow-x-hidden">
      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white overflow-hidden">
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        {/* Glow orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6 animate-fade-in">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse-slow" />
              2,400+ jobs actively hiring right now
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight tracking-tight mb-6 animate-slide-up">
              Find Work That{' '}
              <span className="relative">
                <span className="text-gradient">Defines You</span>
              </span>
            </h1>

            <p className="text-lg text-slate-300 mb-10 leading-relaxed max-w-xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Connect with industry-leading companies. Our intelligent platform matches you to opportunities that align with your skills and ambitions.
            </p>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex flex-col sm:flex-row gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-3 max-w-2xl mx-auto">
                <div className="flex items-center gap-3 flex-1 bg-white/10 rounded-xl px-4">
                  <Search className="w-4 h-4 text-slate-300 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Job title, skills, or company..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 bg-transparent py-3 text-white placeholder-slate-400 focus:outline-none text-sm"
                  />
                </div>
                <div className="flex items-center gap-3 flex-1 bg-white/10 rounded-xl px-4">
                  <MapPin className="w-4 h-4 text-slate-300 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Location or Remote..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="flex-1 bg-transparent py-3 text-white placeholder-slate-400 focus:outline-none text-sm"
                  />
                </div>
                <button type="submit" className="btn-primary bg-brand-500 hover:bg-brand-400 whitespace-nowrap px-6 rounded-xl">
                  Search Jobs <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Popular searches */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <span className="text-xs text-slate-400">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => { setSearchTerm(term); navigate(`/jobs?search=${encodeURIComponent(term)}`); }}
                  className="text-xs text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-full px-3 py-1 transition-all"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats ─────────────────────────────────────────────── */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(({ icon: Icon, value, label, color }) => (
              <div key={label} className="text-center">
                <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Recent Jobs Preview ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Latest Opportunities</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Fresh jobs added every day</p>
          </div>
          <Link to="/jobs" className="btn-secondary text-sm">
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid gap-4">
          {RECENT_JOBS.map((job, i) => (
            <Link key={i} to="/jobs" className="card-hover flex items-center justify-between p-5 group">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-gradient-to-br from-brand-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  {job.company[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">{job.title}</h3>
                  <p className="text-sm text-slate-500">{job.company} · {job.location}</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-3">
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{job.salary}</span>
                <span className="text-xs bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 px-2.5 py-1 rounded-full font-medium">{job.type}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── Features ──────────────────────────────────────────── */}
      <section className="bg-slate-50 dark:bg-slate-800/30 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Why SevenX Recruit?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto text-sm">Built for modern job seekers who expect more from their job search experience.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card p-6 text-center hover:shadow-card-hover transition-shadow">
                <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────────── */}
      {!isAuthenticated && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="relative bg-gradient-to-r from-brand-600 to-violet-600 rounded-3xl p-12 text-center text-white overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            <div className="relative">
              <h2 className="text-3xl font-bold mb-3">Ready to find your next role?</h2>
              <p className="text-brand-100 mb-8 max-w-md mx-auto">Join thousands of professionals who found their dream jobs through SevenX Recruit.</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/register" className="bg-white text-brand-700 hover:bg-brand-50 font-semibold px-7 py-3 rounded-xl transition-colors inline-flex items-center gap-2">
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/jobs" className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 text-white font-medium px-7 py-3 rounded-xl transition-colors">
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
