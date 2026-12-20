/** App mark: rising net-worth line in a soft blue tile. */
export const NetWorthLogo = ({ size = 64 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Net Worth Tracker">
    <defs>
      <linearGradient id="nwt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4fa8f5" />
        <stop offset="100%" stopColor="#2f8fe8" />
      </linearGradient>
      <linearGradient id="nwtFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#nwt)" />
    <path d="M12 46 C22 44 26 40 32 34 C38 28 42 26 52 20 L52 46 Z" fill="url(#nwtFill)" />
    <path
      d="M12 45 C22 43 27 38 33 32 C39 26 44 23 52 19"
      fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
    <circle cx="52" cy="19" r="4.5" fill="#ffffff" />
    <circle cx="12" cy="45" r="3" fill="#ffffff" />
  </svg>
);
