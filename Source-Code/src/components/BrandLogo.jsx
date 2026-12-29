export default function BrandLogo({ className = "", size = 44, title = "CompareBuy" }) {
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
      <defs>
        <linearGradient id="cb-tag" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1f8a7a" />
          <stop offset="100%" stopColor="#162a3d" />
        </linearGradient>
      </defs>
      <path
        d="M10 14.5A4.5 4.5 0 0 1 14.5 10h16.2c1.2 0 2.35.48 3.2 1.33l18.1 18.1a4.5 4.5 0 0 1 0 6.36L37.79 50a4.5 4.5 0 0 1-6.36 0l-18.1-18.1A4.53 4.53 0 0 1 12 28.7V14.5Z"
        fill="url(#cb-tag)"
      />
      <path d="M30.2 10.8 52 32.6" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.2" />
      <circle cx="20.2" cy="20.2" r="3.1" fill="#f6f8f9" />
      <circle cx="20.2" cy="20.2" r="1.3" fill="#de7a3a" />
      <path
        d="M24 33.5h11.5m0 0-3.2-3.2m3.2 3.2-3.2 3.2M39.5 26.5H28m0 0 3.2-3.2M28 26.5l3.2 3.2"
        stroke="#f6fbfa"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M43.2 39.2l2 2 4.2-4.6" stroke="#de7a3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
