import { QRCodeSVG } from 'qrcode.react';
import { X, Printer, Download, Calendar, MapPin, Ticket, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/constants';

export default function TicketModal({ booking, onClose }) {
  if (!booking) return null;
  const event = booking.eventId || {};

  const handleDownloadTicket = () => {
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Eventify Ticket - ${booking.bookingId}</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; background: #f8fafc; padding: 32px; color: #0f172a; }
    .ticket { max-width: 640px; margin: 0 auto; background: #fff; border-radius: 16px; border: 1px solid #cbd5e1; overflow: hidden; }
    .header { background: linear-gradient(135deg, #f0fdfa, #e0f2fe); color: #0f172a; padding: 24px; border-bottom: 2px solid #99f6e4; }
    .body { padding: 24px; }
    .row { display: flex; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
    .label { color: #64748b; font-size: 13px; }
    .val { font-weight: 600; font-size: 14px; }
    .badge { display: inline-block; background: #f0fdfa; color: #0f766e; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div style="font-size:12px;opacity:.8;letter-spacing:1px;">EVENTIFY DIGITAL PASS</div>
      <h1 style="margin:6px 0 4px;font-size:22px;">${event.title || 'Event Pass'}</h1>
      <div>Booking ID: <strong>${booking.bookingId}</strong></div>
    </div>
    <div class="body">
      <div class="row"><span class="label">Attendee</span><span class="val">${booking.attendeeDetails?.fullName || ''}</span></div>
      <div class="row"><span class="label">Email</span><span class="val">${booking.attendeeDetails?.email || ''}</span></div>
      <div class="row"><span class="label">Ticket Tier</span><span class="val">${booking.ticketType} × ${booking.quantity}</span></div>
      <div class="row"><span class="label">Date & Time</span><span class="val">${formatDate(event.date)} | ${event.startTime || ''} - ${event.endTime || ''}</span></div>
      <div class="row"><span class="label">Venue</span><span class="val">${event.venue || ''}, ${event.city || ''}</span></div>
      <div class="row"><span class="label">Amount</span><span class="val">${formatCurrency(booking.totalAmount)} (${booking.paymentMode === 'demo' ? 'Demo Reservation' : booking.paymentStatus})</span></div>
      <div style="margin-top:16px;"><span class="badge">Status: ${booking.bookingStatus.toUpperCase()}</span></div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.bookingId}-ticket.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Booking Ticket Confirmation"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Top Banner */}
        <div className="bg-hero-theme text-slate-900 p-6 relative border-b border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition no-print"
            aria-label="Close ticket modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {booking.bookingStatus === 'cancelled'
              ? 'Booking Cancelled'
              : 'Confirmed (Demo Booking Mode)'}
          </div>

          <h3 className="font-display text-xl font-bold leading-snug pr-8 text-slate-900">
            {event.title || 'Event Pass'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Booking ID: <span className="font-mono font-semibold text-brand-700">{booking.bookingId}</span>
          </p>
        </div>

        {/* Body + QR */}
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm shrink-0">
              <QRCodeSVG
                value={booking.qrData || booking.bookingId}
                size={112}
                level="M"
              />
            </div>
            <div className="space-y-1.5 text-sm text-slate-700 w-full">
              <p className="font-bold text-slate-900 text-base">
                {booking.attendeeDetails?.fullName}
              </p>
              <p className="text-xs text-slate-500">{booking.attendeeDetails?.email}</p>
              <div className="pt-1 flex items-center gap-2 text-xs font-semibold text-brand-700">
                <Ticket className="w-4 h-4" />
                {booking.ticketType} × {booking.quantity}
              </div>
              <p className="text-xs font-semibold text-slate-900">
                Total: {formatCurrency(booking.totalAmount)}{' '}
                <span className="text-slate-500 font-normal">
                  ({booking.paymentMode === 'demo' ? 'Demo Reserved' : booking.paymentStatus})
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl">
              <Calendar className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">{formatDate(event.date)}</p>
                <p>
                  {event.startTime} - {event.endTime}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">{event.city}</p>
                <p className="line-clamp-1">{event.venue}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1 no-print">
            <button
              type="button"
              onClick={handleDownloadTicket}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl btn-primary text-white text-sm font-semibold shadow-glow transition"
            >
              <Download className="w-4 h-4" />
              Download Ticket
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
