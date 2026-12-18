import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  User,
  Mail,
  Phone,
  Heart,
  Share2,
  Star,
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import EventCard from '../components/EventCard';
import TicketModal from '../components/TicketModal';
import { formatCurrency, formatDate } from '../utils/constants';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Booking form state
  const [selectedTicketType, setSelectedTicketType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [attendeePhone, setAttendeePhone] = useState('');
  const [attendeeNotes, setAttendeeNotes] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setAttendeeName((prev) => prev || user.name || '');
      setAttendeeEmail((prev) => prev || user.email || '');
      setAttendeePhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function fetchDetails() {
      setLoading(true);
      try {
        const { data } = await api.get(`/events/${id}`);
        if (!active) return;
        setEvent(data.event);
        setRelatedEvents(data.relatedEvents || []);
        setReviews(data.reviews || []);
        setIsSaved(Boolean(data.isSaved));

        const types = data.event.ticketTypes;
        if (Array.isArray(types) && types.length > 0) {
          setSelectedTicketType(types[0].name);
        } else {
          setSelectedTicketType(data.event.ticketPrice === 0 ? 'Free Pass' : 'Standard Pass');
        }
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err, 'Could not load event details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchDetails();
    return () => {
      active = false;
    };
  }, [id, toast]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to save this event.');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/saved-events/${event._id}`);
      setIsSaved(data.saved);
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(shareUrl);
    toast.success('Event link copied to clipboard!');
  };

  const ticketTiers =
    event?.ticketTypes?.length > 0
      ? event.ticketTypes
      : [
          {
            name: event?.ticketPrice === 0 ? 'Free Pass' : 'Standard Pass',
            price: event?.ticketPrice || 0,
            description: 'General event admission',
          },
        ];

  const activeTier =
    ticketTiers.find((t) => t.name === selectedTicketType) || ticketTiers[0];
  const totalAmount = (activeTier?.price || 0) * quantity;

  const deadlinePassed = event
    ? new Date(new Date(event.registrationDeadline).setHours(23, 59, 59, 999)) < new Date()
    : false;
  const isBookable =
    event &&
    event.status === 'published' &&
    event.availableTickets > 0 &&
    !deadlinePassed;

  const handleBookNow = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to register and book tickets.');
      navigate('/login');
      return;
    }
    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      toast.error('Please enter attendee name and email.');
      return;
    }

    setBookingSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        eventId: event._id,
        ticketType: activeTier.name,
        quantity,
        paymentMode: 'demo',
        attendeeDetails: {
          fullName: attendeeName.trim(),
          email: attendeeEmail.trim(),
          phone: attendeePhone.trim(),
          notes: attendeeNotes.trim(),
        },
      });

      const nextAvailable = Math.max(0, (event?.availableTickets ?? 0) - quantity);
      setEvent((prev) => ({
        ...prev,
        availableTickets: Math.max(0, prev.availableTickets - quantity),
        ticketsSold: (prev.ticketsSold || 0) + quantity,
      }));
      setQuantity((prevQty) => Math.min(prevQty, Math.max(1, nextAvailable)));
      setConfirmedBooking(data.booking);
      toast.success('Booking confirmed! Your QR pass is ready.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Booking failed.'));
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Log in to leave a review.');
      return;
    }
    if (comment.trim().length < 3) {
      toast.error('Please write a short review (at least 3 characters).');
      return;
    }
    setReviewSubmitting(true);
    try {
      const { data } = await api.post(`/events/${event._id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setReviews(data.reviews || []);
      setEvent((prev) => ({
        ...prev,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      setComment('');
      toast.success('Thank you! Your review has been posted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse space-y-6">
        <div className="h-80 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-slate-200 rounded-3xl" />
          <div className="h-96 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Event not found</h1>
        <p className="text-slate-600 text-sm">
          This event may have been removed or is not yet published.
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore Events
        </Link>
      </div>
    );
  }

  const seatsSoldPct = Math.min(
    100,
    Math.round(((event.totalTickets - event.availableTickets) / Math.max(1, event.totalTickets)) * 100)
  );

  return (
    <div className="bg-slate-50 pb-16">
      {/* Top Light Hero Banner */}
      <div className="bg-hero-theme text-slate-900 py-8 pb-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 border border-brand-200 text-brand-700">
                  {event.category}
                </span>
                {event.isDemo && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700">
                    Demo Event
                  </span>
                )}
                {event.status !== 'published' && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 uppercase">
                    Status: {event.status}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-slate-900">
                {event.title}
              </h1>

              <div className="flex flex-wrap gap-4 text-sm text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-brand-600" />
                  {formatDate(event.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-600" />
                  {event.startTime} - {event.endTime}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  {event.venue}, {event.city}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                    isSaved
                      ? 'bg-rose-500 border-rose-400 text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save Event'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-brand-50">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Booking Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Details Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* About */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
                About This Event
              </h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>

              <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 font-medium">Registration Deadline</p>
                  <p className="font-bold text-slate-900 mt-1">
                    {formatDate(event.registrationDeadline)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 font-medium">Remaining Capacity</p>
                  <p className="font-bold text-slate-900 mt-1">
                    {event.availableTickets} / {event.totalTickets} tickets left
                  </p>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-600 to-sky-600 rounded-full"
                      style={{ width: `${seatsSoldPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Organizer Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                Organizer Details
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600 to-sky-600 text-white font-bold flex items-center justify-center text-lg">
                    {event.organizerId?.name?.charAt(0) || 'O'}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-brand-600" />
                      {event.organizerId?.name || 'Eventify Organizer'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Verified Event Host</p>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  {(event.contactEmail || event.organizerId?.email) && (
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {event.contactEmail || event.organizerId?.email}
                    </p>
                  )}
                  {event.contactPhone && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {event.contactPhone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Reviews & Ratings */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Reviews &amp; Ratings
                </h2>
                <div className="flex items-center gap-1.5 text-sm font-bold text-amber-600">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {event.averageRating || 'New'} ({event.reviewCount || reviews.length} reviews)
                </div>
              </div>

              {isAuthenticated && (
                <form onSubmit={handleReviewSubmit} className="bg-slate-50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">Your Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts about this event..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-4 py-2 rounded-xl btn-primary text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {reviewSubmitting ? 'Posting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet. Be the first to share feedback!</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-slate-900">
                          {r.userId?.name || 'Attendee'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {r.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Booking Panel */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-white rounded-2xl border border-slate-200 p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Starting Price</p>
                  <p className="font-display text-3xl font-extrabold text-slate-900">
                    {formatCurrency(activeTier?.price ?? event.ticketPrice)}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    event.availableTickets > 0
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {event.availableTickets > 0
                    ? `${event.availableTickets} seats available`
                    : 'Sold Out'}
                </span>
              </div>

              {/* Demo Payment Transparency Notice */}
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900">
                <ShieldAlert className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Demo Booking Mode:</span> No real money is charged.
                  Reservations atomically lock seats &amp; issue QR passes (Razorpay modular ready).
                </div>
              </div>

              <form onSubmit={handleBookNow} className="space-y-4">
                {/* Ticket Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Select Ticket Type
                  </label>
                  <div className="space-y-2">
                    {ticketTiers.map((tier) => (
                      <button
                        key={tier.name}
                        type="button"
                        onClick={() => setSelectedTicketType(tier.name)}
                        className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                          activeTier?.name === tier.name
                            ? 'border-brand-600 bg-brand-50/70 ring-1 ring-brand-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm text-slate-900">{tier.name}</p>
                          {tier.description && (
                            <p className="text-xs text-slate-500 mt-0.5">{tier.description}</p>
                          )}
                        </div>
                        <span className="font-bold text-sm text-slate-900">
                          {formatCurrency(tier.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <label
                    htmlFor="ticket-qty"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Quantity (max 10 per booking)
                  </label>
                  <select
                    id="ticket-qty"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    disabled={!isBookable}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {Array.from(
                      { length: Math.min(10, Math.max(1, event.availableTickets)) },
                      (_, idx) => idx + 1
                    ).map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Ticket' : 'Tickets'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Attendee Details */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 uppercase">
                    Registration Details
                  </p>
                  <input
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="Attendee Full Name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="email"
                    required
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    placeholder="Attendee Email Address"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="tel"
                    value={attendeePhone}
                    onChange={(e) => setAttendeePhone(e.target.value)}
                    placeholder="Phone Number (Optional)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="text"
                    value={attendeeNotes}
                    onChange={(e) => setAttendeeNotes(e.target.value)}
                    placeholder="Special notes or dietary info (Optional)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Summary */}
                <div className="bg-slate-50 rounded-xl p-3.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">
                    Total ({quantity} × {formatCurrency(activeTier?.price || 0)})
                  </span>
                  <span className="font-display text-lg font-extrabold text-slate-900">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isBookable || bookingSubmitting}
                  className="w-full py-3.5 rounded-xl btn-primary text-white font-bold text-sm shadow-glow flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <Ticket className="w-4 h-4" />
                  {bookingSubmitting
                    ? 'Confirming Reservation...'
                    : deadlinePassed
                      ? 'Registration Closed'
                      : event.availableTickets <= 0
                        ? 'Sold Out'
                        : event.status !== 'published'
                          ? 'Not Published'
                          : 'Register Now (Demo Booking)'}
                </button>
              </form>

              <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Instant QR confirmation &amp; free cancellation before event date
              </p>
            </div>
          </div>
        </div>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-6">
              Related {event.category} Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedEvents.map((rel) => (
                <EventCard key={rel._id} event={rel} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Confirmation QR Modal */}
      {confirmedBooking && (
        <TicketModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
        />
      )}
    </div>
  );
}
