import { DifficultyTier, SubjectId } from '../types/nstse';
import { buildDistinctOptions, SeededRNG } from './prng';

export interface QuestionTemplate {
  id: string;
  subject: SubjectId;
  chapter: string;
  topicTag: string;
  tier: DifficultyTier;
  build: (rng: SeededRNG, variantNonce: number) => {
    paramKey: string;
    prompt: string;
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    explanation: string;
    conceptHint: string;
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const MATH_PHYSICS_TEMPLATES: QuestionTemplate[] = [
  // ==================== MATHEMATICS ====================
  {
    id: 'mat-ns-1',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Rationalization',
    tier: 1,
    build: (rng) => {
      const a = rng.int(2, 8);
      const b = rng.int(1, 5);
      const num = a * a - b;
      // Avoid zero denominator
      const denom = num === 0 ? 1 : num;
      const targetNum = denom * rng.int(2, 4);
      const k = targetNum / denom;
      const correct = `${k}(${a} - √${b})`;
      const { options, correctIndex } = buildDistinctOptions(
        correct,
        [
          `${k}(${a} + √${b})`,
          `${k + 1}(${a} - √${b})`,
          `${targetNum}(${a} - √${b})`,
        ],
        rng
      );
      return {
        paramKey: `${a}-${b}-${targetNum}`,
        prompt: `Rationalize the denominator and simplify: ${targetNum} / (${a} + √${b}).`,
        options,
        correctIndex,
        explanation: `Multiply numerator and denominator by (${a} - √${b}). The denominator becomes ${a}² - (√${b})² = ${a * a - b}. Dividing ${targetNum} by ${denom} gives ${k}(${a} - √${b}).`,
        conceptHint: 'Use the conjugate identity (x + √y)(x - √y) = x² - y.',
      };
    },
  },
  {
    id: 'mat-ns-2',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Laws of Exponents',
    tier: 2,
    build: (rng) => {
      const base = rng.pick([2, 3, 5, 7]);
      const p = rng.int(2, 5);
      const q = rng.int(1, 4);
      const r = rng.int(1, 3);
      const exp = p * 2 - q + r;
      const ansVal = Math.pow(base, exp);
      const { options, correctIndex } = buildDistinctOptions(
        `${base}^${exp}`,
        [`${base}^${exp + 1}`, `${base}^${Math.max(1, exp - 2)}`, `${base}^${p + q + r}`],
        rng
      );
      return {
        paramKey: `${base}-${p}-${q}-${r}`,
        prompt: `Simplify using laws of exponents: ((${base}^${p})² × ${base}^${r}) ÷ ${base}^${q}. (Result ≈ ${ansVal.toLocaleString()})`,
        options,
        correctIndex,
        explanation: `(${base}^${p})² = ${base}^${2 * p}. Multiplying by ${base}^${r} adds exponents to ${2 * p + r}. Dividing by ${base}^${q} subtracts ${q}, giving ${base}^${exp}.`,
        conceptHint: '(a^m)^n = a^(mn), a^m × a^n = a^(m+n), and a^m ÷ a^n = a^(m-n).',
      };
    },
  },
  {
    id: 'mat-ns-3',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Recurring Decimals',
    tier: 3,
    build: (rng) => {
      const whole = rng.int(0, 4);
      const rep = rng.pick([13, 17, 23, 27, 31, 37, 41, 47, 53, 61, 73, 83]);
      const num = whole * 99 + rep;
      const g = gcd(num, 99);
      const p = num / g;
      const q = 99 / g;
      const correct = `${p}/${q}`;
      const { options, correctIndex } = buildDistinctOptions(
        correct,
        [`${p + 1}/${q}`, `${p}/${q + 1}`, `${whole * 100 + rep}/100`],
        rng
      );
      return {
        paramKey: `${whole}-${rep}`,
        prompt: `Express the non-terminating recurring decimal ${whole}.${rep}${rep}${rep}... in the simplest p/q form.`,
        options,
        correctIndex,
        explanation: `Let x = ${whole}.${rep}̅. Then 100x = ${whole * 100 + rep}.${rep}̅. Subtracting gives 99x = ${num}, so x = ${num}/99 = ${p}/${q}.`,
        conceptHint: 'Multiply by 10^k where k is the length of the repeating block and subtract.',
      };
    },
  },
  {
    id: 'mat-ns-4',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Nested Surd Olympiad',
    tier: 5,
    build: (rng) => {
      const x = rng.int(3, 9);
      const y = rng.int(2, x - 1);
      // (√x + √y)² = (x + y) + 2√(xy)
      const sum = x + y;
      const prod = x * y;
      const correct = `√${x} + √${y}`;
      const { options, correctIndex } = buildDistinctOptions(
        correct,
        [`√${x + 1} + √${y}`, `√${x} - √${y}`, `√${sum} + √${prod}`],
        rng
      );
      return {
        paramKey: `${x}-${y}`,
        prompt: `Find the positive square root of (${sum} + 2√${prod}).`,
        options,
        correctIndex,
        explanation: `Split ${sum} into ${x} + ${y} such that ${x} × ${y} = ${prod}. Thus ${sum} + 2√${prod} = (√${x} + √${y})², giving positive root √${x} + √${y}.`,
        conceptHint: 'Rewrite a + 2√b by finding two numbers p, q with p + q = a and pq = b.',
      };
    },
  },
  {
    id: 'mat-poly-1',
    subject: 'Mathematics',
    chapter: 'Polynomials & Identities',
    topicTag: 'Remainder Theorem',
    tier: 2,
    build: (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(-5, 5);
      const c = rng.int(1, 9);
      const r = rng.int(1, 4);
      const rem = a * r * r * r + b * r + c;
      const { options, correctIndex } = buildDistinctOptions(
        `${rem}`,
        [`${rem + 4}`, `${rem - 3}`, `${-rem}`],
        rng
      );
      const bStr = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      return {
        paramKey: `${a}-${b}-${c}-${r}`,
        prompt: `Find the remainder when P(x) = ${a}x³ ${bStr} + ${c} is divided by (x - ${r}).`,
        options,
        correctIndex,
        explanation: `By the Remainder Theorem, remainder = P(${r}) = ${a}(${r})³ + (${b})(${r}) + ${c} = ${a * r * r * r} + ${b * r} + ${c} = ${rem}.`,
        conceptHint: 'Dividing P(x) by (x - r) leaves remainder P(r).',
      };
    },
  },
  {
    id: 'mat-poly-2',
    subject: 'Mathematics',
    chapter: 'Polynomials & Identities',
    topicTag: 'Reciprocal Powers',
    tier: 4,
    build: (rng) => {
      const k = rng.int(3, 9);
      const sq = k * k - 2;
      const cube = k * k * k - 3 * k;
      const { options, correctIndex } = buildDistinctOptions(
        `${cube}`,
        [`${k * k * k}`, `${cube + 3}`, `${sq * k}`],
        rng
      );
      return {
        paramKey: `${k}`,
        prompt: `If x + 1/x = ${k}, what is the exact value of x³ + 1/x³?`,
        options,
        correctIndex,
        explanation: `Using (x + 1/x)³ = x³ + 1/x³ + 3(x + 1/x), we get ${k}³ = (x³ + 1/x³) + 3(${k}), so x³ + 1/x³ = ${k * k * k} - ${3 * k} = ${cube}.`,
        conceptHint: 'Identity: (a + b)³ = a³ + b³ + 3ab(a + b).',
      };
    },
  },
  {
    id: 'mat-poly-3',
    subject: 'Mathematics',
    chapter: 'Polynomials & Identities',
    topicTag: 'Conditional Cubic Identity',
    tier: 5,
    build: (rng) => {
      const a = rng.int(2, 7);
      const b = rng.int(3, 8);
      const c = -(a + b);
      const ans = 3 * a * b * c;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${-ans}`, `${a * b * c}`, `${ans + 12}`],
        rng
      );
      return {
        paramKey: `${a}-${b}`,
        prompt: `Without expanding cubes, evaluate (${a})³ + (${b})³ + (${c})³.`,
        options,
        correctIndex,
        explanation: `Since ${a} + ${b} + (${c}) = 0, using x + y + z = 0 ⇒ x³ + y³ + z³ = 3xyz, we get 3(${a})(${b})(${c}) = ${ans}.`,
        conceptHint: 'If a + b + c = 0, then a³ + b³ + c³ = 3abc.',
      };
    },
  },
  {
    id: 'mat-coord-1',
    subject: 'Mathematics',
    chapter: 'Coordinate Geometry & Linear Equations',
    topicTag: 'Distance from Axes',
    tier: 1,
    build: (rng) => {
      const absX = rng.int(3, 14);
      let absY = rng.int(4, 15);
      if (absY === absX) absY = absX + 3;
      const x = rng.pick([-1, 1]) * absX;
      const y = rng.pick([-1, 1]) * absY;
      const askXAxis = rng.int(0, 1) === 0;
      const ans = askXAxis ? Math.abs(y) : Math.abs(x);
      const { options, correctIndex } = buildDistinctOptions(
        `${ans} units`,
        [`${askXAxis ? Math.abs(x) : Math.abs(y)} units`, `${Math.abs(x) + Math.abs(y)} units`, `${-ans} units`],
        rng
      );
      return {
        paramKey: `${x}-${y}-${askXAxis}`,
        prompt: `What is the perpendicular distance of the point P(${x}, ${y}) from the ${askXAxis ? 'x-axis' : 'y-axis'}?`,
        options,
        correctIndex,
        explanation: `Perpendicular distance from the ${askXAxis ? 'x-axis is |y-coordinate|' : 'y-axis is |x-coordinate|'} = ${ans} units (distance is always non-negative).`,
        conceptHint: 'Distance from x-axis = |y|; distance from y-axis = |x|.',
      };
    },
  },
  {
    id: 'mat-coord-2',
    subject: 'Mathematics',
    chapter: 'Coordinate Geometry & Linear Equations',
    topicTag: 'Area Enclosed by Lines',
    tier: 4,
    build: (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      const c = a * b * rng.int(1, 3);
      const xInt = c / a;
      const yInt = c / b;
      const area = (xInt * yInt) / 2;
      const { options, correctIndex } = buildDistinctOptions(
        `${area} sq. units`,
        [`${xInt * yInt} sq. units`, `${area + a} sq. units`, `${xInt + yInt} sq. units`],
        rng
      );
      return {
        paramKey: `${a}-${b}-${c}`,
        prompt: `Find the area of the triangle formed by the line ${a}x + ${b}y = ${c} with the coordinate axes.`,
        options,
        correctIndex,
        explanation: `x-intercept (y=0) is ${xInt}; y-intercept (x=0) is ${yInt}. Area = ½ × ${xInt} × ${yInt} = ${area} sq. units.`,
        conceptHint: 'Find both intercepts by setting x = 0 and y = 0, then compute ½ × base × height.',
      };
    },
  },
  {
    id: 'mat-geo-1',
    subject: 'Mathematics',
    chapter: 'Lines, Angles, Triangles & Circles',
    topicTag: 'Parallel Transversal',
    tier: 2,
    build: (rng) => {
      const x = rng.int(12, 26);
      const a = rng.int(2, 4);
      const b = rng.int(2, 5);
      // Co-interior angles: (ax + c) + (bx + d) = 180
      const angle1 = a * x + 10;
      const angle2 = 180 - angle1;
      const const2 = angle2 - b * x;
      const larger = Math.max(angle1, angle2);
      const { options, correctIndex } = buildDistinctOptions(
        `${larger}°`,
        [`${180 - larger}°`, `${x}°`, `${larger - 12}°`],
        rng
      );
      const sign2 = const2 >= 0 ? `+ ${const2}` : `- ${Math.abs(const2)}`;
      return {
        paramKey: `${x}-${a}-${b}`,
        prompt: `Two co-interior angles formed by a transversal intersecting two parallel lines are (${a}x + 10)° and (${b}x ${sign2})°. Find the larger angle.`,
        options,
        correctIndex,
        explanation: `Co-interior angles are supplementary: (${a}x + 10) + (${b}x ${sign2}) = 180 ⇒ x = ${x}. The two angles are ${angle1}° and ${angle2}°, so the larger angle is ${larger}°.`,
        conceptHint: 'Interior angles on the same side of a transversal sum to 180°.',
      };
    },
  },
  {
    id: 'mat-geo-2',
    subject: 'Mathematics',
    chapter: 'Lines, Angles, Triangles & Circles',
    topicTag: 'Angle Bisectors in Triangle',
    tier: 3,
    build: (rng) => {
      const A = rng.int(22, 56) * 2;
      const BIC = 90 + A / 2;
      const { options, correctIndex } = buildDistinctOptions(
        `${BIC}°`,
        [`${180 - A}°`, `${90 - A / 2}°`, `${90 + A}°`],
        rng
      );
      return {
        paramKey: `${A}`,
        prompt: `In ΔABC, ∠A = ${A}°. The internal bisectors of ∠B and ∠C intersect at point I. Find ∠BIC.`,
        options,
        correctIndex,
        explanation: `Using the incenter angle formula ∠BIC = 90° + ∠A/2 = 90° + ${A / 2}° = ${BIC}°.`,
        conceptHint: 'Internal bisectors of two angles of a triangle meet at 90° + half the third angle.',
      };
    },
  },
  {
    id: 'mat-geo-3',
    subject: 'Mathematics',
    chapter: 'Lines, Angles, Triangles & Circles',
    topicTag: 'Chord & Radius Geometry',
    tier: 5,
    build: (rng) => {
      const k = rng.int(1, 5);
      // Pythagorean triple scaled by k: (3k, 4k, 5k) or (5k, 12k, 13k)
      const useSecond = rng.int(0, 1) === 1;
      const dist = (useSecond ? 5 : 3) * k;
      const halfChord = (useSecond ? 12 : 4) * k;
      const r = (useSecond ? 13 : 5) * k;
      const chord = 2 * halfChord;
      const { options, correctIndex } = buildDistinctOptions(
        `${chord} cm`,
        [`${halfChord} cm`, `${chord + 2 * k} cm`, `${r + halfChord} cm`],
        rng
      );
      return {
        paramKey: `${k}-${useSecond}`,
        prompt: `A circle has radius ${r} cm. Find the length of a chord placed at a perpendicular distance of ${dist} cm from the center.`,
        options,
        correctIndex,
        explanation: `The perpendicular from center bisects the chord. Half-chord = √(${r}² - ${dist}²) = √(${r * r - dist * dist}) = ${halfChord} cm. Total chord length = 2 × ${halfChord} = ${chord} cm.`,
        conceptHint: 'Apply Pythagoras theorem to radius, perpendicular distance, and half-chord.',
      };
    },
  },
  {
    id: 'mat-men-1',
    subject: 'Mathematics',
    chapter: "Heron's Formula & Surface Areas / Volumes",
    topicTag: "Heron's Formula",
    tier: 3,
    build: (rng) => {
      const k = rng.int(2, 6);
      // 13k, 14k, 15k triangle -> s = 21k, area = 84 k^2
      const a = 13 * k;
      const b = 14 * k;
      const c = 15 * k;
      const area = 84 * k * k;
      const { options, correctIndex } = buildDistinctOptions(
        `${area} cm²`,
        [`${42 * k * k} cm²`, `${96 * k * k} cm²`, `${area + 12 * k} cm²`],
        rng
      );
      return {
        paramKey: `${k}`,
        prompt: `Find the area of a triangle whose sides are ${a} cm, ${b} cm, and ${c} cm.`,
        options,
        correctIndex,
        explanation: `Semi-perimeter s = (${a} + ${b} + ${c})/2 = ${21 * k} cm. Area = √(${21 * k} × ${8 * k} × ${7 * k} × ${6 * k}) = ${area} cm².`,
        conceptHint: "Heron's formula: Area = √(s(s - a)(s - b)(s - c)).",
      };
    },
  },
  {
    id: 'mat-men-2',
    subject: 'Mathematics',
    chapter: "Heron's Formula & Surface Areas / Volumes",
    topicTag: 'Cone & Sphere Conversion',
    tier: 5,
    build: (rng) => {
      const r = rng.int(2, 6);
      const n = rng.int(2, 4);
      // Cone of radius r and height h = 4 * r * n melted into spheres of radius r: V_cone = 1/3 pi r^2 (4rn) = n * (4/3 pi r^3)
      const h = 4 * r * n;
      const { options, correctIndex } = buildDistinctOptions(
        `${n}`,
        [`${n * 2}`, `${n + 2}`, `${n * 3}`],
        rng
      );
      return {
        paramKey: `${r}-${n}`,
        prompt: `A solid metallic cone of base radius ${r} cm and height ${h} cm is melted and recast into identical solid spheres of radius ${r} cm. How many spheres are formed?`,
        options,
        correctIndex,
        explanation: `Number of spheres = V_cone / V_sphere = (⅓πr²h) / (⁴⁄₃πr³) = h / (4r) = ${h} / ${4 * r} = ${n}.`,
        conceptHint: 'Total volume stays conserved during melting and recasting.',
      };
    },
  },
  {
    id: 'mat-stat-1',
    subject: 'Mathematics',
    chapter: 'Statistics & Probability',
    topicTag: 'Mean Adjustment',
    tier: 2,
    build: (rng) => {
      const n = rng.int(5, 10);
      const oldMean = rng.int(18, 36);
      const delta = rng.int(2, 7);
      const newVal = oldMean + (n + 1) * delta;
      const newMean = oldMean + delta;
      const { options, correctIndex } = buildDistinctOptions(
        `${newMean}`,
        [`${oldMean + delta * 2}`, `${newMean - 1}`, `${Math.round((oldMean + newVal) / 2)}`],
        rng
      );
      return {
        paramKey: `${n}-${oldMean}-${delta}`,
        prompt: `The mean of ${n} observations is ${oldMean}. If one new observation ${newVal} is included, what is the new mean?`,
        options,
        correctIndex,
        explanation: `Initial sum = ${n} × ${oldMean} = ${n * oldMean}. New sum = ${n * oldMean + newVal}. Dividing by ${n + 1} gives ${newMean}.`,
        conceptHint: 'New Mean = (Old Sum + Added Value) / (n + 1).',
      };
    },
  },
  {
    id: 'mat-stat-2',
    subject: 'Mathematics',
    chapter: 'Statistics & Probability',
    topicTag: 'Empirical Probability',
    tier: 4,
    build: (rng) => {
      const red = rng.int(4, 9);
      const blue = rng.int(3, 8);
      const green = rng.int(3, 7);
      const total = red + blue + green;
      const fav = red + green; // not blue
      const g = gcd(fav, total);
      const p = fav / g;
      const q = total / g;
      const { options, correctIndex } = buildDistinctOptions(
        `${p}/${q}`,
        [`${blue}/${total}`, `${red}/${total}`, `${p}/${q + 1}`],
        rng
      );
      return {
        paramKey: `${red}-${blue}-${green}`,
        prompt: `A bag contains ${red} red, ${blue} blue, and ${green} green marbles. One marble is drawn at random. Find the probability that it is NOT blue.`,
        options,
        correctIndex,
        explanation: `Total marbles = ${total}. Non-blue marbles = ${red} + ${green} = ${fav}. Probability = ${fav}/${total} = ${p}/${q}.`,
        conceptHint: 'P(not E) = 1 - P(E) = (Favorable outcomes) / (Total outcomes).',
      };
    },
  },

  // ==================== PHYSICS ====================
  {
    id: 'phy-mot-1',
    subject: 'Physics',
    chapter: 'Motion & Kinematics',
    topicTag: 'Average Speed',
    tier: 1,
    build: (rng) => {
      const v1 = rng.pick([20, 30, 40, 60]);
      const v2 = rng.pick([30, 45, 60, 80, 90]);
      const validV2 = v2 === v1 ? v2 + 20 : v2;
      const num = 2 * v1 * validV2;
      const den = v1 + validV2;
      const avg = (num / den).toFixed(1).replace(/\.0$/, '');
      const arith = ((v1 + validV2) / 2).toFixed(1).replace(/\.0$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${avg} km/h`,
        [`${arith} km/h`, `${Math.min(v1, validV2)} km/h`, `${(num / (den + 10)).toFixed(1)} km/h`],
        rng
      );
      return {
        paramKey: `${v1}-${validV2}`,
        prompt: `A cyclist travels from town A to town B at ${v1} km/h and returns along the same route at ${validV2} km/h. Calculate the average speed for the round trip.`,
        options,
        correctIndex,
        explanation: `For equal distances, average speed is the harmonic mean: 2v₁v₂ / (v₁ + v₂) = (2 × ${v1} × ${validV2}) / (${v1} + ${validV2}) = ${avg} km/h.`,
        conceptHint: 'Never take the simple arithmetic mean when distances are equal; use 2v₁v₂/(v₁ + v₂).',
      };
    },
  },
  {
    id: 'phy-mot-2',
    subject: 'Physics',
    chapter: 'Motion & Kinematics',
    topicTag: 'Uniform Acceleration',
    tier: 2,
    build: (rng) => {
      const u = rng.int(4, 15);
      const a = rng.int(2, 5);
      const t = rng.int(4, 9);
      const s = u * t + 0.5 * a * t * t;
      const { options, correctIndex } = buildDistinctOptions(
        `${s} m`,
        [`${u * t + a * t * t} m`, `${u * t} m`, `${s + a * 2} m`],
        rng
      );
      return {
        paramKey: `${u}-${a}-${t}`,
        prompt: `A car moving with an initial velocity of ${u} m/s accelerates uniformly at ${a} m/s² for ${t} seconds. What distance does it cover in this interval?`,
        options,
        correctIndex,
        explanation: `Using s = ut + ½at²: s = (${u})(${t}) + ½(${a})(${t})² = ${u * t} + ${0.5 * a * t * t} = ${s} m.`,
        conceptHint: 'Second equation of motion: s = ut + ½at².',
      };
    },
  },
  {
    id: 'phy-mot-3',
    subject: 'Physics',
    chapter: 'Motion & Kinematics',
    topicTag: 'nth Second Displacement',
    tier: 5,
    build: (rng) => {
      const a = rng.int(2, 6) * 2; // even so a/2 is integer
      const n = rng.int(4, 9);
      const u = rng.int(2, 10);
      const sn = u + (a / 2) * (2 * n - 1);
      const { options, correctIndex } = buildDistinctOptions(
        `${sn} m`,
        [`${u * n + 0.5 * a * n * n} m`, `${sn + a} m`, `${(a / 2) * (2 * n + 1)} m`],
        rng
      );
      return {
        paramKey: `${u}-${a}-${n}`,
        prompt: `A particle starts with velocity ${u} m/s and moves with uniform acceleration ${a} m/s². Find the distance it covers during the ${n}th second alone.`,
        options,
        correctIndex,
        explanation: `Displacement in nth second is Sₙ = u + (a/2)(2n - 1) = ${u} + (${a / 2})(${2 * n - 1}) = ${sn} m.`,
        conceptHint: 'Sₙ = S(n) - S(n-1) = u + a(n - ½).',
      };
    },
  },
  {
    id: 'phy-for-1',
    subject: 'Physics',
    chapter: 'Force & Laws of Motion',
    topicTag: 'Newton Second Law & Impulse',
    tier: 2,
    build: (rng) => {
      const m = rng.int(3, 12);
      const u = rng.int(4, 10);
      const v = u + rng.int(6, 18);
      const t = rng.int(2, 5);
      const f = (m * (v - u)) / t;
      const fStr = Number.isInteger(f) ? `${f}` : f.toFixed(1);
      const { options, correctIndex } = buildDistinctOptions(
        `${fStr} N`,
        [`${(m * (v + u) / t).toFixed(1).replace(/\.0$/, '')} N`, `${(m * (v - u)).toFixed(0)} N`, `${(Number(fStr) + 4).toFixed(1).replace(/\.0$/, '')} N`],
        rng
      );
      return {
        paramKey: `${m}-${u}-${v}-${t}`,
        prompt: `A net constant force acts on a ${m} kg block for ${t} s, increasing its velocity from ${u} m/s to ${v} m/s. Find the magnitude of the force.`,
        options,
        correctIndex,
        explanation: `F = m(v - u)/t = ${m}(${v} - ${u})/${t} = ${fStr} N.`,
        conceptHint: "Newton's 2nd law states Force = Rate of change of momentum = m(v - u)/t.",
      };
    },
  },
  {
    id: 'phy-for-2',
    subject: 'Physics',
    chapter: 'Force & Laws of Motion',
    topicTag: 'Recoil Velocity',
    tier: 4,
    build: (rng) => {
      const mBulletGrams = rng.pick([20, 25, 40, 50]);
      const vBullet = rng.pick([200, 300, 400, 500]);
      const mGunKg = rng.pick([2, 4, 5]);
      const recoil = ((mBulletGrams / 1000) * vBullet) / mGunKg;
      const rStr = recoil.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${rStr} m/s`,
        [`${(recoil * 10).toFixed(1).replace(/\.0$/, '')} m/s`, `${(recoil / 2).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} m/s`, `${(recoil + 1.5).toFixed(2)} m/s`],
        rng
      );
      return {
        paramKey: `${mBulletGrams}-${vBullet}-${mGunKg}`,
        prompt: `A bullet of mass ${mBulletGrams} g is fired horizontally at ${vBullet} m/s from a rifle of mass ${mGunKg} kg. What is the recoil speed of the rifle?`,
        options,
        correctIndex,
        explanation: `Convert bullet mass: ${mBulletGrams} g = ${mBulletGrams / 1000} kg. By conservation of momentum, m_b v_b = M_g V_g ⇒ V_g = (${mBulletGrams / 1000} × ${vBullet}) / ${mGunKg} = ${rStr} m/s.`,
        conceptHint: 'Convert grams to kilograms first, then equate total initial and final momentum.',
      };
    },
  },
  {
    id: 'phy-grav-1',
    subject: 'Physics',
    chapter: 'Gravitation & Flotation',
    topicTag: 'Inverse Square Law',
    tier: 3,
    build: (rng) => {
      const F = rng.pick([36, 48, 64, 72, 96, 100, 144]);
      const factor = rng.pick([2, 3, 4]);
      const newF = F / (factor * factor);
      const ans = Number.isInteger(newF) ? `${newF} N` : `${newF.toFixed(2)} N`;
      const { options, correctIndex } = buildDistinctOptions(
        ans,
        [`${(F / factor).toFixed(1).replace(/\.0$/, '')} N`, `${F * factor * factor} N`, `${F * factor} N`],
        rng
      );
      return {
        paramKey: `${F}-${factor}`,
        prompt: `The gravitational force between two point masses is ${F} N. If the separation between them is increased to ${factor} times the original distance, what is the new force?`,
        options,
        correctIndex,
        explanation: `F ∝ 1/r². Increasing distance by ${factor}× scales the force by 1/${factor}² = 1/${factor * factor}, giving ${F}/${factor * factor} = ${ans}.`,
        conceptHint: 'Gravitational force obeys the inverse square law with respect to separation.',
      };
    },
  },
  {
    id: 'phy-grav-2',
    subject: 'Physics',
    chapter: 'Gravitation & Flotation',
    topicTag: 'Archimedes Buoyancy',
    tier: 5,
    build: (rng) => {
      const wAir = rng.int(12, 30) * 2;
      const wWater = wAir - rng.int(3, 8) * 2;
      const loss = wAir - wWater;
      const rd = (wAir / loss).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        rd,
        [`${(wWater / loss).toFixed(2)}`, `${(loss / wAir).toFixed(2)}`, `${(wAir / wWater).toFixed(2)}`],
        rng
      );
      return {
        paramKey: `${wAir}-${wWater}`,
        prompt: `A solid metal block weighs ${wAir} N in air and ${wWater} N when completely immersed in pure water. Calculate its relative density.`,
        options,
        correctIndex,
        explanation: `Apparent loss of weight (upthrust) = ${wAir} - ${wWater} = ${loss} N. Relative density = (Weight in air) / (Loss of weight in water) = ${wAir} / ${loss} = ${rd}.`,
        conceptHint: 'Relative Density = W_air / (W_air - W_water).',
      };
    },
  },
  {
    id: 'phy-we-1',
    subject: 'Physics',
    chapter: 'Work, Energy & Power',
    topicTag: 'Kinetic Energy & Momentum',
    tier: 4,
    build: (rng) => {
      const pPct = rng.pick([10, 20, 50, 100]);
      const mult = 1 + pPct / 100;
      const kePct = Math.round((mult * mult - 1) * 100);
      const { options, correctIndex } = buildDistinctOptions(
        `${kePct}%`,
        [`${pPct}%`, `${pPct * 2}%`, `${kePct + 15}%`],
        rng
      );
      return {
        paramKey: `${pPct}`,
        prompt: `If the linear momentum of a moving body increases by ${pPct}%, by what percentage does its kinetic energy increase?`,
        options,
        correctIndex,
        explanation: `Since KE = p²/(2m), KE ∝ p². When p becomes ${mult}p, KE becomes ${mult * mult}× = ${(mult * mult * 100).toFixed(0)}%, an increase of ${kePct}%.`,
        conceptHint: 'Relate Kinetic Energy and momentum via KE = p² / (2m).',
      };
    },
  },
  {
    id: 'phy-we-2',
    subject: 'Physics',
    chapter: 'Work, Energy & Power',
    topicTag: 'Mechanical Power',
    tier: 2,
    build: (rng) => {
      const m = rng.int(40, 80);
      const h = rng.int(5, 15);
      const t = rng.pick([4, 5, 8, 10]);
      const g = 10;
      const power = (m * g * h) / t;
      const { options, correctIndex } = buildDistinctOptions(
        `${power} W`,
        [`${m * g * h} W`, `${power * 2} W`, `${(power / 2).toFixed(0)} W`],
        rng
      );
      return {
        paramKey: `${m}-${h}-${t}`,
        prompt: `A pump lifts ${m} kg of water to an overhead tank ${h} m high in ${t} seconds. Taking g = 10 m/s², find the useful power output.`,
        options,
        correctIndex,
        explanation: `Work done W = mgh = ${m} × 10 × ${h} = ${m * g * h} J. Power P = W/t = ${m * g * h}/${t} = ${power} W.`,
        conceptHint: 'Power = Work Done / Time = mgh / t.',
      };
    },
  },
  {
    id: 'phy-snd-1',
    subject: 'Physics',
    chapter: 'Sound & Wave Mechanics',
    topicTag: 'SONAR Echo Depth',
    tier: 3,
    build: (rng) => {
      const v = rng.pick([1480, 1500, 1520, 1540]);
      const t = rng.pick([1.2, 1.6, 2.0, 2.4, 3.0, 3.6]);
      const depth = (v * t) / 2;
      const { options, correctIndex } = buildDistinctOptions(
        `${depth} m`,
        [`${v * t} m`, `${depth / 2} m`, `${depth + 150} m`],
        rng
      );
      return {
        paramKey: `${v}-${t}`,
        prompt: `A ship's SONAR emits an ultrasonic pulse that returns from the seabed after ${t} s. If sound travels at ${v} m/s in seawater, find the seabed depth.`,
        options,
        correctIndex,
        explanation: `The pulse covers 2d in ${t} s. Thus depth d = (v × t)/2 = (${v} × ${t})/2 = ${depth} m.`,
        conceptHint: 'Echo/SONAR distance covers down-and-back (2d), so divide v × t by 2.',
      };
    },
  },
];
