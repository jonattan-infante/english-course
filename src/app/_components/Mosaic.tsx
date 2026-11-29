// Mosaico decorativo de la identidad (FEAT-003): teselas de color plano con una figura
// geométrica cada una (cuarto de círculo, círculo, medio círculo, triángulo). SVG propio,
// determinista (el mismo seed da siempre el mismo dibujo) y oculto al lector de pantalla:
// no transmite información. Los colores salen de los tokens de globals.css.
const PALETTE = ["primary", "tomato", "sun", "teal", "pink", "ink", "bg"] as const;
const SHAPES = ["q1", "c", "h", "q2", "t", "q1", "s", "c", "h"] as const;

type Color = (typeof PALETTE)[number];
type Shape = (typeof SHAPES)[number];

const fill = (color: Color) => ({ fill: `var(--color-${color})` });

function Tile({ x, y, size, bg, fg, shape }: { x: number; y: number; size: number; bg: Color; fg: Color; shape: Shape }) {
  const half = size / 2;
  const paths: Partial<Record<Shape, string>> = {
    q1: `M${x} ${y}h${size}A${size} ${size} 0 0 1 ${x} ${y + size}z`,
    q2: `M${x + size} ${y + size}h${-size}A${size} ${size} 0 0 1 ${x + size} ${y}z`,
    h: `M${x} ${y + size}A${half} ${half} 0 0 1 ${x + size} ${y + size}z`,
    t: `M${x} ${y + size}L${x + size} ${y + size}L${x + size} ${y}z`,
  };
  const path = paths[shape];
  return (
    <>
      <rect x={x} y={y} width={size} height={size} style={fill(bg)} />
      {shape === "c" ? <circle cx={x + half} cy={y + half} r={size * 0.34} style={fill(fg)} /> : null}
      {path === undefined ? null : <path d={path} style={fill(fg)} />}
    </>
  );
}

export function Mosaic({
  columns,
  rows,
  seed,
  className,
}: {
  columns: number;
  rows: number;
  seed: number;
  className?: string;
}) {
  const size = 40;
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const k = row * columns + column;
      const bg = PALETTE[(k * 3 + seed) % PALETTE.length] ?? "bg";
      let fg = PALETTE[(k * 5 + seed * 2 + 2) % PALETTE.length] ?? "ink";
      if (fg === bg) {
        fg = PALETTE[(PALETTE.indexOf(fg) + 1) % PALETTE.length] ?? "ink";
      }
      const shape = SHAPES[(k * 7 + seed) % SHAPES.length] ?? "s";
      tiles.push(<Tile key={k} x={column * size} y={row * size} size={size} bg={bg} fg={fg} shape={shape} />);
    }
  }
  return (
    <svg
      className={className}
      viewBox={`0 0 ${columns * size} ${rows * size}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {tiles}
    </svg>
  );
}
