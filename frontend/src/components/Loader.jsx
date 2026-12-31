function Loader({ size = 16, color = '#0B0D0C' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="50"
        cy="50"
        r="36"
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="butt"
        strokeDasharray="165"
        strokeDashoffset="80"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 50 50"
          to="360 50 50"
          dur="0.7s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}

export default Loader;
