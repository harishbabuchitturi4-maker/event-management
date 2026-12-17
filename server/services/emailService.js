const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendBookingConfirmationEmail({ to, booking, event }) {
  const subject = `Eventify Booking Confirmed: ${event.title} (${booking.bookingId})`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
      <div style="background: linear-gradient(135deg, #0f172a, #4c1d95); padding: 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
        <h1 style="margin: 0; font-size: 22px;">EVENTIFY</h1>
        <p style="margin: 6px 0 0; opacity: 0.85;">Booking Confirmation (${booking.paymentMode === 'demo' ? 'Demo Mode' : 'Verified'})</p>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
        <p>Hi <strong>${booking.attendeeDetails.fullName}</strong>,</p>
        <p>Your seats for <strong>${event.title}</strong> are reserved!</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #64748b;">Booking ID</td><td style="font-weight: bold;">${booking.bookingId}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Ticket Type</td><td>${booking.ticketType} x ${booking.quantity}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Total Amount</td><td>${booking.totalAmount === 0 ? 'Free' : `₹${booking.totalAmount}`} (${booking.paymentStatus})</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Date & Time</td><td>${new Date(event.date).toDateString()} | ${event.startTime} - ${event.endTime}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Venue</td><td>${event.venue}, ${event.city}</td></tr>
        </table>
        <p style="font-size: 12px; color: #64748b;">Present your QR ticket from your Eventify User Dashboard at the venue.</p>
      </div>
    </div>
  `;

  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[Email Preview] To: ${to} | Subject: ${subject}`);
    return { delivered: false, mode: 'console_preview' };
  }

  try {
    const info = await mailer.sendMail({
      from: process.env.SMTP_FROM || 'Eventify <noreply@eventify.local>',
      to,
      subject,
      html,
    });
    return { delivered: true, mode: 'smtp', messageId: info.messageId };
  } catch (error) {
    console.warn('[Email] Failed to send SMTP email:', error.message);
    return { delivered: false, mode: 'smtp_error', error: error.message };
  }
}

module.exports = { sendBookingConfirmationEmail };
