import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  MapPin,
  Clock,
  ShieldCheck,
  User,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

const TOPICS = [
  'General Support',
  'Ticket & Booking Help',
  'Organizer Partnership',
  'Event Moderation & Review',
  'Bug Report / Feedback',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  topic: TOPICS[0],
  subject: '',
  message: '',
  botcheck: false,
};

/**
 * Contact & Support page backed by the Web3Forms API.
 */
export default function ContactPage() {
  const { user } = useAuth();
  const toast = useToast();

  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '';

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validateForm = () => {
    if (!accessKey) {
      return 'Web3Forms access key is not configured. Set VITE_WEB3FORMS_ACCESS_KEY in client/.env.';
    }
    if (!form.name.trim()) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) return 'Please enter a subject for your message.';
    if (form.message.trim().length < 10) {
      return 'Please include at least 10 characters in your message.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.botcheck) return;

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          from_name: 'EVENTIFY Support',
          name: form.name.trim(),
          email: form.email.trim(),
          topic: form.topic,
          subject: `[EVENTIFY - ${form.topic}] ${form.subject.trim()}`,
          message: form.message.trim(),
          botcheck: '',
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to submit your message right now.');
      }

      setSubmittedData({
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        subject: form.subject.trim(),
      });
      setForm({
        ...INITIAL_FORM,
        name: user?.name || '',
        email: user?.email || '',
      });
      toast.success('Your message has been sent!');
    } catch (err) {
      const msg = err?.message || 'Network error while sending your message.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[82vh]">
      {/* Hero Banner */}
      <section className="bg-hero-theme text-slate-900 py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-700">
              <MessageSquare className="w-3.5 h-3.5" />
              EVENTIFY Support &amp; Inquiries
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Get in touch with our team
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Have a question about an event booking, organizer onboarding, or platform feedback?
              Send us a message and it will be delivered directly via Web3Forms.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Info Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Support Channels
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Direct Email</p>
                    <p className="text-slate-500">support@eventify.demo</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Response Window</p>
                    <p className="text-slate-500">Typically within 24 hours on business days</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Hubs</p>
                    <p className="text-slate-500">Bengaluru • Mumbai • New Delhi</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>
                  Looking to manage or cancel an existing reservation? Visit your{' '}
                  <Link to="/dashboard" className="text-brand-600 font-semibold hover:underline">
                    Bookings Dashboard
                  </Link>
                  .
                </span>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              {submittedData ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Message Delivered
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Thanks, <span className="font-semibold text-slate-900">{submittedData.name}</span>.
                    Your inquiry regarding{' '}
                    <span className="font-semibold text-slate-900">{submittedData.topic}</span>{' '}
                    (&ldquo;{submittedData.subject}&rdquo;) has been sent. We&apos;ll reply to{' '}
                    <span className="font-semibold text-slate-900">{submittedData.email}</span>.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSubmittedData(null)}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white btn-primary shadow-glow transition"
                    >
                      Send Another Message
                    </button>
                    <Link
                      to="/events"
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                    >
                      Explore Events
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Send a Message
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Fields marked with * are required.
                      </p>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Honeypot field for spam filtering */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={form.botcheck}
                    onChange={handleChange}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Maya Lin"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-topic"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Topic *
                      </label>
                      <div className="relative">
                        <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <select
                          id="contact-topic"
                          name="topic"
                          value={form.topic}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                        >
                          {TOPICS.map((topic) => (
                            <option key={topic} value={topic}>
                              {topic}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Subject *
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="Question about ticket reservation"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell us how we can help..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-slate-400">
                      Powered by Web3Forms API
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white btn-primary shadow-glow disabled:opacity-60 disabled:cursor-not-allowed transition"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
