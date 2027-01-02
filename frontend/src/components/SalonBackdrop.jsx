import PokerChipMark from './PokerChipMark';

function ChipStack({ x, y, count = 4, color = '#c9a46f', stripe = '#f3e8d3' }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {Array.from({ length: count }).map((_, idx) => {
        const dy = (count - 1 - idx) * 6.5;
        return (
          <g key={idx} transform={`translate(0, ${dy})`}>
            {/* Chip thickness edge */}
            <path
              d="M0 0 v6.5 a24 8 0 0 0 48 0 v-6.5 Z"
              fill={color}
              fillOpacity={idx === count - 1 ? 0.85 : 0.65}
            />
            {/* Edge stripe notches */}
            <rect x="6" y="1" width="4" height="5" fill={stripe} fillOpacity="0.5" />
            <rect x="22" y="3" width="4" height="4.8" fill={stripe} fillOpacity="0.5" />
            <rect x="38" y="1" width="4" height="5" fill={stripe} fillOpacity="0.5" />
            {/* Top face */}
            <ellipse
              cx="24"
              cy="0"
              rx="24"
              ry="8"
              fill={color}
              fillOpacity={0.95}
              stroke="#1a0c09"
              strokeWidth="0.6"
              strokeOpacity="0.55"
            />
            {idx === 0 && (
              <ellipse
                cx="24"
                cy="0"
                rx="15"
                ry="4.8"
                fill="none"
                stroke={stripe}
                strokeWidth="0.7"
                strokeOpacity="0.55"
                strokeDasharray="3 3"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function SalonBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      {/* Subtle overhead pendant table lamp pool */}
      <div
        className="absolute inset-x-0 bottom-0 h-[72%]"
        style={{
          background:
            'radial-gradient(ellipse 52% 46% at 50% 62%, rgba(201, 169, 110, 0.09) 0%, rgba(89, 34, 27, 0.16) 42%, transparent 72%)',
        }}
      />

      {/* Ambient corner top-right & mid-left poker chips for glass refraction */}
      <PokerChipMark
        variant="gold"
        className="absolute top-[74px] -right-7 h-36 w-36 rotate-[-18deg] opacity-[0.16] sm:h-44 sm:w-44"
      />
      <PokerChipMark
        variant="burgundy"
        className="absolute top-[198px] right-[58px] h-20 w-20 rotate-[24deg] opacity-[0.19] sm:h-24 sm:w-24"
      />
      <PokerChipMark
        variant="ivory"
        className="absolute top-[330px] -left-9 h-28 w-28 rotate-[15deg] opacity-[0.10] sm:h-36 sm:w-36"
      />

      {/* Subtle panoramic scene: people seated around a poker table */}
      <svg
        viewBox="0 0 1440 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[56vh] max-h-[540px] w-full opacity-[0.65]"
      >
        {/* Overhead light cone */}
        <polygon
          points="660,0 780,0 1120,420 320,420"
          fill="url(#lampCone)"
        />
        <defs>
          <linearGradient id="lampCone" x1="720" y1="0" x2="720" y2="420" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c9a46f" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#c9a46f" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* --- Seated Player Silhouettes (subtle obsidian rim-lit figures) --- */}
        {/* Player 1: Far Left (fedora profile leaning toward cards) */}
        <g opacity="0.5">
          <path
            d="M170 430 C166 368 186 308 232 288 C258 278 292 286 318 308 L368 352 C376 360 374 374 362 378 L314 372 L292 430 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
          {/* Head + subtle brimmed hat */}
          <path
            d="M236 274 C230 250 242 224 266 220 C292 216 306 236 304 260 C302 276 292 286 276 290 C258 294 242 286 236 274 Z"
            fill="#120806"
          />
          <path
            d="M222 232 L318 228 L300 218 L294 198 C286 192 260 192 250 202 L244 220 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.14"
            strokeWidth="0.9"
          />
          {/* Subtle cards in hand */}
          <rect
            x="352"
            y="344"
            width="14"
            height="20"
            rx="1.5"
            fill="#f3e8d3"
            fillOpacity="0.16"
            transform="rotate(-14 352 344)"
          />
          <rect
            x="362"
            y="342"
            width="14"
            height="20"
            rx="1.5"
            fill="#f3e8d3"
            fillOpacity="0.13"
            transform="rotate(8 362 342)"
          />
        </g>

        {/* Player 2: Center-Left (across table, leaning slightly in) */}
        <g opacity="0.46">
          <path
            d="M448 336 C444 282 468 242 522 230 C574 220 606 254 612 312 L614 342 L448 342 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.15"
            strokeWidth="1"
          />
          <ellipse cx="528" cy="186" rx="28" ry="34" fill="#120806" stroke="#c9a46f" strokeOpacity="0.14" strokeWidth="0.9" />
          <path d="M518 220 H538 V238 H518 Z" fill="#120806" />
        </g>

        {/* Player 3: Center (subtle dealer posture) */}
        <g opacity="0.42">
          <path
            d="M652 332 C652 276 676 238 720 232 C764 238 788 276 788 332 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.14"
            strokeWidth="0.9"
          />
          <ellipse cx="720" cy="190" rx="25" ry="31" fill="#120806" stroke="#c9a46f" strokeOpacity="0.13" strokeWidth="0.9" />
          <path d="M710 220 H730 V236 H710 Z" fill="#120806" />
        </g>

        {/* Player 4: Center-Right (across table) */}
        <g opacity="0.46">
          <path
            d="M830 342 C834 284 864 238 920 230 C976 236 1002 278 998 338 L998 344 L830 344 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.15"
            strokeWidth="1"
          />
          <ellipse cx="916" cy="186" rx="28" ry="34" fill="#120806" stroke="#c9a46f" strokeOpacity="0.14" strokeWidth="0.9" />
          <path d="M906 220 H926 V238 H906 Z" fill="#120806" />
        </g>

        {/* Player 5: Far Right (3/4 profile examining hand) */}
        <g opacity="0.5">
          <path
            d="M1270 430 C1274 368 1254 308 1208 288 C1182 278 1148 286 1122 308 L1072 352 C1064 360 1066 374 1078 378 L1126 372 L1148 430 Z"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
          <ellipse
            cx="1172"
            cy="254"
            rx="30"
            ry="35"
            fill="#120806"
            stroke="#c9a46f"
            strokeOpacity="0.14"
            strokeWidth="0.9"
          />
          <rect
            x="1062"
            y="344"
            width="14"
            height="20"
            rx="1.5"
            fill="#f3e8d3"
            fillOpacity="0.15"
            transform="rotate(14 1062 344)"
          />
          <rect
            x="1072"
            y="342"
            width="14"
            height="20"
            rx="1.5"
            fill="#f3e8d3"
            fillOpacity="0.12"
            transform="rotate(-8 1072 342)"
          />
        </g>

        {/* --- Curved Oval Poker Table --- */}
        <ellipse
          cx="720"
          cy="432"
          rx="490"
          ry="118"
          fill="#160a07"
          stroke="#c9a46f"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
        <ellipse
          cx="720"
          cy="432"
          rx="452"
          ry="98"
          fill="#361711"
          fillOpacity="0.72"
          stroke="#c9a46f"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <ellipse
          cx="720"
          cy="432"
          rx="360"
          ry="66"
          fill="none"
          stroke="#c9a46f"
          strokeOpacity="0.10"
          strokeWidth="0.8"
        />

        {/* Center pot chips + scattered chips along rail */}
        <g opacity="0.34">
          <ChipStack x={672} y={376} count={4} color="#c9a46f" stripe="#f3e8d3" />
          <ChipStack x={722} y={386} count={3} color="#6D2929" stripe="#c9a46f" />
          <ChipStack x={702} y={396} count={2} color="#e6d6b8" stripe="#59221b" />
        </g>

        {/* Foreground corner chip stacks */}
        <g opacity="0.28">
          <ChipStack x={86} y={424} count={5} color="#c9a46f" stripe="#f3e8d3" />
          <ChipStack x={140} y={442} count={3} color="#6D2929" stripe="#c9a46f" />
          <ChipStack x={1276} y={432} count={4} color="#c9a46f" stripe="#f3e8d3" />
          <ChipStack x={1326} y={450} count={2} color="#e6d6b8" stripe="#6D2929" />
        </g>
      </svg>
    </div>
  );
}

export default SalonBackdrop;
