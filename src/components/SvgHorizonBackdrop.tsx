export function SvgHorizonBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="skyHorizon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F2942" />
            <stop offset="55%" stopColor="#16395B" />
            <stop offset="100%" stopColor="#0B1E32" />
          </linearGradient>
          <radialGradient id="morningSun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4A261" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#F4A261" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F4A261" stopOpacity="0" />
          </radialGradient>
          <pattern id="blueprintGridSvg" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#F3F8FB"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="1440" height="900" fill="url(#skyHorizon)" />
        <rect width="1440" height="900" fill="url(#blueprintGridSvg)" />

        {/* Rising Sun on Left Side (太陽在另一側 · 龜山朝日暖橘) */}
        <circle cx="230" cy="175" r="152" fill="url(#morningSun)" />
        <circle cx="230" cy="175" r="46" fill="#F4A261" opacity="0.95" />

        {/* Three Drifting Clouds in Sky (天空三朵雲朵) */}
        <g className="anim-cloud-slow" opacity="0.48" fill="#FFFFFF">
          <path d="M445 148 Q475 110 522 122 Q556 92 605 118 Q646 118 660 148 Z" />
          <path d="M1115 130 Q1142 98 1184 110 Q1216 86 1258 108 Q1292 110 1304 134 Z" />
        </g>
        <g className="anim-cloud-fast" opacity="0.4" fill="#FFFFFF">
          <path d="M770 198 Q802 164 846 176 Q880 150 924 174 Q960 176 972 200 Z" />
        </g>

        {/* Flocks of Soaring Birds (天空群鳥) */}
        <g stroke="#E2E8F0" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.88">
          <path d="M675 95 Q683 84 691 93 Q699 84 707 95" />
          <path d="M713 112 Q720 103 727 110 Q734 103 741 112" />
          <path d="M647 118 Q654 109 661 116 Q668 109 675 118" />
          <path d="M737 86 Q743 78 749 84 Q755 78 761 86" />
          <path d="M985 88 Q993 78 1001 86 Q1009 78 1017 88" />
          <path d="M1022 104 Q1028 96 1034 102 Q1040 96 1046 104" />
          <path d="M956 108 Q962 100 968 106 Q974 100 980 108" />
          <path d="M1044 76 Q1050 69 1056 75 Q1062 69 1068 76" />
        </g>

        {/* Layered Lanyang & Guishan Mountains on one side (一邊山巒 · 火山岩灰 & 海沫綠) */}
        <path
          d="M0 430 Q140 270 310 350 Q460 210 640 360 Q780 285 950 420 L950 560 L0 560 Z"
          fill="#4A5568"
          opacity="0.45"
        />
        <path
          d="M0 460 Q120 330 270 395 Q420 295 570 430 Q680 390 810 470 L810 560 L0 560 Z"
          fill="#2A9D8F"
          opacity="0.28"
        />

        {/* Horizon Sea Band (海沫綠) */}
        <rect x="0" y="455" width="1440" height="445" fill="#2A9D8F" opacity="0.16" />

        {/* Sailing Fishing Boat (航行漁船) */}
        <g className="anim-sail" transform="translate(210, 422)">
          <path d="M0 24 L86 24 L72 40 L12 40 Z" fill="#1E4B75" stroke="#93C5FD" strokeWidth="1" />
          <rect x="34" y="6" width="24" height="18" rx="3" fill="#FFFFFF" />
          <line x1="22" y1="24" x2="22" y2="-8" stroke="#E2E8F0" strokeWidth="2.5" />
          <polygon points="22,-6 52,14 22,16" fill="#F4A261" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M-12 43 Q35 48 96 42" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.7" />
        </g>

        {/* Jumping Dolphins on Horizon (躍動海豚) */}
        <g className="anim-dolphin" transform="translate(1165, 425)">
          <path
            d="M0 22 C8 2 28 -4 44 10 C32 10 24 14 20 24 C17 18 10 18 0 22 Z"
            fill="#81E6D9"
            opacity="0.9"
          />
          <path d="M22 4 L27 -3 L30 5 Z" fill="#81E6D9" opacity="0.9" />
        </g>
        <g
          className="anim-dolphin"
          style={{ animationDelay: '1.6s' }}
          transform="translate(1230, 434) scale(0.75)"
        >
          <path
            d="M0 22 C8 2 28 -4 44 10 C32 10 24 14 20 24 C17 18 10 18 0 22 Z"
            fill="#F4A261"
            opacity="0.9"
          />
        </g>
      </svg>
    </div>
  );
}
