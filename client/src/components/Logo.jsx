export default function Logo({ size = 'md', showSubtitle = false, centered = false }) {
  const iconSize = size === 'lg' ? 54 : 38;
  const textSize = size === 'lg' ? 'text-3xl font-extrabold' : 'text-xl font-bold';

  return (
    <div className={`inline-flex items-center gap-3 ${centered ? 'flex-col text-center gap-2' : ''}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="logo-icon shrink-0 drop-shadow-md"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dropGrad" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="55%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="shineGrad" x1="18" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          fill="rgba(255,255,255,0.72)"
          stroke="rgba(255,255,255,0.95)"
          strokeWidth="2"
        />
        <path
          d="M32 11C32 11 16 28.2 16 39.2C16 48.0366 23.1634 55.2 32 55.2C40.8366 55.2 48 48.0366 48 39.2C48 28.2 32 11 32 11Z"
          fill="url(#dropGrad)"
        />
        <path
          d="M27.8 20.6C24.2 25.5 19.8 32.1 19.8 38.4C19.8 41.8 21.1 44.8 23.2 46.8C22 44.6 21.8 41.6 22.5 38.6C23.5 34 25.8 28.1 28.8 22.6C29.4 21.5 28.5 19.7 27.8 20.6Z"
          fill="url(#shineGrad)"
        />
        <path
          d="M20.5 39.5H26L28.6 33.2L32.2 45.2L35.4 36.2L37.5 39.5H43.5"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="pulse-line"
          d="M20.5 39.5H26L28.6 33.2L32.2 45.2L35.4 36.2L37.5 39.5H43.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className={`flex flex-col ${centered ? 'items-center gap-1' : ''}`}>
        <span className={`font-heading leading-none tracking-tight ${textSize} bg-gradient-to-r from-teal-900 via-teal-700 to-cyan-700 bg-clip-text text-transparent`}>
          Sweety
        </span>
        {showSubtitle && (
          <span className="text-sm text-slate-600 font-medium">
            Blood Glucose Tracker
          </span>
        )}
      </div>
    </div>
  );
}
