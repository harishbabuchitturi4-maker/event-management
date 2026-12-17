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

export const CATEGORY_DETAILS = {
  Technology: {
    color: 'from-violet-600 to-blue-600',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    lightBadge: 'bg-violet-50 text-violet-700 border-violet-200',
    tagline: 'AI, Cloud, & Engineering',
  },
  Workshops: {
    color: 'from-sky-500 to-indigo-600',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    lightBadge: 'bg-sky-50 text-sky-700 border-sky-200',
    tagline: 'Hands-on Skill Labs',
  },
  Hackathons: {
    color: 'from-indigo-600 to-purple-600',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    lightBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    tagline: '48H Build Sprints',
  },
  Music: {
    color: 'from-fuchsia-600 to-violet-600',
    badge: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
    lightBadge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    tagline: 'Live Sets & Festivals',
  },
  Cultural: {
    color: 'from-amber-500 to-rose-600',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    lightBadge: 'bg-amber-50 text-amber-700 border-amber-200',
    tagline: 'Arts, Heritage & Craft',
  },
  Sports: {
    color: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    lightBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tagline: 'Marathons & Tournaments',
  },
  Education: {
    color: 'from-blue-600 to-cyan-600',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    lightBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    tagline: 'Forums & Accelerators',
  },
  Business: {
    color: 'from-slate-700 to-blue-700',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    lightBadge: 'bg-slate-100 text-slate-800 border-slate-300',
    tagline: 'Founders & Venture',
  },
  Entertainment: {
    color: 'from-purple-600 to-pink-600',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    lightBadge: 'bg-purple-50 text-purple-700 border-purple-200',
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
