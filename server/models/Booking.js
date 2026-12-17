const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    ticketType: {
      type: String,
      trim: true,
      default: 'Standard Pass',
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      max: [10, 'Maximum 10 tickets per booking'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    attendeeDetails: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, trim: true, default: '' },
      notes: { type: String, trim: true, default: '' },
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
    // Keep payment gateway integration modular; never claim real payment unless verified by gateway
    paymentMode: {
      type: String,
      enum: ['demo', 'razorpay'],
      default: 'demo',
    },
    paymentStatus: {
      type: String,
      enum: ['demo_reserved', 'pending_gateway', 'paid_verified', 'refunded'],
      default: 'demo_reserved',
    },
    qrData: {
      type: String,
      default: '',
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ eventId: 1, bookingStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
