const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectDB, getDbStatus } = require('./config/db');
const { initFirebaseAdmin, isFirebaseConfigured } = require('./config/firebase');
const { initCloudinary, isCloudinaryConfigured } = require('./config/cloudinary');
const { seedDatabaseIfEmpty } = require('./utils/seedData');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./utils/errors');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const savedEventRoutes = require('./routes/savedEventRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// Security headers (allow cross-origin images for uploaded assets)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve locally uploaded images when Cloudinary is not configured
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Apply general API rate limiter
app.use('/api', apiLimiter);

// Health & config status endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'Eventify API',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    integrations: {
      firebaseAuth: isFirebaseConfigured(),
      cloudinary: isCloudinaryConfigured(),
      paymentMode: 'demo',
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/saved-events', savedEventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  initFirebaseAdmin();
  initCloudinary();
  await connectDB();
  await seedDatabaseIfEmpty();

  const server = app.listen(PORT, () => {
    console.log(`[Eventify] API server listening on http://localhost:${PORT}`);
  });

  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Eventify] Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
