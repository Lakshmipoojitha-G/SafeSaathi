/** Risky messages drift towards a phone and a shield stops them. Decorative. */
export function ScanIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 230" aria-hidden className={className}>
      <ellipse cx="160" cy="214" rx="112" ry="9" fill="#06302f" opacity=".45" />

      <g>
        <rect x="108" y="10" width="104" height="202" rx="18" fill="#0b2b2b" />
        <rect x="115" y="17" width="90" height="188" rx="12" fill="#f7faf8" />
        <rect x="145" y="22" width="30" height="6" rx="3" fill="#0b2b2b" />
        <rect x="123" y="40" width="58" height="26" rx="8" fill="#dce9e4" />
        <rect x="130" y="48" width="42" height="4" rx="2" fill="#8fb0a6" />
        <rect x="130" y="56" width="28" height="4" rx="2" fill="#8fb0a6" />
        <rect x="139" y="74" width="58" height="20" rx="8" fill="#ffd98a" />
        <rect x="146" y="82" width="40" height="4" rx="2" fill="#b7791f" />
        <rect x="123" y="172" width="74" height="20" rx="10" fill="#e6efeb" />
      </g>

      <g className="chip-in" style={{ animationDelay: ".2s" }}>
        <path d="M22 42h58a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10H40l-12 11V80h-6a10 10 0 0 1-10-10V52a10 10 0 0 1 10-10Z" fill="#fff" />
        <text x="51" y="68" textAnchor="middle" fontSize="19" fontWeight="700" fill="#b42318">OTP?</text>
      </g>
      <g className="chip-in from-right" style={{ animationDelay: ".45s" }}>
        <path d="M242 28h54a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10h-6v11L278 66h-36a10 10 0 0 1-10-10V38a10 10 0 0 1 10-10Z" fill="#fff" />
        <text x="269" y="54" textAnchor="middle" fontSize="19" fontWeight="700" fill="#b42318">KYC</text>
      </g>
      <g className="chip-in from-right" style={{ animationDelay: ".7s" }}>
        <circle cx="262" cy="140" r="24" fill="#f6b73c" />
        <circle cx="262" cy="140" r="18" fill="none" stroke="#a8650b" strokeWidth="2" />
        <text x="262" y="148" textAnchor="middle" fontSize="22" fontWeight="700" fill="#7a4705">₹</text>
      </g>

      <g className="shield-pop">
        <path d="M160 88c15 11 30 15 44 15v31c0 28-20 46-44 55-24-9-44-27-44-55v-31c14 0 29-4 44-15Z" fill="#f6b73c" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
        <path className="tick-draw" pathLength="1" d="m140 139 14 15 28-31" fill="none" stroke="#0b3b3a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
