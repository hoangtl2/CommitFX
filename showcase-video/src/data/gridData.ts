export type CellData = {
  readonly week: number;
  readonly day: number;
  readonly level: 0 | 1 | 2 | 3 | 4;
  readonly isNoelSpecial: boolean;
  readonly isTetSpecial: boolean;
  readonly shimmerOffset: number;
};

export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MONTHS = [
  { label: "Jan", week: 0 },
  { label: "Feb", week: 4 },
  { label: "Mar", week: 9 },
  { label: "Apr", week: 13 },
  { label: "May", week: 17 },
  { label: "Jun", week: 22 },
  { label: "Jul", week: 26 },
  { label: "Aug", week: 31 },
  { label: "Sep", week: 35 },
  { label: "Oct", week: 39 },
  { label: "Nov", week: 44 },
  { label: "Dec", week: 48 },
] as const;

export const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""] as const;

/**
 * Generates a vibrant, visually balanced 52x7 GitHub contribution graph.
 * Designed with realistic active sprints + sparkling Lv3/Lv4 clusters so
 * CommitFX's custom SVGs shine across the entire board.
 */
export function buildContributionGrid(seed = 202602): CellData[] {
  const rand = createSeededRandom(seed);
  const cells: CellData[] = [];

  for (let week = 0; week < 52; week++) {
    // Organic wave of dev productivity across the year
    const wave =
      0.46 +
      0.28 * Math.sin(week * 0.24 + 0.5) +
      0.18 * Math.cos(week * 0.52 - 0.8) +
      (week > 36 ? 0.16 : 0) +
      (week > 14 && week < 26 ? 0.12 : 0);

    for (let day = 0; day < 7; day++) {
      // Slightly quieter weekends, busier Tue–Fri
      const dayBias = day === 0 || day === 6 ? -0.14 : 0.08;
      const r = rand();
      const score = wave + dayBias + (r - 0.45) * 0.65;

      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (score > 0.92) level = 4;
      else if (score > 0.72) level = 3;
      else if (score > 0.52) level = 2;
      else if (score > 0.34) level = 1;
      else level = 0;

      // Guarantee iconic holiday highlight cells
      const isNoelSpecial = week === 50 && (day === 3 || day === 4);
      const isTetSpecial = week === 6 && (day === 2 || day === 3 || day === 4);

      if (isNoelSpecial || isTetSpecial) {
        level = 4;
      }

      cells.push({
        week,
        day,
        level,
        isNoelSpecial,
        isTetSpecial,
        shimmerOffset: rand() * Math.PI * 2,
      });
    }
  }

  return cells;
}

export const CONTRIBUTION_GRID = buildContributionGrid(202602);
