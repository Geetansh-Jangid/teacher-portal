const MARK_COLORS = {
  gold: { fill: '#c9a46f', stroke: '#e6d6b8', accent: '#28130f' },
  burgundy: { fill: '#7D2F2F', stroke: '#D1AD62', accent: '#f3e8d3' },
  sage: { fill: '#c0a98b', stroke: '#c9a46f', accent: '#28130f' },
  ivory: { fill: '#e6d6b8', stroke: '#c9a46f', accent: '#59221b' },
};

function CasinoMark({ variant = 'spade', tone = 'gold', className = 'h-20 w-20' }) {
  const c = MARK_COLORS[tone] || MARK_COLORS.gold;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {variant === 'spade' && (
        <g>
          <path
            d="M32 8 C32 8 11 25 11 38 C11 45 16.5 49 22.5 49 C26.2 49 29.2 47 30.8 44.2 L26 56 H38 L33.2 44.2 C34.8 47 37.8 49 41.5 49 C47.5 49 53 45 53 38 C53 25 32 8 32 8 Z"
            fill={c.fill}
            stroke={c.stroke}
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <path
            d="M32 16 C32 16 19 28 19 37 C19 41 21.8 43.2 25 43.2"
            stroke={c.accent}
            strokeWidth="0.9"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === 'heart' && (
        <g>
          <path
            d="M32 54 C32 54 10 39 10 23.5 C10 15.5 16.2 10 23.2 10 C27.4 10 30.6 12.2 32 15.4 C33.4 12.2 36.6 10 40.8 10 C47.8 10 54 15.5 54 23.5 C54 39 32 54 32 54 Z"
            fill={c.fill}
            stroke={c.stroke}
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <path
            d="M32 45 C32 45 17 34 17 24 C17 19.6 20.1 16.8 23.6 16.8"
            stroke={c.accent}
            strokeWidth="0.9"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === 'diamond' && (
        <g>
          <polygon
            points="32,6 54,32 32,58 10,32"
            fill={c.fill}
            stroke={c.stroke}
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <polygon
            points="32,16 45,32 32,48 19,32"
            fill="none"
            stroke={c.accent}
            strokeWidth="1"
            strokeOpacity="0.5"
          />
        </g>
      )}

      {variant === 'club' && (
        <g>
          <circle cx="32" cy="20" r="10.5" fill={c.fill} stroke={c.stroke} strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="20.5" cy="34.5" r="10.5" fill={c.fill} stroke={c.stroke} strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="43.5" cy="34.5" r="10.5" fill={c.fill} stroke={c.stroke} strokeWidth="0.9" strokeOpacity="0.55" />
          <path d="M28.5 36 L25 56 H39 L35.5 36 Z" fill={c.fill} />
          <circle cx="32" cy="30" r="3.5" fill={c.accent} fillOpacity="0.45" />
        </g>
      )}

      {variant === 'card' && (
        <g transform="rotate(-10 32 32)">
          <rect
            x="16"
            y="8"
            width="32"
            height="48"
            fill={c.fill}
            stroke={c.stroke}
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />
          <rect
            x="20"
            y="12"
            width="24"
            height="40"
            fill="none"
            stroke={c.accent}
            strokeWidth="0.9"
            strokeOpacity="0.5"
          />
          <path
            d="M32 23 C32 23 25 30 25 34.5 C25 37.2 27 39 29.3 39 C30.6 39 31.5 38.4 32 37.5 C32.5 38.4 33.4 39 34.7 39 C37 39 39 37.2 39 34.5 C39 30 32 23 32 23 Z"
            fill={c.accent}
            fillOpacity="0.65"
          />
        </g>
      )}
    </svg>
  );
}

export default CasinoMark;
