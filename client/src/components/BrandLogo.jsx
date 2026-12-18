/**
 * Custom Eventify brand emblem used in the Navbar, Footer, and Auth screens.
 */
export default function BrandLogo({ size = 'md', showText = true }) {
  const boxClass = size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const svgSize = size === 'lg' ? 28 : 22;

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${boxClass} btn-primary flex items-center justify-center shadow-glow shrink-0`}
        aria-hidden="true"
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V9a2 2 0 1 0 0 4v3.5A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5V13a2 2 0 1 0 0-4V7.5Z"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 12h5M12 9.5v5"
            stroke="#CCFBF1"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
          EVENT<span className="text-brand-gradient">IFY</span>
        </span>
      )}
    </span>
  );
}
