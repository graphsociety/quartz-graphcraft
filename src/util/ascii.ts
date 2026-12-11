// A network drawn in type, for the landing page's ground: branches run up from the foot of the
// sheet and fork, a stroke for each step they take and an X where they meet. Seeded, so every
// build draws the same one.

export function asciiNetwork(columns: number, rows: number, seed = 11): string {
  let state = seed;
  const rand = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
  const grid = Array.from({ length: rows }, () => Array<string>(columns).fill(" "));
  const put = (x: number, y: number, mark: string) => {
    const row = grid[y];
    if (!row || x < 0 || x >= columns) return;
    row[x] = row[x] === " " || row[x] === mark ? mark : "X";
  };
  type Tip = { x: number; y: number; lean: number; left: number };
  const tips: Tip[] = [0.3, 0.52, 0.74].map((at) => ({
    x: Math.round(columns * at),
    y: rows - 1,
    lean: (rand() - 0.5) * 0.8,
    left: Math.round(rows * (0.8 + rand() * 0.3)),
  }));
  while (tips.length) {
    const tip = tips.shift()!;
    for (; tip.left > 0 && tip.y >= 0; tip.left--) {
      tip.lean = Math.max(-1.3, Math.min(1.3, tip.lean + (rand() - 0.5) * 0.5));
      const step = rand() < Math.abs(tip.lean) ? Math.sign(tip.lean) : 0;
      put(tip.x, tip.y, step > 0 ? "/" : step < 0 ? "\\" : "|");
      // Thick toward the foot, as a trunk is.
      if (rand() < (tip.y / rows) * 0.8)
        put(tip.x + (rand() < 0.5 ? 1 : -1), tip.y, rand() < 0.5 ? "X" : "-");
      tip.x += step;
      tip.y -= 1;
      if (rand() < 0.085 && tips.length < 24) {
        const way = rand() < 0.5 ? -1 : 1;
        const run = 2 + Math.floor(rand() * 7);
        for (let k = 1; k <= run; k++) put(tip.x + way * k, tip.y, "-");
        put(tip.x, tip.y, "X");
        tips.push({
          x: tip.x + way * (run + 1),
          y: tip.y,
          lean: way * 0.6,
          left: Math.round(tip.left * 0.7),
        });
      }
    }
  }
  return grid.map((row) => row.join("").trimEnd()).join("\n");
}
