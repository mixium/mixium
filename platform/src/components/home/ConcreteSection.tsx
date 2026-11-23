/**
 * Seção transversal de concreto, desenhada em SVG:
 * agregados graúdos, agregados médios, areia e pasta de cimento (o fundo).
 * A geração é determinística (semente fixa) para renderizar igual no servidor
 * e no navegador. Três camadas (<g class="mx-layer">) permitem o parallax do
 * ScrollTrigger; cada grão (.mx-agg) é animado individualmente na entrada.
 */

const W = 600;
const H = 640;

type Tone = "a" | "b" | "c" | "d" | "e" | "f";

interface Grain {
  d: string;
  tone: Tone;
}

interface Placed {
  x: number;
  y: number;
  r: number;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function polygon(rand: () => number, cx: number, cy: number, r: number, sides: number) {
  const start = rand() * Math.PI * 2;
  const points: string[] = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = start + (i / sides) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const radius = r * (0.72 + rand() * 0.36);
    points.push(`${(cx + Math.cos(angle) * radius).toFixed(1)} ${(cy + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}

function scatter(
  rand: () => number,
  placed: Placed[],
  opts: { count: number; rMin: number; rMax: number; sidesMin: number; sidesMax: number; gap: number; tones: Tone[] },
): Grain[] {
  const grains: Grain[] = [];
  let tries = 0;

  while (grains.length < opts.count && tries < opts.count * 80) {
    tries += 1;
    const r = opts.rMin + rand() * (opts.rMax - opts.rMin);
    const x = rand() * W;
    const y = rand() * H;

    const free = placed.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r + opts.gap);
    if (!free) continue;

    placed.push({ x, y, r });
    const sides = opts.sidesMin + Math.floor(rand() * (opts.sidesMax - opts.sidesMin + 1));
    grains.push({
      d: polygon(rand, x, y, r, sides),
      tone: opts.tones[Math.floor(rand() * opts.tones.length)],
    });
  }

  return grains;
}

function buildLayers(): Grain[][] {
  const rand = mulberry32(20260918);
  const placed: Placed[] = [];

  const coarse = scatter(rand, placed, {
    count: 15, rMin: 38, rMax: 66, sidesMin: 6, sidesMax: 9, gap: 8, tones: ["a", "b", "c"],
  });
  const medium = scatter(rand, placed, {
    count: 46, rMin: 13, rMax: 24, sidesMin: 5, sidesMax: 7, gap: 4, tones: ["a", "b", "d", "e"],
  });
  const fine = scatter(rand, placed, {
    count: 170, rMin: 3.5, rMax: 8, sidesMin: 4, sidesMax: 5, gap: 2, tones: ["d", "f", "c"],
  });

  return [coarse, medium, fine];
}

const LAYERS = buildLayers();

export function ConcreteSection() {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-labelledby="mx-concrete-title"
    >
      <title id="mx-concrete-title">
        Seção de concreto com agregados graúdos, agregados médios, areia e pasta de cimento
      </title>

      <g className="mx-zoom" style={{ transformOrigin: `${W / 2}px ${H / 2}px` }}>
        {LAYERS.map((grains, layerIndex) => (
          <g key={layerIndex} className="mx-layer">
            {grains.map((grain, i) => (
              <path key={i} className={`mx-agg mx-agg--${grain.tone}`} d={grain.d} />
            ))}
          </g>
        ))}
      </g>

      <g className="mx-scale" transform={`translate(28 ${H - 30})`}>
        <line x1="0" y1="0" x2="72" y2="0" />
        <line x1="0" y1="-6" x2="0" y2="6" />
        <line x1="72" y1="-6" x2="72" y2="6" />
        <text x="0" y="-12">
          10 mm
        </text>
      </g>
    </svg>
  );
}
