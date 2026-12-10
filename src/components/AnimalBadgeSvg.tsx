import { ANIMALS } from '../data/guishanData';
import type { AnimalId } from '../types/project';

interface AnimalBadgeSvgProps {
  animalId: AnimalId;
  groupName?: string;
}

export function AnimalBadgeSvg({ animalId, groupName }: AnimalBadgeSvgProps) {
  const animal = ANIMALS[animalId];

  const renderIllustration = () => {
    switch (animalId) {
      case 'green_turtle':
        return (
          <g transform="translate(80,75)">
            <ellipse cx="0" cy="0" rx="34" ry="24" fill="#2A9D8F" />
            <ellipse cx="0" cy="0" rx="25" ry="16" fill="#4DB6AC" stroke="#F3F8FB" strokeWidth="2" />
            <circle cx="38" cy="-4" r="10" fill="#2A9D8F" />
            <circle cx="42" cy="-6" r="2.2" fill="#0F2942" />
            <path d="M12 -22 Q28 -38 34 -18" fill="#2A9D8F" />
            <path d="M12 22 Q28 38 34 18" fill="#2A9D8F" />
            <path d="M-24 -16 Q-38 -26 -30 -8" fill="#2A9D8F" />
            <path d="M-24 16 Q-38 26 -30 8" fill="#2A9D8F" />
          </g>
        );
      case 'spinner_dolphin':
        return (
          <g transform="translate(80,78)">
            <path
              d="M-42 12 C-20 -26 24 -28 46 6 C28 10 12 12 -8 24 C-18 14 -30 14 -42 12 Z"
              fill="#0F2942"
            />
            <path d="M-4 -18 L6 -34 L12 -15 Z" fill="#0F2942" />
            <path d="M-12 6 C4 -4 20 -2 34 4 C18 8 4 10 -12 6 Z" fill="#2A9D8F" />
            <circle cx="28" cy="1" r="2.2" fill="#F3F8FB" />
          </g>
        );
      case 'black_kite':
        return (
          <g transform="translate(80,75)">
            <path
              d="M-48 -14 Q-18 -34 0 -10 Q18 -34 48 -14 Q28 4 8 6 L14 28 L0 20 L-14 28 L-8 6 Q-28 4 -48 -14 Z"
              fill="#4A5568"
            />
            <circle cx="0" cy="-12" r="8" fill="#0F2942" />
            <polygon points="0,-6 6,-10 0,-14" fill="#F4A261" />
          </g>
        );
      case 'xenograpsus_crab':
        return (
          <g transform="translate(80,78)">
            <ellipse cx="0" cy="4" rx="26" ry="18" fill="#F4A261" />
            <ellipse cx="0" cy="2" rx="18" ry="11" fill="#E76F51" />
            <path d="M-26 -4 Q-44 -20 -34 -28 Q-24 -20 -20 -8" fill="#F4A261" />
            <path d="M26 -4 Q44 -20 34 -28 Q24 -20 20 -8" fill="#F4A261" />
            <path d="M-24 10 L-42 18 M-22 16 L-38 26 M24 10 L42 18 M22 16 L38 26" stroke="#4A5568" strokeWidth="4" strokeLinecap="round" />
            <circle cx="-8" cy="-8" r="2.5" fill="#0F2942" />
            <circle cx="8" cy="-8" r="2.5" fill="#0F2942" />
          </g>
        );
      case 'kishinouye_skink':
        return (
          <g transform="translate(80,78)">
            <path
              d="M-38 14 Q-16 -18 14 -6 Q32 2 44 -4"
              fill="none"
              stroke="#2A9D8F"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M-34 14 Q-14 -16 14 -5"
              fill="none"
              stroke="#F4A261"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="38" cy="-4" r="7" fill="#0F2942" />
            <circle cx="40" cy="-6" r="2" fill="#F3F8FB" />
          </g>
        );
      case 'purple_crow':
        return (
          <g transform="translate(80,75)">
            <path d="M0 -8 C-24 -36 -48 -18 -40 4 C-32 16 -12 12 0 4 Z" fill="#0F2942" />
            <path d="M0 -8 C24 -36 48 -18 40 4 C32 16 12 12 0 4 Z" fill="#0F2942" />
            <path d="M0 4 C-20 8 -30 24 -18 30 C-8 34 -2 22 0 12 Z" fill="#2A9D8F" />
            <path d="M0 4 C20 8 30 24 18 30 C8 34 2 22 0 12 Z" fill="#2A9D8F" />
            <circle cx="-22" cy="-10" r="3" fill="#F4A261" />
            <circle cx="22" cy="-10" r="3" fill="#F4A261" />
            <rect x="-2" y="-16" width="4" height="34" rx="2" fill="#4A5568" />
          </g>
        );
      case 'reef_octopus':
        return (
          <g transform="translate(80,75)">
            <circle cx="0" cy="-10" r="20" fill="#4A5568" />
            <circle cx="-7" cy="-8" r="3" fill="#FFFFFF" />
            <circle cx="7" cy="-8" r="3" fill="#FFFFFF" />
            <circle cx="-7" cy="-8" r="1.5" fill="#0F2942" />
            <circle cx="7" cy="-8" r="1.5" fill="#0F2942" />
            <path d="M-16 6 Q-28 24 -36 18 M-8 8 Q-14 28 -20 26 M0 10 Q0 30 4 28 M10 8 Q18 28 24 24 M18 6 Q32 22 38 14" stroke="#F4A261" strokeWidth="6" strokeLinecap="round" fill="none" />
          </g>
        );
      default:
        return (
          <g transform="translate(80,75)">
            <circle cx="0" cy="0" r="28" fill="#0F2942" />
            <circle cx="0" cy="0" r="22" fill="#F3F8FB" />
            <polygon points="0,-18 6,0 0,18 -6,0" fill="#2A9D8F" />
            <polygon points="0,-18 6,0 0,0 -6,0" fill="#F4A261" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 360 154"
      className="w-full max-w-md rounded-xl border border-[#0F2942]/20 bg-white shadow-sm"
      role="img"
      aria-label={`數位登島動物識別證：${animal.name} ${animal.title}`}
    >
      <defs>
        <linearGradient id="idCardBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3F8FB" />
          <stop offset="100%" stopColor="#2A9D8F" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="360" height="154" rx="12" fill="url(#idCardBg)" />
      <rect x="14" y="14" width="132" height="126" rx="10" fill="#FFFFFF" stroke="#0F2942" strokeOpacity="0.12" />
      <circle cx="80" cy="77" r="46" fill="#F3F8FB" stroke="#2A9D8F" strokeOpacity="0.28" strokeDasharray="4 4" />
      {renderIllustration()}

      <text x="162" y="34" fontSize="11" fontWeight="700" fill="#2A9D8F">
        龜山島生態登島識別證{groupName ? ` · ${groupName}` : ''}
      </text>
      <text x="162" y="64" fontSize="22" fontWeight="700" fill="#0F2942">
        {animal.emoji} {animal.name}
      </text>
      <text x="162" y="86" fontSize="13.5" fontWeight="700" fill="#4A5568">
        任務身分：{animal.title}
      </text>
      <foreignObject x="162" y="94" width="184" height="50">
        <div
          style={{
            fontSize: '11.5px',
            lineHeight: '1.45',
            color: '#4A5568',
            fontFamily: 'Noto Sans TC, sans-serif',
          }}
        >
          {animal.roleDesc}
        </div>
      </foreignObject>
    </svg>
  );
}
