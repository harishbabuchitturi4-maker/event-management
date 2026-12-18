/**
 * Dedicated Admin Crest Logo (shield + crown/star) used in the Admin Console,
 * Navbar Admin badge, and Admin Profile card.
 */
export default function AdminLogo({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-7 h-7',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-0.5 shadow-md shrink-0 ${sizes[size] || sizes.md} ${className}`}
      aria-label="Eventify Admin Emblem"
    >
      <span className="w-full h-full rounded-[14px] bg-white flex items-center justify-center">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[72%] h-[72%]"
        >
          <defs>
            <linearGradient id="adminShieldGrad" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0d9488" />
              <stop offset="55%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <path
            d="M16 3L26 7.2V15.4C26 21.6 21.7 26.8 16 29C10.3 26.8 6 21.6 6 15.4V7.2L16 3Z"
            fill="url(#adminShieldGrad)"
          />
          <path
            d="M16 8.5L18.1 12.8L22.8 13.5L19.4 16.8L20.2 21.5L16 19.3L11.8 21.5L12.6 16.8L9.2 13.5L13.9 12.8L16 8.5Z"
            fill="#FEF3C7"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}
