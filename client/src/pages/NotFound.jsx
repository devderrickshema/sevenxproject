import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Illustration */}
        <div className="relative mb-8 mx-auto w-48 h-48">
          <div className="absolute inset-0 bg-brand-100 dark:bg-brand-900/30 rounded-full" />
          <div className="absolute inset-4 bg-brand-200 dark:bg-brand-800/40 rounded-full" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-7xl font-black text-brand-600 dark:text-brand-400 leading-none select-none">
              404
            </span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Page Not Found
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
          Oops! The page you're looking for doesn't exist or has been moved. Let's get you back on
          track.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <Link to="/" className="btn-primary flex items-center justify-center gap-2">
            <Home className="w-4 h-4" />
            Home
          </Link>
          <Link
            to="/jobs"
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
