const INK = "#111110";
const COBALT = "#1b32d9";
const GREY = "#d8d8cf";

export function Plate({
  seed,
  title,
  className = "plate plate--card",
}: {
  seed: number;
  title: string;
  className?: string;
}) {
  const v = ((seed % 5) + 5) % 5;
  return (
    <div className={className} role="img" aria-label={`Catalogue plate for ${title}`}>
      <svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice">
        <rect width="100" height="125" fill="#f4f4f0" />
        {v === 0 && (
          <g>
            <circle cx="50" cy="52" r="27" fill="none" stroke={INK} strokeWidth="1.4" />
            <circle cx="50" cy="52" r="15" fill={COBALT} />
            <line x1="12" y1="96" x2="88" y2="96" stroke={INK} strokeWidth="1" />
            <line x1="12" y1="101" x2="52" y2="101" stroke={GREY} strokeWidth="1" />
          </g>
        )}
        {v === 1 && (
          <g>
            <rect x="16" y="24" width="16" height="76" fill={INK} />
            <rect x="38" y="46" width="16" height="54" fill={COBALT} />
            <rect x="60" y="34" width="16" height="66" fill={GREY} />
          </g>
        )}
        {v === 2 && (
          <g fill="none" strokeWidth="1.4">
            <path d="M14 100 A36 36 0 0 1 50 64" stroke={INK} />
            <path d="M50 64 A36 36 0 0 1 86 100" stroke={COBALT} />
            <path d="M28 100 A22 22 0 0 1 50 78" stroke={GREY} />
            <path d="M50 78 A22 22 0 0 1 72 100" stroke={INK} />
            <line x1="14" y1="100" x2="86" y2="100" stroke={INK} />
          </g>
        )}
        {v === 3 && (
          <g>
            {Array.from({ length: 6 }).map((_, r) =>
              Array.from({ length: 5 }).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={18 + c * 16}
                  cy={28 + r * 14}
                  r={r === 2 && c === 3 ? 5 : 1.6}
                  fill={r === 2 && c === 3 ? COBALT : INK}
                />
              ))
            )}
          </g>
        )}
        {v === 4 && (
          <g>
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={14 + i * 11} y={22 + (i % 3) * 6} width="4" height={78 - (i % 3) * 12} fill={i === 3 ? COBALT : INK} />
            ))}
            <circle cx="50" cy="62" r="18" fill="#f4f4f0" stroke={INK} strokeWidth="1.2" />
          </g>
        )}
        <line x1="0" y1="0" x2="0" y2="125" stroke={GREY} strokeWidth="0.6" />
      </svg>
    </div>
  );
}
