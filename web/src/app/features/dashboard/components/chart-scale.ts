/** Redondea el máximo del eje a un valor legible (1, 2, 2,5, 5 o 10 × potencia de 10). */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= value) ?? 10;
  return step * power;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Curva suave monótona (Fritsch-Carlson): redondea el trazo sin inventar picos
 * ni valles que no estén en los datos. Las `x` deben ser crecientes.
 */
export function smoothPath(points: readonly Point[]): string {
  const [first] = points;
  if (!first) return '';
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0;
    const after = slopes[i] ?? before;
    // En un máximo, mínimo o tramo plano la tangente es horizontal.
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });

  const curves = points.slice(1).map((end, i) => {
    const start = points[i];
    const third = (end.x - start.x) / 3;
    return (
      `C${start.x + third},${start.y + tangents[i] * third} ` +
      `${end.x - third},${end.y - tangents[i + 1] * third} ${end.x},${end.y}`
    );
  });
  return [`M${first.x},${first.y}`, ...curves].join(' ');
}
