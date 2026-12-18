# EVENTIFY — Smart Event Management Platform

EVENTIFY is a full-stack event discovery, ticket reservation, and event operations platform built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB (Mongoose), and Firebase Authentication**.

---

## Project Overview

EVENTIFY connects event attendees, organizers, and platform administrators in a unified workflow:

- **Attendees** can discover events by search, category, city, and date, save events to a wishlist, reserve tickets atomically in Demo Booking Mode, receive QR-code digital passes, download printable tickets, submit reviews, and cancel eligible bookings.
- **Organizers** can create, draft, edit, publish, or submit events for review, upload cover images, adjust ticket capacities, monitor ticket velocity charts, inspect participant rosters, and export participant lists as CSV.
- **Administrators** can inspect live platform statistics, approve or reject submitted events, feature events, manage user roles (`user`, `organizer`, `admin`), and activate/deactivate accounts.

---

## Features

- **Modern Dark Navy & White UI**: Responsive SaaS-inspired design with purple/blue accent gradients, Lucide icons, skeleton loaders, toast notifications, and empty states.
- **Atomic Ticket Reservations**: Uses conditional atomic MongoDB updates (`availableTickets: { $gte: quantity }`) to prevent overselling under concurrent bookings, plus automatic ticket restoration on cancellation.
- **Demo Booking Mode (Razorpay Ready)**: Clearly marks reservations as Demo Mode (`paymentMode: 'demo'`, `paymentStatus: 'demo_reserved'`) with a modular `paymentService.js` ready for Razorpay signature verification.
- **QR Code Digital Passes & Downloadable Tickets**: Generates scannable QR codes (`qrcode.react`) and downloadable HTML/printable event passes.
- **Authentication & Security**:
  - Dual-ready authentication: supports **Firebase Authentication** (Email/Password + Google OAuth verified on the backend via `firebase-admin`) and a built-in **Local JWT + bcryptjs** fallback when Firebase credentials are not configured.
  - Role-based authorization (`user`, `organizer`, `admin`) enforced strictly from MongoDB on the server—never trusting roles sent from the client.
  - Helmet security headers, CORS allowlist, input validation, and rate limiting on sensitive auth and booking endpoints.
- **Media & Email Integrations with Fallbacks**:
  - **Cloudinary** image uploads with automatic fallback to local `server/uploads/`.
  - **Nodemailer SMTP** booking confirmation emails with console preview fallback when SMTP is omitted.
  - **MongoDB** connection with automatic `mongodb-memory-server` fallback in local development when no local `mongod` or Atlas URI is reachable.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, `qrcode.react`, Firebase Web SDK |
| **Backend** | Node.js, Express.js, Mongoose, JWT, `bcryptjs`, `firebase-admin`, `helmet`, `express-rate-limit`, `multer` |
| **Database** | MongoDB (Mongoose schemas + text/compound indexes) |
| **Integrations** | Cloudinary (images), Nodemailer (email), Razorpay-ready modular payment service |

---

## Architecture & Folder Structure

```text
event-management/
├── client/
│   ├── public/images/events/   # Custom SVG cover art for seeded demo events
│   └── src/
│       ├── components/         # Navbar, Footer, EventCard, TicketModal, Charts, Skeletons
│       ├── context/            # AuthContext, ToastContext
│       ├── hooks/              # useAuth, useToast
│       ├── layouts/            # MainLayout
│       ├── pages/              # Home, Explore, Details, Auth, Dashboards, EventForm
│       ├── services/           # Axios API client, Firebase Web SDK initializer
│       └── utils/              # Categories, currency/date formatters
├── server/
│   ├── config/                 # MongoDB (+ memory fallback), Firebase Admin, Cloudinary
│   ├── controllers/            # Auth, Events, Bookings, SavedEvents, Admin, Upload
│   ├── middleware/             # JWT/Firebase auth, role guards, rate limiters, multer
│   ├── models/                 # User, Event, Booking, SavedEvent, Review
│   ├── routes/                 # REST API route definitions
│   ├── services/               # EmailService, modular PaymentService
│   ├── utils/                  # Error handlers, validators, demo seed script
│   └── server.js               # Express entry point
├── package.json
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- Node.js `v18+` (tested with Node `v26.15.0`)
- npm `v9+`
- Optional: MongoDB Atlas URI or local `mongod` (if unavailable, local dev automatically uses `mongodb-memory-server`)

### 1. Install Dependencies

```bash
npm run install:all
```

Or install manually:

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your credentials as needed:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

#### `server/.env.example`
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/eventify
ALLOW_MEMORY_DB_FALLBACK=true
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d

# Optional Firebase Admin SDK
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Optional Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional SMTP
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=Eventify <noreply@eventify.local>

# Optional Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

#### `client/.env.example`
```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### 3. Run the Application

Start the backend API server (seeds demo data automatically if the database is empty):

```bash
npm run dev:server
```

In a second terminal, start the React + Vite frontend:

```bash
npm run dev:client
```

Open `http://localhost:5173` in your browser.

---

## Demo Accounts (Seeded Demo Data)

All seeded records are marked with `isDemo: true`:

| Role | Email | Password |
| --- | --- | --- |
| **Attendee (`user`)** | `maya@eventify.demo` | `User@1234` |
| **Organizer (`organizer`)** | `alex@eventify.demo` | `Organizer@1234` |
| **Admin (`admin`)** | `admin@eventify.demo` | `Admin@1234` |

---

## REST API Documentation

### Health
- `GET /api/health` — Database and integration status.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register as `user` or `organizer` (hashed password).
- `POST /api/auth/login` — Email/password login returning JWT.
- `POST /api/auth/firebase` — Verify Firebase ID token and sync MongoDB user.
- `POST /api/auth/forgot-password` — Generate password reset token.
- `POST /api/auth/reset-password` — Reset password using token.
- `GET /api/auth/me` — Get authenticated user profile & DB role.
- `PUT /api/auth/profile` — Update authenticated user's profile details.

### Events (`/api/events`)
- `GET /api/events` — List published events (`search`, `category`, `city`, `date`, `sort`, `featured`, `page`, `limit`).
- `GET /api/events/stats` — Public platform statistics from MongoDB.
- `GET /api/events/categories` — Published event counts per category.
- `GET /api/events/:id` — Event details, organizer info, related events, reviews, saved status.
- `POST /api/events` — Create event (`organizer` or `admin`).
- `PUT /api/events/:id` — Edit event (`owner` or `admin`).
- `DELETE /api/events/:id` — Delete event (`owner` or `admin`).
- `PATCH /api/events/:id/cancel` — Cancel event (`owner` or `admin`).
- `GET /api/events/organizer/my` — Organizer's events and analytics (`organizer` or `admin`).
- `GET /api/events/:id/participants` — View event bookings (`owner` or `admin`).
- `GET /api/events/:id/participants/csv` — Download CSV participant list (`owner` or `admin`).
- `POST /api/events/:id/reviews` — Submit or update event rating & review (`authenticated`).

### Bookings (`/api/bookings`)
- `POST /api/bookings` — Reserve tickets atomically in Demo Booking Mode.
- `GET /api/bookings/my` — List current user's bookings.
- `GET /api/bookings/:id` — Fetch single booking (owner, event organizer, or admin only).
- `PATCH /api/bookings/:id/cancel` — Cancel eligible booking and restore ticket availability.

### Saved Events & Uploads
- `GET /api/saved-events` — List saved wishlist events.
- `POST /api/saved-events/:eventId` — Toggle save/unsave event.
- `POST /api/upload/image` — Upload event cover image (Cloudinary or `/uploads` fallback).

### Admin (`/api/admin`) — `admin` role required
- `GET /api/admin/dashboard` — Platform metrics, category breakdown, recent bookings.
- `GET /api/admin/users` — List & search users.
- `PATCH /api/admin/users/:id/role` — Update user role.
- `PATCH /api/admin/users/:id/status` — Activate or deactivate user.
- `GET /api/admin/events` — List all events across all statuses.
- `PATCH /api/admin/events/:id/status` — Approve (`published`), reject (`rejected`), or cancel events.
- `PATCH /api/admin/events/:id/featured` — Toggle featured flag.

---

## Screenshots

- **Landing & Hero**: Dark navy hero with search bar, live DB stats, featured cards, and category grid.
- **Explore Events**: Multi-facet filtering by search, category, city, date range, and popularity/price sorting.
- **Event Details & QR Pass**: Interactive ticket selector, Demo Mode transparency banner, QR code modal, and downloadable HTML pass.
- **Organizer & Admin Consoles**: Analytics bar charts, CSV export, participant roster modal, and pending event approval queue.

---

## Deployment Instructions

1. **Database**: Provision a MongoDB Atlas cluster and set `MONGODB_URI` in production (`ALLOW_MEMORY_DB_FALLBACK=false`, `NODE_ENV=production`).
2. **Backend (Render / Railway / Fly.io)**:
   - Set root/start command to `npm --prefix server start`.
   - Configure `JWT_SECRET`, `CLIENT_URL`, and optional Firebase Admin, Cloudinary, and SMTP credentials.
3. **Frontend (Vercel / Netlify)**:
   - Build command: `npm --prefix client run build`
   - Output directory: `client/dist`
   - Set `VITE_API_URL` to your deployed backend `/api` URL and configure `VITE_FIREBASE_*` keys if using Firebase Auth.

---

## Future Customization & Maintenance Guide

Use this quick reference whenever you want to update colors, add features, or debug locally:

### 1. Changing the Color Combination
All colors are centralized in two files:
- **`client/src/index.css`**: Edit the `:root` CSS variables (`--surface-dark-deep`, `--surface-dark`, `--brand-primary`, `--brand-secondary`, `--brand-highlight`) for hero backgrounds, gradient text, and primary CTA buttons.
- **`client/tailwind.config.js`**: Update the `ocean` (dark slate surfaces) and `brand` (teal accent scale) objects, and `client/src/utils/constants.js` for category badge colors.

### 2. Where Key Logic Lives
- **Routing & Role Guards**: `client/src/App.jsx` and `client/src/components/ProtectedRoute.jsx`
- **Auth State & Token Sync**: `client/src/context/AuthContext.jsx`
- **API Client & Error Formatting**: `client/src/services/api.js`
- **Backend Entry & Database Fallback**: `server/server.js` and `server/config/db.js`
- **Models → Controllers → Routes**: `server/models/`, `server/controllers/`, `server/routes/`

### 3. Windows PowerShell Tip
If PowerShell blocks `npm` scripts (`npm.ps1 cannot be loaded`), use `npm.cmd`:
```powershell
npm.cmd --prefix server run dev
npm.cmd --prefix client run dev
```
