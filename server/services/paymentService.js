const crypto = require('crypto');

/**
 * Modular Payment Service
 * Currently operates in Demo Booking Mode unless Razorpay keys are configured
 * and explicitly verified by the payment gateway.
 */
function isRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

async function processBookingPayment({ amount, currency = 'INR', requestedMode = 'demo' }) {
  // Never claim real payment completed unless verified by a real payment gateway
  if (requestedMode === 'razorpay' && isRazorpayConfigured() && amount > 0) {
    // Placeholder for Razorpay SDK order creation & signature verification
    return {
      paymentMode: 'razorpay',
      paymentStatus: 'pending_gateway',
      gatewayConfigured: true,
      message: 'Razorpay gateway verification required before marking paid',
    };
  }

  return {
    paymentMode: 'demo',
    paymentStatus: 'demo_reserved',
    gatewayConfigured: isRazorpayConfigured(),
    referenceId: `DEMO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    message: 'Demo booking mode — no real payment processed',
  };
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  if (!isRazorpayConfigured()) return false;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

module.exports = {
  isRazorpayConfigured,
  processBookingPayment,
  verifyRazorpaySignature,
};
