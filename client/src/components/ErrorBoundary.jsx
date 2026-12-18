import { Component } from 'react';

/**
 * Global React Error Boundary to catch unexpected runtime UI errors gracefully.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[UI ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-card space-y-4">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-600">
              An unexpected display error occurred. Reload the page to continue.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl btn-primary text-white text-sm font-semibold shadow-glow"
              >
                Reload App
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
