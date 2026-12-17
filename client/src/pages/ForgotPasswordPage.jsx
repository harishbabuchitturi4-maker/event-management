import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { firebaseResetPassword } from '../services/firebase';
import { useToast } from '../hooks/useToast';

export default function ForgotPasswordPage() {
  const { firebaseEnabled } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [devTokenPreview, setDevTokenPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (firebaseEnabled) {
        await firebaseResetPassword(email.trim());
        toast.success('Firebase password reset email sent!');
        setStep('done');
      } else {
        const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
        toast.success(data.message);
        if (data.devResetToken) {
          setDevTokenPreview(data.devResetToken);
          setResetToken(data.devResetToken);
        }
        setStep('reset');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        token: resetToken.trim(),
        password: newPassword,
      });
      toast.success(data.message);
      setStep('done');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-navy-gradient flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-7 sm:p-9 space-y-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Login
        </Link>

        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Reset Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            Recover access to your EVENTIFY account securely.
          </p>
        </div>

        {step === 'request' && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl btn-gradient text-white font-bold text-sm shadow-glow disabled:opacity-50"
            >
              {submitting ? 'Generating...' : 'Send Reset Instructions'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            {devTokenPreview && (
              <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-900 break-all">
                <span className="font-bold">Local Dev Reset Token:</span> {devTokenPreview}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reset Token
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl btn-gradient text-white font-bold text-sm shadow-glow disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <p className="text-sm text-slate-700 font-medium">
              Your password reset flow is complete.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-2.5 rounded-xl btn-gradient text-white text-sm font-semibold"
            >
              Return to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
