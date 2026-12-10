/**
 * Catalogue plate. The ground is the object's paper in the day theme and a
 * store-room surface at night; every stroke is drawn from the plate tokens, so
 * the artwork flips with the theme instead of glaring on a dark page.
 */
const ink = "var(--plate-ink)";
const accent = "var(--plate-accent)";
const amber = "var(--plate-amber)";
const sand = "var(--plate-sand)";
const ground = "var(--plate-bg)";

export function Plate({ seed, title, className = "spec__plate" }: { seed: number; title: string; className?: string }) {
  const v = ((seed % 6) + 6) % 6;
  return (
    <div className={className} role="img" aria-label={`Catalogue plate for ${title}`}>
      <svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice">
        <rect width="100" height="125" style={{ fill: ground }} />
        {v === 0 && (
          <g>
            <circle cx="50" cy="56" r="30" style={{ fill: "none", stroke: accent }} strokeWidth="1.2" />
            <circle cx="50" cy="56" r="13" style={{ fill: amber }} />
            <line x1="10" y1="100" x2="90" y2="100" style={{ stroke: ink }} strokeWidth=".8" />
          </g>
        )}
        {v === 1 && (
          <g>
            <rect x="18" y="20" width="18" height="85" style={{ fill: ink }} />
            <rect x="41" y="44" width="18" height="61" style={{ fill: accent }} />
            <rect x="64" y="30" width="18" height="75" style={{ fill: sand }} />
          </g>
        )}
        {v === 2 && (
          <g style={{ fill: "none" }} strokeWidth="1.3">
            <path d="M12 96 A38 38 0 0 1 50 58" style={{ stroke: ink }} />
            <path d="M50 58 A38 38 0 0 1 88 96" style={{ stroke: accent }} />
            <path d="M26 96 A24 24 0 0 1 50 72" style={{ stroke: amber }} />
            <path d="M50 72 A24 24 0 0 1 74 96" style={{ stroke: ink }} />
            <line x1="12" y1="96" x2="88" y2="96" style={{ stroke: ink }} strokeWidth=".8" />
          </g>
        )}
        {v === 3 && (
          <g>
            {Array.from({ length: 6 }).map((_, r) =>
              Array.from({ length: 5 }).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={18 + c * 16}
                  cy={26 + r * 15}
                  r={r === 3 && c === 2 ? 5.5 : 1.4}
                  style={{ fill: r === 3 && c === 2 ? amber : ink }}
                />
              ))
            )}
          </g>
        )}
        {v === 4 && (
          <g>
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={16 + i * 12} y={22 + (i % 3) * 7} width="5" height={76 - (i % 3) * 14} style={{ fill: i === 2 ? accent : ink }} />
            ))}
            <circle cx="50" cy="64" r="17" style={{ fill: ground, stroke: ink }} strokeWidth="1" />
          </g>
        )}
        {v === 5 && (
          <g>
            <rect x="14" y="18" width="72" height="89" style={{ fill: "none", stroke: ink }} strokeWidth="1" />
            <path d="M14 96 L46 44 L62 70 L86 26" style={{ fill: "none", stroke: accent }} strokeWidth="1.4" />
            <circle cx="62" cy="70" r="3" style={{ fill: amber }} />
          </g>
        )}
      </svg>
    </div>
  );
}
