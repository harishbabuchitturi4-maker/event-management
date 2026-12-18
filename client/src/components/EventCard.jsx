import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, Heart, Star, ArrowUpRight } from 'lucide-react';
import { CATEGORY_DETAILS, formatCurrency, formatShortDate } from '../utils/constants';

export default function EventCard({ event, isSaved = false, onToggleSave }) {
  const catDetails = CATEGORY_DETAILS[event.category];
  const catStyle = catDetails?.lightBadge || 'bg-slate-100 text-slate-700 border-slate-200';
  const accentBar = catDetails?.accentBar || 'from-brand-500 to-sky-500';
  const lowSeats = event.availableTickets > 0 && event.availableTickets <= 15;
  const soldOut = event.availableTickets <= 0;

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-xl hover:border-brand-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      <div className={`h-1 w-full bg-gradient-to-r ${accentBar}`} />
      {/* Cover Image */}
      <div className="relative aspect-[16/9] bg-brand-50 overflow-hidden">
        <Link to={`/events/${event._id}`} className="block w-full h-full">
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border backdrop-blur-md bg-white/95 ${catStyle}`}
          >
            {event.category}
          </span>
          {event.isFeatured && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow">
              Featured
            </span>
          )}
          {event.isDemo && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-slate-700 border border-slate-200 shadow-sm">
              Demo
            </span>
          )}
        </div>

        {/* Save button */}
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(event._id);
            }}
            aria-label={isSaved ? 'Remove from saved events' : 'Save event'}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border shadow-sm transition ${
              isSaved
                ? 'bg-rose-500 border-rose-400 text-white'
                : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Price pill */}
        <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-900 shadow-sm text-xs font-bold">
          {formatCurrency(event.ticketPrice)}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-700">
            <Calendar className="w-3.5 h-3.5" />
            {formatShortDate(event.date)} • {event.startTime}
          </span>
          {event.averageRating > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {event.averageRating}
            </span>
          )}
        </div>

        <Link to={`/events/${event._id}`} className="group-hover:text-brand-700 transition-colors">
          <h3 className="font-display text-lg font-bold text-slate-900 line-clamp-2 leading-snug mb-2">
            {event.title}
          </h3>
        </Link>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
          {event.description}
        </p>

        <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">
              {event.venue}, {event.city}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                soldOut
                  ? 'text-rose-600'
                  : lowSeats
                    ? 'text-amber-600'
                    : 'text-emerald-600'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              {soldOut ? 'Sold Out' : `${event.availableTickets} seats left`}
            </span>

            <Link
              to={`/events/${event._id}`}
              className="inline-flex items-center gap-1 font-semibold text-sm text-brand-700 hover:text-brand-900 transition"
            >
              View Details
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
