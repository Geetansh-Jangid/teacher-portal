const CHIP_PALETTES = {
  gold: { base: '#C9A96E', inner: '#0F1F19', rim: '#F3EFE6', stroke: '#E5DEC9' },
  burgundy: { base: '#6D2929', inner: '#3D1515', rim: '#C9A96E', stroke: '#D1AD62' },
  ivory: { base: '#E5DEC9', inner: '#183B2D', rim: '#6D2929', stroke: '#C9A96E' },
  emerald: { base: '#183B2D', inner: '#0C1F18', rim: '#C9A96E', stroke: '#D1AD62' },
};

function PokerChipMark({
  variant = 'gold',
  value = '',
  className = 'h-12 w-12',
  style,
}) {
  const c = CHIP_PALETTES[variant] || CHIP_PALETTES.gold;
  const ticks = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Outer disc */}
      <circle cx="32" cy="32" r="30" fill={c.base} />
      {/* 8 classic casino edge stripes */}
      <g>
        {ticks.map((deg) => (
          <rect
            key={deg}
            x="29"
            y="2.5"
            width="6"
            height="6.5"
            rx="1"
            fill={c.rim}
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
      </g>
      {/* Outer hairline groove */}
      <circle cx="32" cy="32" r="22" stroke={c.stroke} strokeWidth="0.9" strokeOpacity="0.65" />
      {/* Inner recessed medallion */}
      <circle cx="32" cy="32" r="18.5" fill={c.inner} />
      <circle
        cx="32"
        cy="32"
        r="15.5"
        stroke={c.stroke}
        strokeWidth="0.7"
        strokeOpacity="0.45"
        strokeDasharray="2.5 2.5"
      />
      {value ? (
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill={c.stroke}
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}
        >
          {value}
        </text>
      ) : (
        <polygon points="32,25 38,32 32,39 26,32" fill={c.stroke} fillOpacity="0.55" />
      )}
    </svg>
  );
}

export default PokerChipMark;
