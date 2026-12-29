import { useId } from "react";

export default function BrandLogo({ className = "", size = 44, title = "CompareBuy" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bgId = `cb-bg-${uid}`;
  const bagId = `cb-bag-${uid}`;
  const handleId = `cb-handle-${uid}`;
  const clipId = `cb-clip-${uid}`;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bgId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A52" />
          <stop offset="55%" stopColor="#132A40" />
          <stop offset="100%" stopColor="#0C3B3C" />
        </linearGradient>
        <linearGradient id={bagId} x1="15" y1="22" x2="49" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E8F4F0" />
        </linearGradient>
        <linearGradient id={handleId} x1="23" y1="9" x2="41" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F7D896" />
          <stop offset="100%" stopColor="#E8A94A" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect width="64" height="64" rx="16" />
        </clipPath>
      </defs>

      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx="54" cy="8" r="26" fill="#26A391" fillOpacity="0.2" />
        <circle cx="6" cy="60" r="22" fill="#E8C27A" fillOpacity="0.08" />
      </g>
      <rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.5" />

      <path
        d="M23 23.5v-5.5a9 9 0 0 1 18 0v5.5"
        fill="none"
        stroke={`url(#${handleId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M16.5 22h31a2 2 0 0 1 2 2.2l-2.2 26.8a4.5 4.5 0 0 1-4.5 4H21.2a4.5 4.5 0 0 1-4.5-4L14.5 24.2a2 2 0 0 1 2-2.2Z"
        fill={`url(#${bagId})`}
      />
      <circle cx="23" cy="27" r="1.6" fill="#1E3A52" fillOpacity="0.32" />
      <circle cx="41" cy="27" r="1.6" fill="#1E3A52" fillOpacity="0.32" />

      <rect x="21" y="32.5" width="22" height="5" rx="2.5" fill="#26435E" />
      <rect x="21" y="41.5" width="12" height="5" rx="2.5" fill="#1F8A7A" />
      <path
        d="M35.5 44l2.4 2.4 5-5.2"
        fill="none"
        stroke="#DE7A3A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
