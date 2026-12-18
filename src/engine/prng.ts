export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class SeededRNG {
  private state: number;

  constructor(seed: number | string) {
    const initial = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
    this.state = initial === 0 ? 0x6d2b79f5 : initial;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

export function buildDistinctOptions(
  correct: string,
  candidates: string[],
  rng: SeededRNG
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const uniqueDistractors: string[] = [];
  const seen = new Set<string>([correct.trim()]);

  for (const c of candidates) {
    const trimmed = c.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      uniqueDistractors.push(trimmed);
      if (uniqueDistractors.length === 3) break;
    }
  }

  let fallbackCounter = 1;
  const numMatch = correct.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  while (uniqueDistractors.length < 3) {
    let fallback: string;
    if (numMatch) {
      const baseNum = Number(numMatch[1]);
      const suffix = numMatch[2];
      const offsets = [2, -2, 4, 6, -3, 8, 10, -5];
      const delta = offsets[(fallbackCounter - 1) % offsets.length] + Math.floor((fallbackCounter - 1) / offsets.length) * 3;
      const nextVal = Number.isInteger(baseNum)
        ? String(baseNum + delta)
        : (baseNum + delta * 0.5).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      fallback = `${nextVal}${suffix}`;
    } else {
      fallback = `None of these (${fallbackCounter})`;
    }
    fallbackCounter++;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      uniqueDistractors.push(fallback);
    }
  }

  const combined = rng.shuffle([correct, ...uniqueDistractors]);
  const correctIndex = combined.indexOf(correct) as 0 | 1 | 2 | 3;

  return {
    options: [combined[0], combined[1], combined[2], combined[3]],
    correctIndex,
  };
}
