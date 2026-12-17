import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl font-extrabold text-slate-900">404</h1>
        <p className="text-slate-600 text-sm">
          The page you’re looking for doesn’t exist or may have moved.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-gradient text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            to="/events"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
          >
            Explore Events
          </Link>
        </div>
      </div>
    </div>
  );
}
