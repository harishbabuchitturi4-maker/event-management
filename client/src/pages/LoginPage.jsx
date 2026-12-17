import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Sparkles, KeyRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../services/api';

const DEMO_ACCOUNTS = [
  { label: 'Demo User', email: 'maya@eventify.demo', pass: 'User@1234', role: 'Attendee' },
  { label: 'Demo Organizer', email: 'alex@eventify.demo', pass: 'Organizer@1234', role: 'Organizer' },
  { label: 'Demo Admin', email: 'admin@eventify.demo', pass: 'Admin@1234', role: 'Admin' },
];

export default function LoginPage() {
  const { login, loginWithGoogle, firebaseEnabled } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const redirectTo = location.state?.from?.pathname || null;

  const navigateByRole = (user) => {
    if (redirectTo) return navigate(redirectTo, { replace: true });
    if (user.role === 'admin') return navigate('/admin/dashboard', { replace: true });
    if (user.role === 'organizer') return navigate('/organizer/dashboard', { replace: true });
    return navigate('/dashboard', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${loggedUser.name}!`);
      navigateByRole(loggedUser);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid credentials.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!firebaseEnabled) {
      toast.info('Configure VITE_FIREBASE_* env variables to enable Google OAuth login.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedUser = await loginWithGoogle();
      toast.success(`Welcome, ${loggedUser.name}!`);
      navigateByRole(loggedUser);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Google login failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-navy-gradient flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl btn-gradient flex items-center justify-center mx-auto shadow-glow">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Sign in to EVENTIFY
          </h1>
          <p className="text-sm text-slate-500">
            Access your tickets, saved events, or organizer workspace.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-700">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-violet-600 hover:text-violet-800"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl btn-gradient text-white font-bold text-sm shadow-glow flex items-center justify-center gap-2 disabled:opacity-50 transition"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        {/* Google Auth Button */}
        <div>
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Or
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <span>Continue with Google</span>
            {!firebaseEnabled && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                Requires Firebase Env
              </span>
            )}
          </button>
        </div>

        {/* Demo Quick-Fill */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-violet-600" />
            Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="px-2 py-2 rounded-xl bg-white border border-slate-200 hover:border-violet-400 text-center transition"
              >
                <p className="text-xs font-bold text-slate-900">{acc.role}</p>
                <p className="text-[10px] text-slate-500 truncate">{acc.email.split('@')[0]}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          New to Eventify?{' '}
          <Link to="/register" className="font-bold text-violet-700 hover:text-violet-900">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
