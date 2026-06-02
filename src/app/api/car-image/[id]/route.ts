import { CARS } from "@/lib/mock-data";

/**
 * Generates a self-contained SVG "photo" for a car — no external image service
 * required, so listings render even fully offline. The gradient is derived
 * deterministically from the car id so each model gets a stable, distinct look.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const car = CARS.find((c) => c.id === id);

  const title = car ? `${car.make} ${car.model}` : "Car";
  const subtitle = car ? `${car.year} · ${car.bodyType}` : "";
  const [from, to] = gradientFor(id);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" fill="url(#bg)"/>
  <!-- stylised car silhouette -->
  <g fill="rgba(255,255,255,0.92)" transform="translate(150 210)">
    <path d="M20 70 q10 -55 70 -58 l120 -2 q45 0 70 40 l60 8 q30 6 30 30 l0 22 q0 8 -10 8 l-40 0 a26 26 0 0 0 -52 0 l-126 0 a26 26 0 0 0 -52 0 l-30 0 q-12 0 -12 -14 l0 -54 z"/>
  </g>
  <g fill="${to}">
    <circle cx="218" cy="288" r="26"/>
    <circle cx="396" cy="288" r="26"/>
  </g>
  <g fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif">
    <text x="40" y="62" font-size="34" font-weight="700">${escape(title)}</text>
    <text x="40" y="96" font-size="20" fill="rgba(255,255,255,0.85)">${escape(subtitle)}</text>
    <text x="600" y="392" font-size="18" text-anchor="end" fill="rgba(255,255,255,0.7)">CarHub</text>
  </g>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}

function escape(s: string) {
  return s.replace(/[<>&]/g, (c) =>
    c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&amp;",
  );
}

const PALETTES: [string, string][] = [
  ["#6366f1", "#8b5cf6"],
  ["#0ea5e9", "#2563eb"],
  ["#10b981", "#0d9488"],
  ["#f59e0b", "#ef4444"],
  ["#ec4899", "#8b5cf6"],
  ["#14b8a6", "#0ea5e9"],
  ["#f43f5e", "#f59e0b"],
  ["#7c3aed", "#2563eb"],
];

function gradientFor(id: string): [string, string] {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}
