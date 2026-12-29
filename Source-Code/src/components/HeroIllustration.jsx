export default function HeroIllustration({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of Indian online price comparison, shopping bag, parcel box, GST receipt, and consumer rights protection shield"
    >
      <defs>
        <linearGradient id="hi-bg" x1="40" y1="20" x2="520" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAF5F2" />
          <stop offset="55%" stopColor="#F2F6F8" />
          <stop offset="100%" stopColor="#FDF3EC" />
        </linearGradient>
        <linearGradient id="hi-navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E3A52" />
          <stop offset="100%" stopColor="#0F1F30" />
        </linearGradient>
        <linearGradient id="hi-teal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26A391" />
          <stop offset="100%" stopColor="#1F8A7A" />
        </linearGradient>
        <linearGradient id="hi-orange" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EE8F52" />
          <stop offset="100%" stopColor="#DE7A3A" />
        </linearGradient>
        <linearGradient id="hi-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6D38B" />
          <stop offset="100%" stopColor="#D99B3C" />
        </linearGradient>
        <linearGradient id="hi-parcel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E7B879" />
          <stop offset="100%" stopColor="#C98E4B" />
        </linearGradient>
        <filter id="hi-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#0F1F30" floodOpacity="0.12" />
        </filter>
        <filter id="hi-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0F1F30" floodOpacity="0.1" />
        </filter>
      </defs>

      <rect x="24" y="26" width="512" height="448" rx="44" fill="url(#hi-bg)" />
      <circle cx="470" cy="96" r="56" fill="#D9ECE8" fillOpacity="0.7" />
      <circle cx="88" cy="418" r="40" fill="#FBE5D6" fillOpacity="0.85" />
      <circle cx="484" cy="392" r="16" fill="#1F8A7A" fillOpacity="0.14" />
      <circle cx="64" cy="120" r="10" fill="#DE7A3A" fillOpacity="0.3" />
      <circle cx="52" cy="290" r="72" fill="#E7F4F2" fillOpacity="0.55" />

      <g transform="translate(36 154) rotate(-11)" filter="url(#hi-soft)">
        <path d="M0 0h96v142l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6V0Z" fill="#FFFFFF" />
        <text x="16" y="24" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="11" fill="#176D61">TAX INVOICE</text>
        <line x1="14" y1="33" x2="82" y2="33" stroke="#E2ECEF" strokeWidth="2" />
        <rect x="14" y="44" width="52" height="6" rx="3" fill="#E6EEF1" />
        <rect x="14" y="56" width="38" height="6" rx="3" fill="#EEF3F5" />
        <rect x="14" y="74" width="44" height="6" rx="3" fill="#E6EEF1" />
        <rect x="14" y="96" width="44" height="10" rx="4" fill="#FDF3EC" />
        <text x="18" y="104" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="8.5" fill="#C9652A">GST 18%</text>
        <text x="14" y="124" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="12" fill="#162A3D">₹ Total</text>
      </g>

      <g transform="translate(92 74) rotate(-3 190 170)" filter="url(#hi-shadow)">
        <rect x="0" y="0" width="376" height="336" rx="24" fill="#FFFFFF" />
        <rect x="0.5" y="0.5" width="375" height="335" rx="24" stroke="#E2ECEF" />

        <rect x="26" y="26" width="28" height="28" rx="8" fill="#132A40" />
        <path d="M35 34v-2a5 5 0 0 1 10 0v2" stroke="#F2C573" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M31 33h18l-1.2 15a2.5 2.5 0 0 1-2.5 2.3h-10.6a2.5 2.5 0 0 1-2.5-2.3L31 33Z" fill="#FFFFFF" />
        <rect x="35" y="38" width="10" height="2.6" rx="1.3" fill="#26435E" />
        <rect x="35" y="42.5" width="6" height="2.6" rx="1.3" fill="#1F8A7A" />
        <text x="64" y="44" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="15" fill="#162A3D">CompareBuy</text>
        <rect x="268" y="28" width="82" height="24" rx="12" fill="#E7F4F2" />
        <text x="285" y="44" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="10" fill="#176D61">3 STORES</text>

        <line x1="26" y1="70" x2="350" y2="70" stroke="#EEF3F5" />

        <rect x="26" y="88" width="324" height="58" rx="12" fill="#F6F9FA" />
        <text x="42" y="114" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="14" fill="#172636">Amazon.in</text>
        <text x="42" y="133" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#748391">Shipping ₹99 • 7-day return</text>
        <text x="244" y="122" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="18" fill="#5B6B7A">₹12,999</text>

        <rect x="26" y="156" width="324" height="64" rx="12" fill="#E7F4F2" stroke="#8FD0C5" strokeWidth="1.5" />
        <text x="42" y="183" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="14" fill="#162A3D">Flipkart</text>
        <text x="42" y="203" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#176D61">Free shipping • 30-day return</text>
        <rect x="202" y="176" width="54" height="24" rx="12" fill="#1F8A7A" />
        <text x="211" y="192" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="10" fill="#FFFFFF">BEST</text>
        <text x="244" y="196" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="20" fill="#176D61">₹11,499</text>

        <rect x="26" y="230" width="324" height="58" rx="12" fill="#F6F9FA" />
        <text x="42" y="256" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="14" fill="#172636">Croma</text>
        <text x="42" y="275" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#748391">Shipping ₹49 • 10-day return</text>
        <text x="244" y="264" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="18" fill="#5B6B7A">₹12,499</text>

        <text x="26" y="316" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#748391">Total cost compared side by side in ₹</text>
      </g>

      <g filter="url(#hi-soft)">
        <path d="M116 336h112l-12 104a12 12 0 0 1-12 10H140a12 12 0 0 1-12-10l-12-104Z" fill="url(#hi-teal)" />
        <path d="M150 336v-16a22 22 0 0 1 44 0v16" stroke="#176D61" strokeWidth="7" strokeLinecap="round" />
        <circle cx="154" cy="348" r="3" fill="#E7F4F2" />
        <circle cx="190" cy="348" r="3" fill="#E7F4F2" />
        <path d="M162 384h20M166 398h12" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g transform="translate(238 386)" filter="url(#hi-soft)">
        <path d="M0 18 54 4l54 14-54 16L0 18Z" fill="#F0CB96" />
        <path d="M0 18 54 34v54L0 72V18Z" fill="url(#hi-parcel)" />
        <path d="M54 34 108 18v54l-54 16V34Z" fill="#D69F5E" />
        <path d="M32 10 86 26v14L32 24V10Z" fill="#F9E6C4" fillOpacity="0.85" />
        <path d="M18 42v16m-5-5 5 5 5-5" stroke="#7C4E21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <g transform="translate(374 38)" filter="url(#hi-soft)">
        <circle cx="58" cy="58" r="58" fill="#FFFFFF" />
        <path d="M58 20 90 33v20c0 21-13.5 33-32 40-18.5-7-32-19-32-40V33l32-13Z" fill="url(#hi-navy)" />
        <path d="m45 59 9 9 18-19" stroke="#DE7A3A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="28" y="112" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="11" fill="#162A3D">YOUR RIGHTS</text>
      </g>

      <g transform="translate(392 336) rotate(12)" filter="url(#hi-soft)">
        <path d="M0 20A8 8 0 0 1 8 12h46l32 32-32 32H8a8 8 0 0 1-8-8V20Z" fill="url(#hi-orange)" />
        <circle cx="22" cy="34" r="5" fill="#FFF7F1" />
        <text x="24" y="63" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="15" fill="#FFFFFF">SAVE</text>
      </g>

      <g transform="translate(480 200)" filter="url(#hi-soft)">
        <circle cx="24" cy="24" r="24" fill="url(#hi-gold)" />
        <circle cx="24" cy="24" r="19" stroke="#FFF5DC" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
        <text x="16" y="33" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="24" fill="#FFFFFF">₹</text>
      </g>

      <g stroke="#DE7A3A" strokeWidth="3" strokeLinecap="round">
        <path d="M304 22v14M297 29h14" />
      </g>
      <g stroke="#1F8A7A" strokeWidth="3" strokeLinecap="round">
        <path d="M62 266v12M56 272h12" />
      </g>
      <g stroke="#D99B3C" strokeWidth="2.5" strokeLinecap="round">
        <path d="M504 164v10M499 169h10" />
      </g>
    </svg>
  );
}
