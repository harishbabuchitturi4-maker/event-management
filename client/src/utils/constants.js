export const EVENT_CATEGORIES = [
  'Technology',
  'Workshops',
  'Hackathons',
  'Music',
  'Cultural',
  'Sports',
  'Education',
  'Business',
  'Entertainment',
];

// Category styling map and shared formatting helpers used across EventCard, HomePage, and ExploreEventsPage.
export const CATEGORY_DETAILS = {
  Technology: {
    color: 'from-cyan-500 to-teal-600',
    accentBar: 'from-cyan-500 to-teal-500',
    badge: 'bg-cyan-500/15 text-cyan-700 border-cyan-500/30',
    lightBadge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    tagline: 'AI, Cloud, & Engineering',
  },
  Workshops: {
    color: 'from-sky-500 to-blue-600',
    accentBar: 'from-sky-500 to-blue-500',
    badge: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
    lightBadge: 'bg-sky-50 text-sky-700 border-sky-200',
    tagline: 'Hands-on Skill Labs',
  },
  Hackathons: {
    color: 'from-emerald-500 to-teal-600',
    accentBar: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    lightBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tagline: '48H Build Sprints',
  },
  Music: {
    color: 'from-rose-500 to-amber-500',
    accentBar: 'from-rose-500 to-amber-500',
    badge: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
    lightBadge: 'bg-rose-50 text-rose-700 border-rose-200',
    tagline: 'Live Sets & Festivals',
  },
  Cultural: {
    color: 'from-amber-500 to-orange-500',
    accentBar: 'from-amber-500 to-orange-500',
    badge: 'bg-amber-500/15 text-amber-800 border-amber-500/30',
    lightBadge: 'bg-amber-50 text-amber-800 border-amber-200',
    tagline: 'Arts, Heritage & Craft',
  },
  Sports: {
    color: 'from-lime-500 to-emerald-600',
    accentBar: 'from-lime-500 to-emerald-500',
    badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    lightBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tagline: 'Marathons & Tournaments',
  },
  Education: {
    color: 'from-blue-500 to-indigo-600',
    accentBar: 'from-blue-500 to-indigo-500',
    badge: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    lightBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    tagline: 'Forums & Accelerators',
  },
  Business: {
    color: 'from-teal-600 to-sky-700',
    accentBar: 'from-teal-500 to-sky-600',
    badge: 'bg-teal-500/15 text-teal-800 border-teal-500/30',
    lightBadge: 'bg-teal-50 text-teal-800 border-teal-200',
    tagline: 'Founders & Venture',
  },
  Entertainment: {
    color: 'from-pink-500 to-rose-600',
    accentBar: 'from-pink-500 to-amber-500',
    badge: 'bg-pink-500/15 text-pink-700 border-pink-500/30',
    lightBadge: 'bg-pink-50 text-pink-700 border-pink-200',
    tagline: 'Comedy & Live Galas',
  },
};

export const DEFAULT_COVER_IMAGES = [
  { label: 'Tech Summit', url: '/images/events/tech-summit.svg' },
  { label: 'Hackathon', url: '/images/events/hackathon.svg' },
  { label: 'Workshop', url: '/images/events/workshop.svg' },
  { label: 'Music Festival', url: '/images/events/music-fest.svg' },
  { label: 'Business Conclave', url: '/images/events/business.svg' },
  { label: 'Cultural Showcase', url: '/images/events/cultural.svg' },
];

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  if (num === 0) return 'Free';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateInput) {
  if (!dateInput) return 'TBD';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function toDateInputValue(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}
