/**
 * Tiny isometric projection helpers for the soft-3D illustrations.
 *
 * World axes: x runs to the lower right, y to the lower left, z straight up.
 * Everything is computed while rendering on the server, so the illustrations
 * ship as static SVG: no WebGL, no images, no client JavaScript.
 */
export const COS30 = 0.8660254;

type Point3 = readonly [x: number, y: number, z: number];

const fmt = (n: number) => Math.round(n * 10) / 10;

export function createIso(originX: number, originY: number) {
  const project = (x: number, y: number, z: number): [number, number] => [
    originX + (x - y) * COS30,
    originY + (x + y) * 0.5 - z,
  ];
  const points = (...corners: Point3[]) => corners.map(([x, y, z]) => project(x, y, z).map(fmt).join(",")).join(" ");
  const matrix = (a: number, b: number, c: number, d: number, at: Point3) => {
    const [e, f] = project(...at);
    return `matrix(${a} ${b} ${c} ${d} ${fmt(e)} ${fmt(f)})`;
  };

  return {
    project,
    /** The three visible faces of an axis-aligned box. */
    box(x: number, y: number, z: number, w: number, d: number, h: number) {
      return {
        top: points([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]),
        left: points([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]),
        right: points([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]),
      };
    },
    /** Draw in a horizontal plane at height z: local u → +x, v → +y. */
    onTop: (x: number, y: number, z: number) => matrix(COS30, 0.5, -COS30, 0.5, [x, y, z]),
    /** Draw on a face looking toward the lower left (y = const): u → +x, v → down. */
    onLeft: (x: number, y: number, zTop: number) => matrix(COS30, 0.5, 0, 1, [x, y, zTop]),
    /** Draw on a face looking toward the lower right (x = const): u → −y, v → down. */
    onRight: (x: number, y: number, zTop: number) => matrix(COS30, -0.5, 0, 1, [x, y, zTop]),
  };
}
