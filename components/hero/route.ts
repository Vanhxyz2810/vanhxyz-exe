import type { BlockId, Edge } from "@/lib/elf";
import { program } from "@/lib/program";

export interface Route {
  id: string;
  kind: Edge["kind"];
  d: string;
  arrow: string;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
}

const STUB = 14;
const CORNER = 5;

/**
 * Draws the edges between blocks at their current positions, as right-angled
 * wires. Works for the wide two-column graph and the single column on phones.
 */
export function routeEdges(root: HTMLElement): Route[] {
  const box = (id: BlockId): Box => {
    const el = root.querySelector<HTMLElement>(`[data-block="${id}"]`)!;
    return {
      left: el.offsetLeft,
      right: el.offsetLeft + el.offsetWidth,
      top: el.offsetTop,
      bottom: el.offsetTop + el.offsetHeight,
      width: el.offsetWidth,
    };
  };
  const along = (b: Box, share: number) => Math.round(b.left + b.width * share) + 0.5;
  const single = Math.abs(box("traced").left - box("decode").left) < 8;

  return program.edges.map(({ from, to, kind }) => {
    const a = box(from);
    const b = box(to);
    let points: [number, number][];

    if (from === to) {
      const lane = a.right + (single ? 9 : 22) + 0.5;
      points = [
        [along(a, 0.8), a.bottom],
        [along(a, 0.8), a.bottom + STUB],
        [lane, a.bottom + STUB],
        [lane, a.top - STUB],
        [along(a, 0.8), a.top - STUB],
        [along(a, 0.8), a.top],
      ];
    } else if (single && from === "start" && to === "traced") {
      const lane = 4.5;
      points = [
        [along(a, 0.2), a.bottom],
        [along(a, 0.2), a.bottom + STUB],
        [lane, a.bottom + STUB],
        [lane, b.top - STUB],
        [along(b, 0.2), b.top - STUB],
        [along(b, 0.2), b.top],
      ];
    } else if (single && from === "print") {
      const lane = a.right + 9.5;
      points = [
        [along(a, 0.8), a.bottom],
        [along(a, 0.8), a.bottom + STUB],
        [lane, a.bottom + STUB],
        [lane, b.top - STUB],
        [along(b, 0.8), b.top - STUB],
        [along(b, 0.8), b.top],
      ];
    } else {
      const leaves = from === "start" ? (to === "traced" ? 0.3 : 0.7) : from === "decode" ? 0.5 : 0.5;
      const arrives = to === "exit" ? (from === "traced" ? 0.3 : 0.7) : 0.5;
      const x1 = along(a, single ? 0.5 : leaves);
      const x2 = along(b, single ? 0.5 : arrives);
      const bend = from === "start" ? a.bottom + STUB + 4 : b.top - STUB - 4;
      points =
        Math.abs(x1 - x2) < 2
          ? [[x2, a.bottom], [x2, b.top]]
          : [[x1, a.bottom], [x1, bend], [x2, bend], [x2, b.top]];
    }

    const [x, y] = points[points.length - 1];
    return {
      id: `${from}-${to}`,
      kind,
      d: rounded(points),
      arrow: `M${x - 4} ${y - 7}L${x} ${y}L${x + 4} ${y - 7}Z`,
    };
  });
}

/** Joins the points with straight runs and slightly rounded corners. */
function rounded(points: [number, number][]): string {
  let d = `M${points[0].join(" ")}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    const before = Math.min(CORNER, Math.hypot(x - px, y - py) / 2);
    const after = Math.min(CORNER, Math.hypot(nx - x, ny - y) / 2);
    d += `L${x - Math.sign(x - px) * before} ${y - Math.sign(y - py) * before}`;
    d += `Q${x} ${y} ${x + Math.sign(nx - x) * after} ${y + Math.sign(ny - y) * after}`;
  }
  return `${d}L${points[points.length - 1].join(" ")}`;
}
