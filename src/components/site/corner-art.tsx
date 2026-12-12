/**
 * The building's corner, seen from the street: coursed stone, one brick-red
 * cornerstone, and a barber pole on the edge. Shown until a main photo is set.
 */
const COURSE = 92;
const JOINT = 5;
const COURSES = 8;
const FACE = 420;
const LEFT = ["#d5dad4", "#dde1dc", "#cbd2cb", "#e2e5e1"];
const RIGHT = ["#8fa098", "#98a8a0", "#86988f", "#a0afa8"];

function blocks(long: boolean, seed: number) {
  const out: { x: number; w: number; tone: number }[] = [];
  let x = 0;
  for (let i = 0; x < FACE; i++) {
    const w = i === 0 ? (long ? 210 : 118) : 164;
    out.push({ x, w: Math.min(w, FACE - x), tone: (seed * 3 + i * 5 + (seed >> 1)) % 4 });
    x += w;
  }
  return out;
}

export function CornerArt({ town, className = "" }: { town: string; className?: string }) {
  const stone = COURSES - 2;
  const top = (c: number) => c * COURSE;
  return (
    <svg
      viewBox="0 0 840 900"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      role="img"
      aria-label="Illustration of a stone building corner with a red cornerstone and a barber pole"
    >
      <defs>
        <clipPath id="pole">
          <rect x="392" y="250" width="56" height="270" />
        </clipPath>
        <linearGradient id="round" x1="0" x2="1">
          <stop offset="0" stopOpacity=".35" />
          <stop offset=".35" stopOpacity="0" />
          <stop offset=".6" stopOpacity="0" />
          <stop offset="1" stopOpacity=".5" />
        </linearGradient>
      </defs>

      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(420 150) skewY(${side * -17})`}>
          {Array.from({ length: COURSES }, (_, c) =>
            blocks((c % 2 === 0) === (side === -1), c + (side === 1 ? 2 : 0)).map((b, i) => {
              const red = c === stone && i === 0;
              const tones = side === -1 ? LEFT : RIGHT;
              return (
                <rect
                  key={`${c}-${i}`}
                  x={side === -1 ? -b.x - b.w + JOINT : b.x}
                  y={top(c)}
                  width={b.w - JOINT}
                  height={COURSE - JOINT}
                  fill={red ? (side === -1 ? "#b93f25" : "#842a16") : tones[b.tone]}
                />
              );
            }),
          )}
          {side === -1 && (
            <text
              x={-102}
              y={top(stone) + 56}
              textAnchor="middle"
              fill="#f6f8f5"
              fontFamily="var(--font-display)"
              fontWeight="800"
              fontSize="34"
              textLength={town.length > 9 ? 170 : undefined}
              lengthAdjust="spacingAndGlyphs"
            >
              {town}
            </text>
          )}
        </g>
      ))}

      <rect x="386" y="226" width="68" height="26" rx="4" fill="#0b231e" />
      <path d="M396 226a24 22 0 0 1 48 0z" fill="#0b231e" />
      <g clipPath="url(#pole)">
        <rect x="392" y="250" width="56" height="270" fill="#f6f8f5" />
        <g className="pole-stripes">
          {Array.from({ length: 8 }, (_, i) => {
            const y = 220 + i * 60;
            return (
              <g key={i}>
                <path d={`M392 ${y + 32}l56-32v17l-56 32z`} fill="#b93f25" />
                <path d={`M392 ${y + 62}l56-32v13l-56 32z`} fill="#12332c" />
              </g>
            );
          })}
        </g>
        <rect x="392" y="250" width="56" height="270" fill="url(#round)" />
      </g>
      <path d="M386 518h68v22a8 8 0 0 1-8 8h-52a8 8 0 0 1-8-8z" fill="#0b231e" />
    </svg>
  );
}
