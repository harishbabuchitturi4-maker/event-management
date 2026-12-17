import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Upload, ArrowLeft, Save, Send, FileEdit, Image as ImageIcon } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  DEFAULT_COVER_IMAGES,
  EVENT_CATEGORIES,
  toDateInputValue,
} from '../utils/constants';

export default function EventFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditMode);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    image: DEFAULT_COVER_IMAGES[0].url,
    date: '',
    startTime: '10:00',
    endTime: '17:00',
    venue: '',
    city: '',
    ticketPrice: '499',
    totalTickets: '100',
    registrationDeadline: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
  });

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    api
      .get(`/events/${id}`)
      .then(({ data }) => {
        if (!active) return;
        const e = data.event;
        setForm({
          title: e.title || '',
          description: e.description || '',
          category: e.category || 'Technology',
          image: e.image || DEFAULT_COVER_IMAGES[0].url,
          date: toDateInputValue(e.date),
          startTime: e.startTime || '10:00',
          endTime: e.endTime || '17:00',
          venue: e.venue || '',
          city: e.city || '',
          ticketPrice: String(e.ticketPrice ?? 0),
          totalTickets: String(e.totalTickets ?? 50),
          registrationDeadline: toDateInputValue(e.registrationDeadline),
          contactEmail: e.contactEmail || '',
          contactPhone: e.contactPhone || '',
        });
      })
      .catch((err) => {
        toast.error(getApiErrorMessage(err, 'Could not load event for editing.'));
        navigate('/organizer/dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditMode, navigate, toast]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload/image', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, image: data.url }));
      toast.success(`Cover image uploaded (${data.provider === 'cloudinary' ? 'Cloudinary' : 'Local'})!`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const submitWithStatus = async (status) => {
    if (form.title.trim().length < 3) {
      return toast.error('Event title must be at least 3 characters.');
    }
    if (form.description.trim().length < 20) {
      return toast.error('Event description must be at least 20 characters.');
    }
    if (!form.date) {
      return toast.error('Please select an event date.');
    }
    if (!form.venue.trim() || !form.city.trim()) {
      return toast.error('Venue and city are required.');
    }
    if (Number(form.totalTickets) < 1) {
      return toast.error('Total available tickets must be at least 1.');
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        ticketPrice: Number(form.ticketPrice) || 0,
        totalTickets: Number(form.totalTickets),
        registrationDeadline: form.registrationDeadline || form.date,
        status,
      };

      if (isEditMode) {
        const { data } = await api.put(`/events/${id}`, payload);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/events', payload);
        toast.success(data.message);
      }
      navigate('/organizer/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save event.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-10 w-64 bg-slate-200 rounded-xl" />
        <div className="h-96 bg-white rounded-3xl border border-slate-200" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/organizer/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Organizer Dashboard
          </Link>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            {isEditMode ? 'Edit Event' : 'Create New Event'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Fill in event details, preview your cover banner, and save as draft or publish.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={handleChange('title')}
                placeholder="e.g., AI Engineering Summit 2027"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                value={form.category}
                onChange={handleChange('category')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Event Description * (min 20 characters)
            </label>
            <textarea
              rows={5}
              required
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Describe the agenda, speakers, prerequisites, and what attendees will experience..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={handleChange('date')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Start Time *
              </label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={handleChange('startTime')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                End Time *
              </label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={handleChange('endTime')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reg. Deadline *
              </label>
              <input
                type="date"
                value={form.registrationDeadline}
                onChange={handleChange('registrationDeadline')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Venue & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Venue Address *
              </label>
              <input
                type="text"
                required
                value={form.venue}
                onChange={handleChange('venue')}
                placeholder="e.g., Convention Centre Hall B"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={handleChange('city')}
                placeholder="e.g., Bengaluru"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Price & Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ticket Price (INR — 0 for Free) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.ticketPrice}
                onChange={handleChange('ticketPrice')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Total Available Tickets *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.totalTickets}
                onChange={handleChange('totalTickets')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={handleChange('contactEmail')}
                placeholder="events@organization.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contact Phone
              </label>
              <input
                type="tel"
                value={form.contactPhone}
                onChange={handleChange('contactPhone')}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitWithStatus('draft')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitWithStatus('pending')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-sm font-semibold disabled:opacity-50"
            >
              <FileEdit className="w-4 h-4" />
              Submit for Admin Review
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitWithStatus('published')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-gradient text-white text-sm font-bold shadow-glow disabled:opacity-50 ml-auto"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Saving...' : isEditMode ? 'Update & Publish' : 'Publish Event'}
            </button>
          </div>
        </div>

        {/* Right Cover Image & Preview Panel */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-violet-600" />
              Cover Image Preview
            </h2>

            <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-navy-900 border border-slate-200">
              {form.image ? (
                <img
                  src={form.image}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                  No cover selected
                </div>
              )}
            </div>

            <label className="block">
              <span className="sr-only">Upload cover image</span>
              <div className="cursor-pointer w-full py-2.5 px-4 rounded-xl border border-dashed border-violet-300 bg-violet-50/50 hover:bg-violet-50 text-violet-700 text-xs font-bold text-center flex items-center justify-center gap-2 transition">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading image...' : 'Upload Image (Cloudinary / Local)'}
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Or paste Image URL
              </label>
              <input
                type="text"
                value={form.image}
                onChange={handleChange('image')}
                placeholder="https://... or /images/events/..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Quick Theme Covers</p>
              <div className="grid grid-cols-3 gap-1.5">
                {DEFAULT_COVER_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, image: preset.url }))}
                    className={`p-1.5 rounded-lg border text-[10px] font-semibold truncate transition ${
                      form.image === preset.url
                        ? 'border-violet-600 bg-violet-50 text-violet-700'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
