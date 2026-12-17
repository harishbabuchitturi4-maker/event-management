const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const SavedEvent = require('../models/SavedEvent');
const Review = require('../models/Review');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(10, 0, 0, 0);
  return d;
}

async function seedDatabaseIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { seeded: false, reason: 'Database already contains data' };
  }

  console.log('[Seed] Populating initial Eventify demo dataset...');

  const [adminHash, organizerHash, userHash] = await Promise.all([
    bcrypt.hash('Admin@1234', 10),
    bcrypt.hash('Organizer@1234', 10),
    bcrypt.hash('User@1234', 10),
  ]);

  const [admin, techOrganizer, cultureOrganizer, attendee] = await User.create([
    {
      name: 'Elena Vance (Admin)',
      email: 'admin@eventify.demo',
      passwordHash: adminHash,
      role: 'admin',
      authProvider: 'local',
      isDemo: true,
    },
    {
      name: 'Alex Rivera (TechPulse)',
      email: 'alex@eventify.demo',
      passwordHash: organizerHash,
      role: 'organizer',
      authProvider: 'local',
      phone: '+91 98765 11223',
      isDemo: true,
    },
    {
      name: 'Priya Sharma (VibeCraft)',
      email: 'priya@eventify.demo',
      passwordHash: organizerHash,
      role: 'organizer',
      authProvider: 'local',
      phone: '+91 98765 44556',
      isDemo: true,
    },
    {
      name: 'Maya Lin',
      email: 'maya@eventify.demo',
      passwordHash: userHash,
      role: 'user',
      authProvider: 'local',
      phone: '+91 91234 56789',
      isDemo: true,
    },
  ]);

  const demoEventsPayload = [
    {
      title: 'Apex AI & Cloud Architecture Summit 2027',
      description:
        'Join 1,500+ engineering leaders, ML researchers, and full-stack builders for two tracks of deep-dive keynotes, live LLM systems architecture sessions, and hands-on cloud observability labs. Includes networking lounge access and speaker Q&A panels.',
      category: 'Technology',
      image: '/images/events/tech-summit.svg',
      date: daysFromNow(14),
      startTime: '09:30',
      endTime: '18:00',
      venue: 'KTPO Convention Centre, Whitefield',
      city: 'Bengaluru',
      ticketPrice: 1499,
      totalTickets: 300,
      availableTickets: 242,
      ticketTypes: [
        { name: 'Standard Pass', price: 1499, description: 'Full conference track & expo access' },
        { name: 'VIP Builder Pass', price: 2999, description: 'Front-row seating, workshops & speaker dinner' },
      ],
      registrationDeadline: daysFromNow(12),
      contactEmail: 'summit@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'published',
      isFeatured: true,
      isDemo: true,
      bookingsCount: 28,
      ticketsSold: 58,
      averageRating: 4.8,
      reviewCount: 2,
    },
    {
      title: 'NovaHack 48-Hour Global Builders Hackathon',
      description:
        'Build, ship, and pitch AI-native climate, fintech, and developer tooling products in 48 intense hours. Mentorship from senior engineers, high-speed workspace, midnight snacks, and demo day in front of seed investors.',
      category: 'Hackathons',
      image: '/images/events/hackathon.svg',
      date: daysFromNow(21),
      startTime: '08:00',
      endTime: '20:00',
      venue: 'T-Hub Phase 2 Innovation Campus',
      city: 'Hyderabad',
      ticketPrice: 0,
      totalTickets: 200,
      availableTickets: 134,
      ticketTypes: [
        { name: 'Hacker Pass (Free)', price: 0, description: 'Full 48h hacking floor, meals & mentorship' },
      ],
      registrationDeadline: daysFromNow(19),
      contactEmail: 'hack@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'published',
      isFeatured: true,
      isDemo: true,
      bookingsCount: 41,
      ticketsSold: 66,
      averageRating: 4.9,
      reviewCount: 1,
    },
    {
      title: 'Midnight Echoes: Electronic & Indie Music Festival',
      description:
        'An open-air audiovisual experience featuring live modular synth performers, indie bands, spatial sound design, and curated food pop-ups under the stars.',
      category: 'Music',
      image: '/images/events/music-fest.svg',
      date: daysFromNow(9),
      startTime: '17:30',
      endTime: '23:30',
      venue: 'Jio World Garden Amphitheatre',
      city: 'Mumbai',
      ticketPrice: 1299,
      totalTickets: 500,
      availableTickets: 318,
      ticketTypes: [
        { name: 'General Standing', price: 1299, description: 'Main stage lawn access' },
        { name: 'Fan Pit VIP', price: 2499, description: 'Priority entry, front stage deck & lounge' },
      ],
      registrationDeadline: daysFromNow(8),
      contactEmail: 'live@vibecraft.demo',
      contactPhone: '+91 98765 44556',
      organizerId: cultureOrganizer._id,
      status: 'published',
      isFeatured: true,
      isDemo: true,
      bookingsCount: 84,
      ticketsSold: 182,
      averageRating: 4.7,
      reviewCount: 1,
    },
    {
      title: 'Full-Stack React & System Design Intensive Workshop',
      description:
        'A hands-on 1-day engineering bootcamp covering React performance profiling, distributed caching patterns, API security, and clean production architecture. Bring your laptop.',
      category: 'Workshops',
      image: '/images/events/workshop.svg',
      date: daysFromNow(6),
      startTime: '10:00',
      endTime: '17:00',
      venue: '91springboard Indiranagar Hub',
      city: 'Bengaluru',
      ticketPrice: 799,
      totalTickets: 80,
      availableTickets: 44,
      ticketTypes: [
        { name: 'Workshop Seat', price: 799, description: 'Guided coding labs, repo templates & lunch' },
      ],
      registrationDeadline: daysFromNow(5),
      contactEmail: 'learn@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'published',
      isFeatured: false,
      isDemo: true,
      bookingsCount: 24,
      ticketsSold: 36,
      averageRating: 4.6,
      reviewCount: 1,
    },
    {
      title: 'Heritage Lantern & Contemporary Arts Showcase',
      description:
        'Celebrate regional craft, contemporary light installations, classical fusion performances, and artisan marketplaces in an evening cultural showcase.',
      category: 'Cultural',
      image: '/images/events/cultural.svg',
      date: daysFromNow(17),
      startTime: '16:00',
      endTime: '22:00',
      venue: 'Sundar Nursery Heritage Courtyard',
      city: 'New Delhi',
      ticketPrice: 499,
      totalTickets: 250,
      availableTickets: 195,
      ticketTypes: [
        { name: 'Cultural Entry', price: 499, description: 'Exhibition halls & evening stage access' },
        { name: 'Patron Pass', price: 999, description: 'Curator walkthrough + reserved performance seating' },
      ],
      registrationDeadline: daysFromNow(16),
      contactEmail: 'arts@vibecraft.demo',
      contactPhone: '+91 98765 44556',
      organizerId: cultureOrganizer._id,
      status: 'published',
      isFeatured: false,
      isDemo: true,
      bookingsCount: 29,
      ticketsSold: 55,
      averageRating: 4.5,
      reviewCount: 0,
    },
    {
      title: 'Metro Dawn 10K & Half Marathon Challenge',
      description:
        'Timed chip race through scenic city boulevards with hydration stations every 2 km, medical support, finisher medals, and post-run recovery zone.',
      category: 'Sports',
      image: '/images/events/sports.svg',
      date: daysFromNow(25),
      startTime: '05:30',
      endTime: '10:30',
      venue: 'Balewadi Sports Complex Track',
      city: 'Pune',
      ticketPrice: 650,
      totalTickets: 400,
      availableTickets: 280,
      ticketTypes: [
        { name: '10K Timed Run', price: 650, description: 'Timing bib, dry-fit tee & finisher medal' },
        { name: '21K Half Marathon', price: 950, description: 'Half marathon bib, kit & recovery brunch' },
      ],
      registrationDeadline: daysFromNow(22),
      contactEmail: 'run@vibecraft.demo',
      contactPhone: '+91 98765 44556',
      organizerId: cultureOrganizer._id,
      status: 'published',
      isFeatured: false,
      isDemo: true,
      bookingsCount: 62,
      ticketsSold: 120,
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Global EdTech & Career Accelerator Forum',
      description:
        'University educators, career mentors, and industry hiring managers share portfolio review clinics, fellowship insights, and future-of-learning frameworks.',
      category: 'Education',
      image: '/images/events/education.svg',
      date: daysFromNow(11),
      startTime: '10:00',
      endTime: '16:30',
      venue: 'IIT Research Park Auditorium',
      city: 'Chennai',
      ticketPrice: 299,
      totalTickets: 220,
      availableTickets: 170,
      ticketTypes: [
        { name: 'Student Pass', price: 199, description: 'All sessions & portfolio clinic' },
        { name: 'Professional Pass', price: 299, description: 'Full forum access & networking mixer' },
      ],
      registrationDeadline: daysFromNow(10),
      contactEmail: 'forum@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'published',
      isFeatured: false,
      isDemo: true,
      bookingsCount: 33,
      ticketsSold: 50,
      averageRating: 4.4,
      reviewCount: 0,
    },
    {
      title: 'Founders & Venture Capital Growth Conclave',
      description:
        'High-signal fireside chats with SaaS founders, B2B GTM playbooks, live pitch deck teardowns, and curated 1:1 founder-investor speed networking.',
      category: 'Business',
      image: '/images/events/business.svg',
      date: daysFromNow(28),
      startTime: '09:00',
      endTime: '17:30',
      venue: 'St. Regis Grand Ballroom',
      city: 'Mumbai',
      ticketPrice: 2499,
      totalTickets: 180,
      availableTickets: 112,
      ticketTypes: [
        { name: 'Founder Pass', price: 2499, description: 'Keynotes, pitch stage & luncheon' },
        { name: 'Executive VIP', price: 4499, description: 'Investor dinner & private roundtable' },
      ],
      registrationDeadline: daysFromNow(26),
      contactEmail: 'founders@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'published',
      isFeatured: true,
      isDemo: true,
      bookingsCount: 44,
      ticketsSold: 68,
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Starlight Stand-Up Comedy & Improv Gala',
      description:
        'Five touring headliners and an interactive improv troupe bring an unforgettable night of sharp observational comedy and crowd work.',
      category: 'Entertainment',
      image: '/images/events/entertainment.svg',
      date: daysFromNow(4),
      startTime: '19:30',
      endTime: '22:00',
      venue: 'Good Shepherd Auditorium',
      city: 'Bengaluru',
      ticketPrice: 599,
      totalTickets: 320,
      availableTickets: 190,
      ticketTypes: [
        { name: 'Balcony Seat', price: 599, description: 'Reserved balcony seating' },
        { name: 'Front Row Gold', price: 999, description: 'Front-tier seating + meet & greet' },
      ],
      registrationDeadline: daysFromNow(3),
      contactEmail: 'shows@vibecraft.demo',
      contactPhone: '+91 98765 44556',
      organizerId: cultureOrganizer._id,
      status: 'published',
      isFeatured: false,
      isDemo: true,
      bookingsCount: 79,
      ticketsSold: 130,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Quantum Computing & Cryptography Colloquium (Pending Demo)',
      description:
        'Academic and industry researchers present post-quantum security standards and quantum error correction breakthroughs. Submitted for admin approval demo.',
      category: 'Technology',
      image: '/images/events/tech-summit.svg',
      date: daysFromNow(35),
      startTime: '10:00',
      endTime: '16:00',
      venue: 'IISc Main Lecture Hall',
      city: 'Bengaluru',
      ticketPrice: 499,
      totalTickets: 150,
      availableTickets: 150,
      ticketTypes: [{ name: 'Colloquium Pass', price: 499, description: 'Full day colloquium entry' }],
      registrationDeadline: daysFromNow(33),
      contactEmail: 'quantum@techpulse.demo',
      contactPhone: '+91 98765 11223',
      organizerId: techOrganizer._id,
      status: 'pending',
      isFeatured: false,
      isDemo: true,
    },
    {
      title: 'Sunset Acoustic Rooftop Sessions (Pending Demo)',
      description:
        'Intimate acoustic sets by emerging singer-songwriters overlooking the skyline. Submitted for admin moderation workflow demonstration.',
      category: 'Music',
      image: '/images/events/music-fest.svg',
      date: daysFromNow(31),
      startTime: '18:00',
      endTime: '21:30',
      venue: 'Skydeck Terrace Lounge',
      city: 'Pune',
      ticketPrice: 699,
      totalTickets: 100,
      availableTickets: 100,
      ticketTypes: [{ name: 'Terrace Seat', price: 699, description: 'Includes welcome mocktail' }],
      registrationDeadline: daysFromNow(29),
      contactEmail: 'acoustic@vibecraft.demo',
      contactPhone: '+91 98765 44556',
      organizerId: cultureOrganizer._id,
      status: 'pending',
      isFeatured: false,
      isDemo: true,
    },
  ];

  const createdEvents = await Event.create(demoEventsPayload);

  // Create initial demo bookings for Maya Lin
  const [aiSummit, hackathon, musicFest, workshop] = createdEvents;

  await Booking.create([
    {
      bookingId: 'EVT-2027-DEMO01',
      userId: attendee._id,
      eventId: aiSummit._id,
      ticketType: 'Standard Pass',
      unitPrice: 1499,
      quantity: 2,
      totalAmount: 2998,
      attendeeDetails: {
        fullName: attendee.name,
        email: attendee.email,
        phone: attendee.phone,
        notes: 'Looking forward to the LLM systems track.',
      },
      bookingStatus: 'confirmed',
      paymentMode: 'demo',
      paymentStatus: 'demo_reserved',
      qrData: JSON.stringify({
        bookingId: 'EVT-2027-DEMO01',
        eventId: aiSummit._id.toString(),
        eventTitle: aiSummit.title,
        attendee: attendee.name,
        ticketType: 'Standard Pass',
        quantity: 2,
        mode: 'demo',
      }),
    },
    {
      bookingId: 'EVT-2027-DEMO02',
      userId: attendee._id,
      eventId: hackathon._id,
      ticketType: 'Hacker Pass (Free)',
      unitPrice: 0,
      quantity: 1,
      totalAmount: 0,
      attendeeDetails: {
        fullName: attendee.name,
        email: attendee.email,
        phone: attendee.phone,
        notes: 'Team track: Developer Tools',
      },
      bookingStatus: 'confirmed',
      paymentMode: 'demo',
      paymentStatus: 'demo_reserved',
      qrData: JSON.stringify({
        bookingId: 'EVT-2027-DEMO02',
        eventId: hackathon._id.toString(),
        eventTitle: hackathon.title,
        attendee: attendee.name,
        ticketType: 'Hacker Pass (Free)',
        quantity: 1,
        mode: 'demo',
      }),
    },
  ]);

  await SavedEvent.create([
    { userId: attendee._id, eventId: musicFest._id },
    { userId: attendee._id, eventId: workshop._id },
  ]);

  await Review.create([
    {
      userId: attendee._id,
      eventId: aiSummit._id,
      rating: 5,
      comment: 'Last year’s architecture sessions were top-tier. Excited for the 2027 lineup!',
    },
    {
      userId: techOrganizer._id,
      eventId: musicFest._id,
      rating: 5,
      comment: 'Incredible sound engineering and seamless QR check-in experience.',
    },
  ]);

  console.log(
    `[Seed] Demo data ready (${createdEvents.length} events, 4 demo accounts: admin, 2 organizers, 1 user).`
  );
  return { seeded: true, eventsCount: createdEvents.length };
}

module.exports = { seedDatabaseIfEmpty };
