export interface PlacedTile {
  row: number;
  col: number;
  letter: string;
}

export interface CrosswordLayoutResult {
  tiles: PlacedTile[];
  rows: number;
  cols: number;
  placedNames: string[];
  unjoinedNames: string[];
}

/**
 * Deterministic intersecting Family Crossword generator supporting up to 20 names.
 * Places longest name horizontally first, then finds collision-free perpendicular
 * intersections for every remaining name. Any name sharing no letters with existing
 * tiles is cleanly placed on a separate row and flagged in `unjoinedNames`.
 */
export function generateCrosswordLayout(rawNames: string[], maxNames = 20): CrosswordLayoutResult {
  const cleaned = rawNames
    .map((n) => n.toUpperCase().replace(/[^A-Z]/g, "").trim())
    .filter((n) => n.length >= 2)
    .slice(0, maxNames);

  if (cleaned.length === 0) {
    return { tiles: [], rows: 0, cols: 0, placedNames: [], unjoinedNames: [] };
  }

  // Sort descending by length so anchor spine maximizes intersection opportunities
  const words = [...cleaned].sort((a, b) => b.length - a.length);
  const grid = new Map<string, string>();
  const key = (r: number, c: number) => `${r},${c}`;

  const placedNames: string[] = [];
  const unjoinedNames: string[] = [];

  // Place first word horizontally at row 0
  const first = words[0];
  for (let i = 0; i < first.length; i++) {
    grid.set(key(0, i), first[i]);
  }
  placedNames.push(first);

  const canPlace = (word: string, r0: number, c0: number, dr: number, dc: number): number => {
    let intersections = 0;
    // Check cell immediately before and after word must be empty
    if (grid.has(key(r0 - dr, c0 - dc))) return -1;
    if (grid.has(key(r0 + dr * word.length, c0 + dc * word.length))) return -1;

    for (let i = 0; i < word.length; i++) {
      const r = r0 + dr * i;
      const c = c0 + dc * i;
      const existing = grid.get(key(r, c));
      if (existing) {
        if (existing !== word[i]) return -1;
        intersections += 1;
      } else {
        // Adjacent perpendicular cells must be empty to avoid unintended 2-letter collisions
        if (dr === 0) {
          if (grid.has(key(r - 1, c)) || grid.has(key(r + 1, c))) return -1;
        } else {
          if (grid.has(key(r, c - 1)) || grid.has(key(r, c + 1))) return -1;
        }
      }
    }
    return intersections;
  };

  for (let wi = 1; wi < words.length; wi++) {
    const word = words[wi];
    let best: { r: number; c: number; dr: number; dc: number; score: number } | null = null;

    for (const [cellKey, cellChar] of grid.entries()) {
      const [er, ec] = cellKey.split(",").map(Number);
      for (let i = 0; i < word.length; i++) {
        if (word[i] !== cellChar) continue;
        // Try vertical & horizontal orientations
        for (const [dr, dc] of [
          [1, 0],
          [0, 1],
        ]) {
          const r0 = er - dr * i;
          const c0 = ec - dc * i;
          const inter = canPlace(word, r0, c0, dr, dc);
          if (inter > 0) {
            const distFromOrigin = Math.abs(r0) + Math.abs(c0);
            const score = inter * 100 - distFromOrigin;
            if (!best || score > best.score) {
              best = { r: r0, c: c0, dr, dc, score };
            }
          }
        }
      }
    }

    if (best) {
      for (let i = 0; i < word.length; i++) {
        grid.set(key(best.r + best.dr * i, best.c + best.dc * i), word[i]);
      }
      placedNames.push(word);
    } else {
      // Gracefully place below the current grid and report as unjoined so customer never loses a name
      let maxR = 0;
      for (const k of grid.keys()) {
        const r = Number(k.split(",")[0]);
        if (r > maxR) maxR = r;
      }
      const startR = maxR + 2;
      for (let i = 0; i < word.length; i++) {
        grid.set(key(startR, i), word[i]);
      }
      placedNames.push(word);
      unjoinedNames.push(word);
    }
  }

  let minR = Infinity,
    maxR = -Infinity,
    minC = Infinity,
    maxC = -Infinity;
  for (const k of grid.keys()) {
    const [r, c] = k.split(",").map(Number);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  const tiles: PlacedTile[] = [];
  for (const [k, letter] of grid.entries()) {
    const [r, c] = k.split(",").map(Number);
    tiles.push({ row: r - minR, col: c - minC, letter });
  }

  return {
    tiles,
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
    placedNames,
    unjoinedNames,
  };
}

export function buildMonthCalendar(year: number, monthIndex0: number): {
  monthName: string;
  daysInMonth: number;
  startWeekday: number;
  isLeapYear: boolean;
} {
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const startWeekday = new Date(year, monthIndex0, 1).getDay(); // 0=Sun
  return {
    monthName: MONTHS[monthIndex0] || "January",
    daysInMonth,
    startWeekday,
    isLeapYear,
  };
}
