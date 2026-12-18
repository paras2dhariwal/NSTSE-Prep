import { buildDistinctOptions, SeededRNG } from './prng';
import { QuestionTemplate } from './templatesMathPhysics';

/**
 * Class 9th NSTSE Higher-Order Question Templates (Medium -> Hard -> Complex -> Critical -> Super Critical).
 * Strictly Class 9 NCERT + NSTSE Olympiad syllabus across all 5 subjects.
 */
export const HIGHER_ORDER_TEMPLATES: QuestionTemplate[] = [
  // ==================== MATHEMATICS (CLASS 9) ====================
  {
    id: 'mat-ns-5',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Surd Comparison & Value',
    tier: 3,
    build: (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 5);
      // Compare (a + b√2) vs integer or find (a + √b)² + (a - √b)² = 2(a² + b)
      const val = 2 * (a * a + b);
      const { options, correctIndex } = buildDistinctOptions(
        `${val}`,
        [`${a * a + b}`, `${val + 4 * a}`, `${2 * (a * a - b)}`],
        rng
      );
      return {
        paramKey: `${a}-${b}`,
        prompt: `If p = ${a} + √${b} and q = ${a} - √${b}, find the exact value of p² + q².`,
        options,
        correctIndex,
        explanation: `p² + q² = (${a} + √${b})² + (${a} - √${b})² = 2(${a}² + ${b}) = 2(${a * a + b}) = ${val}.`,
        conceptHint: 'Use (x + y)² + (x - y)² = 2(x² + y²) so the irrational cross-terms cancel.',
      };
    },
  },
  {
    id: 'mat-ns-6',
    subject: 'Mathematics',
    chapter: 'Number Systems & Surds',
    topicTag: 'Telescoping Surd Sum',
    tier: 5,
    build: (rng) => {
      const start = rng.pick([1, 4, 9]);
      const span = rng.pick([3, 5, 7, 12, 15]);
      // Sum from k = start to start + span - 1 of 1/(√k + √(k+1)) = √(start+span) - √start
      const end = start + span;
      // Pick end as a perfect square whenever possible, or build exact perfect-square endpoints:
      const m = rng.int(1, 4);
      const n = rng.int(m + 2, m + 7);
      const sA = m * m;
      const sB = n * n;
      const ans = n - m;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${n + m}`, `${ans + 1}`, `${sB - sA}`],
        rng
      );
      return {
        paramKey: `${sA}-${sB}-${start}-${span}`,
        prompt: `Evaluate the telescoping surd series: 1/(√${sA} + √${sA + 1}) + 1/(√${sA + 1} + √${sA + 2}) + ... + 1/(√${sB - 1} + √${sB}).`,
        options,
        correctIndex,
        explanation: `Rationalizing each term gives (√(k+1) - √k). All middle terms cancel, leaving √${sB} - √${sA} = ${n} - ${m} = ${ans}.`,
        conceptHint: '1 / (√k + √(k+1)) = √(k+1) - √k.',
      };
    },
  },
  {
    id: 'mat-poly-4',
    subject: 'Mathematics',
    chapter: 'Polynomials & Identities',
    topicTag: 'Two-Condition Factor & Remainder',
    tier: 4,
    build: (rng) => {
      // P(x) = x^3 + a x^2 + b x + 6 divisible by (x - 1) and leaves remainder R when divided by (x + 1)
      const a = rng.int(1, 8);
      const b = rng.int(-6, 6);
      // P(1) = 1 + a + b + 6 = 7 + a + b -> enforce P(1) = r1, P(-1) = r2
      const r1 = 1 + a + b + 6;
      const r2 = -1 + a - b + 6;
      const sumAB = a + b;
      const { options, correctIndex } = buildDistinctOptions(
        `${sumAB}`,
        [`${a - b}`, `${sumAB + 2}`, `${sumAB - 3}`],
        rng
      );
      return {
        paramKey: `${a}-${b}`,
        prompt: `The polynomial P(x) = x³ + ax² + bx + 6 leaves remainder ${r1} when divided by (x - 1) and remainder ${r2} when divided by (x + 1). What is the value of (a + b)?`,
        options,
        correctIndex,
        explanation: `By Remainder Theorem, P(1) = 1 + a + b + 6 = ${r1}, so a + b = ${r1} - 7 = ${sumAB}.`,
        conceptHint: 'Substitute x = 1 directly into P(x) to isolate (a + b).',
      };
    },
  },
  {
    id: 'mat-poly-5',
    subject: 'Mathematics',
    chapter: 'Polynomials & Identities',
    topicTag: 'Fourth-Power Reciprocal Identity',
    tier: 5,
    build: (rng) => {
      const k = rng.int(3, 8);
      const sq = k * k + 2;
      const fourth = sq * sq - 2;
      const { options, correctIndex } = buildDistinctOptions(
        `${fourth}`,
        [`${sq * sq}`, `${fourth + 4}`, `${(k * k - 2) * (k * k - 2) - 2}`],
        rng
      );
      return {
        paramKey: `${k}`,
        prompt: `If x - 1/x = ${k}, calculate the exact value of x⁴ + 1/x⁴.`,
        options,
        correctIndex,
        explanation: `Squaring both sides gives x² + 1/x² = ${k}² + 2 = ${sq}. Squaring again gives x⁴ + 1/x⁴ = ${sq}² - 2 = ${fourth}.`,
        conceptHint: 'First find x² + 1/x² = (x - 1/x)² + 2, then square once more and subtract 2.',
      };
    },
  },
  {
    id: 'mat-geo-4',
    subject: 'Mathematics',
    chapter: 'Lines, Angles, Triangles & Circles',
    topicTag: 'Cyclic Quadrilateral Angles',
    tier: 4,
    build: (rng) => {
      const x = rng.int(18, 35);
      const a = rng.int(2, 4);
      const angA = a * x;
      const angC = 180 - angA;
      const diff = Math.abs(angA - angC);
      const { options, correctIndex } = buildDistinctOptions(
        `${angC}°`,
        [`${angA}°`, `${90 - Math.floor(x / 2)}°`, `${diff}°`],
        rng
      );
      return {
        paramKey: `${x}-${a}`,
        prompt: `In a cyclic quadrilateral ABCD, ∠A = ${angA}° and ∠B = ${x + 32}°. Find the measure of the opposite angle ∠C.`,
        options,
        correctIndex,
        explanation: `Opposite angles of a cyclic quadrilateral sum to 180°. Thus ∠C = 180° - ${angA}° = ${angC}°.`,
        conceptHint: 'In any cyclic quadrilateral, ∠A + ∠C = 180° and ∠B + ∠D = 180°.',
      };
    },
  },
  {
    id: 'mat-men-3',
    subject: 'Mathematics',
    chapter: "Heron's Formula & Surface Areas / Volumes",
    topicTag: 'Ratio Sides Heron Area',
    tier: 4,
    build: (rng) => {
      const k = rng.int(2, 6);
      // Sides in ratio 5 : 12 : 13 -> perimeter = 30k, area = 30 k²
      const perim = 30 * k;
      const area = 30 * k * k;
      const { options, correctIndex } = buildDistinctOptions(
        `${area} m²`,
        [`${60 * k * k} m²`, `${15 * k * k} m²`, `${area + 18 * k} m²`],
        rng
      );
      return {
        paramKey: `${k}`,
        prompt: `The sides of a triangular park are in the ratio 5 : 12 : 13 and its perimeter is ${perim} m. Find the area of the park.`,
        options,
        correctIndex,
        explanation: `Sides are ${5 * k} m, ${12 * k} m, and ${13 * k} m. Semi-perimeter s = ${15 * k} m. By Heron's formula (or ½ × ${5 * k} × ${12 * k} since 5:12:13 is right-angled), Area = ${area} m².`,
        conceptHint: 'First find each side from perimeter = (5 + 12 + 13)x, then apply Heron’s formula.',
      };
    },
  },

  // ==================== PHYSICS (CLASS 9) ====================
  {
    id: 'phy-mot-4',
    subject: 'Physics',
    chapter: 'Motion & Kinematics',
    topicTag: 'Two-Stage Velocity-Time Displacement',
    tier: 4,
    build: (rng) => {
      const a = rng.int(2, 5);
      const t1 = rng.int(4, 8);
      const t2 = rng.int(5, 12);
      const vmax = a * t1;
      // Stage 1: 0 to vmax in t1 -> 0.5 * a * t1^2; Stage 2: constant vmax for t2 -> vmax * t2
      const dist = 0.5 * a * t1 * t1 + vmax * t2;
      const { options, correctIndex } = buildDistinctOptions(
        `${dist} m`,
        [`${vmax * (t1 + t2)} m`, `${0.5 * a * t1 * t1} m`, `${dist + vmax} m`],
        rng
      );
      return {
        paramKey: `${a}-${t1}-${t2}`,
        prompt: `A train starts from rest, accelerates uniformly at ${a} m/s² for ${t1} s, and then maintains its acquired velocity for another ${t2} s. Find the total distance covered.`,
        options,
        correctIndex,
        explanation: `Stage 1 distance = ½ × ${a} × ${t1}² = ${0.5 * a * t1 * t1} m. Peak speed = ${a} × ${t1} = ${vmax} m/s. Stage 2 distance = ${vmax} × ${t2} = ${vmax * t2} m. Total = ${dist} m.`,
        conceptHint: 'Split multi-stage motion into separate intervals and sum the areas under the v-t graph.',
      };
    },
  },
  {
    id: 'phy-for-3',
    subject: 'Physics',
    chapter: 'Force & Laws of Motion',
    topicTag: 'Retarding Force in Block',
    tier: 4,
    build: (rng) => {
      const mGrams = rng.pick([20, 40, 50, 100]);
      const u = rng.pick([40, 60, 80, 100]);
      const sCm = rng.pick([10, 20, 25, 40]);
      const mKg = mGrams / 1000;
      const sM = sCm / 100;
      const a = (u * u) / (2 * sM);
      const force = Math.round(mKg * a);
      const { options, correctIndex } = buildDistinctOptions(
        `${force} N`,
        [`${force * 2} N`, `${Math.max(5, Math.round(force / 10))} N`, `${force + 40} N`],
        rng
      );
      return {
        paramKey: `${mGrams}-${u}-${sCm}`,
        prompt: `A ${mGrams} g bullet moving horizontally at ${u} m/s penetrates ${sCm} cm into a fixed wooden block before coming to rest. Find the average resistive force offered by the block.`,
        options,
        correctIndex,
        explanation: `Convert units: m = ${mKg} kg, s = ${sM} m. Retardation a = u²/(2s) = ${u * u}/(2 × ${sM}) = ${a} m/s². Force F = m × a = ${mKg} × ${a} = ${force} N.`,
        conceptHint: 'Use v² - u² = 2as (or Work-Energy theorem F·s = ½mu²) in SI units (kg, m, s).',
      };
    },
  },
  {
    id: 'phy-grav-3',
    subject: 'Physics',
    chapter: 'Gravitation & Flotation',
    topicTag: 'Planetary Gravity Scaling',
    tier: 5,
    build: (rng) => {
      const massMult = rng.pick([2, 3, 4, 8]);
      const radMult = rng.pick([2, 3]);
      const gEarth = 10;
      const gPlanet = (gEarth * massMult) / (radMult * radMult);
      const gStr = Number.isInteger(gPlanet) ? `${gPlanet}` : gPlanet.toFixed(1);
      const { options, correctIndex } = buildDistinctOptions(
        `${gStr} m/s²`,
        [`${((gEarth * massMult) / radMult).toFixed(1).replace(/\.0$/, '')} m/s²`, `${gEarth * massMult * radMult} m/s²`, `${(gEarth / (massMult * radMult)).toFixed(1)} m/s²`],
        rng
      );
      return {
        paramKey: `${massMult}-${radMult}`,
        prompt: `A newly discovered exoplanet has ${massMult} times the mass of Earth and ${radMult} times Earth's radius. Taking g on Earth = 10 m/s², find the acceleration due to gravity on this exoplanet's surface.`,
        options,
        correctIndex,
        explanation: `Since g = GM/R², g' = g × (M'/M) × (R/R')² = 10 × ${massMult} / ${radMult}² = ${gStr} m/s².`,
        conceptHint: 'Compare g using proportionality g ∝ M / R².',
      };
    },
  },
  {
    id: 'phy-snd-5',
    subject: 'Physics',
    chapter: 'Sound & Wave Mechanics',
    topicTag: 'Two-Cliff Echo Separation',
    tier: 5,
    build: (rng) => {
      const v = rng.pick([330, 340, 350]);
      const t1 = rng.pick([1.2, 1.6, 2.0, 2.4]);
      const t2 = t1 + rng.pick([0.8, 1.2, 1.6, 2.0]);
      const dist = Math.round((v * (t1 + t2)) / 2);
      const { options, correctIndex } = buildDistinctOptions(
        `${dist} m`,
        [`${Math.round(v * (t1 + t2))} m`, `${Math.round((v * (t2 - t1)) / 2)} m`, `${dist + v} m`],
        rng
      );
      return {
        paramKey: `${v}-${t1}-${t2}`,
        prompt: `A hiker standing between two vertical cliffs fires a starter pistol and hears two distinct echoes after ${t1} s and ${t2} s. If speed of sound is ${v} m/s, find the distance between the two cliffs.`,
        options,
        correctIndex,
        explanation: `Distance to cliff 1 = vt₁/2; distance to cliff 2 = vt₂/2. Total separation = v(t₁ + t₂)/2 = ${v} × ${(t1 + t2).toFixed(1)} / 2 = ${dist} m.`,
        conceptHint: 'Sum the two individual cliff distances: d = v(t₁ + t₂)/2.',
      };
    },
  },

  // ==================== CHEMISTRY (CLASS 9) ====================
  {
    id: 'chem-pure-4',
    subject: 'Chemistry',
    chapter: 'Is Matter Around Us Pure',
    topicTag: 'Solubility & Cooling Precipitation',
    tier: 4,
    build: (rng) => {
      const solHot = rng.int(55, 95);
      const solCold = rng.int(18, 40);
      const waterFactor = rng.pick([1, 2, 3]); // water = 100 * factor g
      const waterMass = 100 * waterFactor;
      const precipitated = (solHot - solCold) * waterFactor;
      const { options, correctIndex } = buildDistinctOptions(
        `${precipitated} g`,
        [`${solHot * waterFactor} g`, `${solCold * waterFactor} g`, `${precipitated + 15} g`],
        rng
      );
      return {
        paramKey: `${solHot}-${solCold}-${waterFactor}`,
        prompt: `The solubility of potassium nitrate in water is ${solHot} g per 100 g water at 60°C and ${solCold} g per 100 g water at 20°C. How many grams of solute crystallize out when a saturated solution containing ${waterMass} g of water is cooled from 60°C to 20°C?`,
        options,
        correctIndex,
        explanation: `Per 100 g water, (${solHot} - ${solCold}) = ${solHot - solCold} g precipitates. For ${waterMass} g water (${waterFactor}×), mass crystallized = ${precipitated} g.`,
        conceptHint: 'Subtract cold solubility from hot solubility, then scale by (water mass / 100 g).',
      };
    },
  },
  {
    id: 'chem-atom-4',
    subject: 'Chemistry',
    chapter: 'Atoms & Molecules (Mole Concept)',
    topicTag: 'Element Mass Percentage',
    tier: 3,
    build: (rng) => {
      const comp = rng.pick([
        { name: 'CaCO₃ (M = 100 u)', elem: 'Calcium', pct: 40 },
        { name: 'NH₄NO₃ (M = 80 u)', elem: 'Nitrogen', pct: 35 },
        { name: 'CO(NH₂)₂ Urea (M = 60 u)', elem: 'Oxygen', pct: 26.7 },
        { name: 'MgO (M = 40 u)', elem: 'Magnesium', pct: 60 },
        { name: 'SO₂ (M = 64 u)', elem: 'Sulfur', pct: 50 },
      ]);
      const sampleG = rng.pick([20, 40, 50, 80, 120, 200]);
      const elemMass = ((sampleG * comp.pct) / 100).toFixed(1).replace(/\.0$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${elemMass} g`,
        [`${(sampleG - Number(elemMass)).toFixed(1).replace(/\.0$/, '')} g`, `${(Number(elemMass) * 2).toFixed(1).replace(/\.0$/, '')} g`, `${(sampleG * 0.25).toFixed(1).replace(/\.0$/, '')} g`],
        rng
      );
      return {
        paramKey: `${comp.elem}-${sampleG}`,
        prompt: `In pure ${comp.name}, ${comp.elem} makes up ${comp.pct}% by mass. How many grams of ${comp.elem} are present in a ${sampleG} g pure sample?`,
        options,
        correctIndex,
        explanation: `Mass of ${comp.elem} = (${comp.pct}/100) × ${sampleG} g = ${elemMass} g.`,
        conceptHint: 'Element mass = (% composition / 100) × total compound mass.',
      };
    },
  },
  {
    id: 'chem-str-4',
    subject: 'Chemistry',
    chapter: 'Structure of the Atom',
    topicTag: 'Isobars & Isotones Analysis',
    tier: 4,
    build: (rng) => {
      const nCount = rng.int(12, 22);
      const z1 = rng.int(10, 18);
      const z2 = z1 + rng.int(2, 4);
      const a1 = z1 + nCount;
      const a2 = z2 + nCount;
      const { options, correctIndex } = buildDistinctOptions(
        `${nCount} neutrons (Isotones)`,
        [`${z1} protons (Isotopes)`, `${a1} nucleons (Isobars)`, `${z2} electrons (Isoelectronic)`],
        rng
      );
      return {
        paramKey: `${nCount}-${z1}-${z2}`,
        prompt: `Two neutral atoms X (Z = ${z1}, A = ${a1}) and Y (Z = ${z2}, A = ${a2}) belong to different elements. Which nuclear property do X and Y share identically?`,
        options,
        correctIndex,
        explanation: `Neutrons in X = ${a1} - ${z1} = ${nCount}. Neutrons in Y = ${a2} - ${z2} = ${nCount}. Equal neutron counts with different Z define isotones.`,
        conceptHint: 'Compute Neutrons = A - Z for both atoms.',
      };
    },
  },

  // ==================== BIOLOGY (CLASS 9) ====================
  {
    id: 'bio-cell-5',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Mitotic Exponential Division',
    tier: 4,
    build: (rng) => {
      const gens = rng.int(3, 8);
      const initialCells = rng.pick([1, 2, 3, 5]);
      const finalCells = initialCells * Math.pow(2, gens);
      const { options, correctIndex } = buildDistinctOptions(
        `${finalCells} cells`,
        [`${initialCells * gens * 2} cells`, `${initialCells * Math.pow(2, gens - 1)} cells`, `${finalCells * 2} cells`],
        rng
      );
      return {
        paramKey: `${initialCells}-${gens}`,
        prompt: `A meristematic plant tissue culture begins with ${initialCells} diploid cell(s), and every cell completes ${gens} consecutive cycles of mitosis. How many cells exist at the end?`,
        options,
        correctIndex,
        explanation: `Each mitotic cycle doubles the cell count. After ${gens} cycles: ${initialCells} × 2^${gens} = ${finalCells} cells.`,
        conceptHint: 'Mitosis produces 2 daughter cells per parent cell: N_final = N_initial × 2^cycles.',
      };
    },
  },
  {
    id: 'bio-cell-6',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Quantitative Osmosis Mass Gain',
    tier: 5,
    build: (rng) => {
      const startMass = rng.pick([10, 15, 20, 25, 40]);
      const gainPct = rng.pick([10, 15, 20, 25]);
      const finalMass = (startMass * (1 + gainPct / 100)).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${finalMass} g (hypotonic endosmosis)`,
        [`${(startMass * (1 - gainPct / 100)).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} g (hypertonic exosmosis)`, `${startMass} g (isotonic)`, `${(startMass + gainPct).toFixed(1).replace(/\.0$/, '')} g (plasmolysis)`],
        rng
      );
      return {
        paramKey: `${startMass}-${gainPct}`,
        prompt: `A deshelled egg initially weighing ${startMass} g gains ${gainPct}% in mass after immersion in solution X for 3 hours. What is its final mass and the nature of solution X?`,
        options,
        correctIndex,
        explanation: `Mass gain means water entered via endosmosis, so solution X is hypotonic. Final mass = ${startMass} × (1 + ${gainPct}/100) = ${finalMass} g.`,
        conceptHint: 'Endosmosis (water entry) happens in a hypotonic external solution.',
      };
    },
  },
  {
    id: 'bio-res-2',
    subject: 'Biology',
    chapter: 'Natural Resources & Food Improvement',
    topicTag: 'Macronutrients vs Micronutrients',
    tier: 3,
    build: (rng) => {
      const pair = rng.pick([
        { q: 'Which trio consists strictly of soil macronutrients required in large quantities by crop plants?', a: 'Nitrogen, Phosphorus, Potassium (NPK)', w: ['Iron, Zinc, Boron', 'Manganese, Copper, Chlorine', 'Zinc, Molybdenum, Calcium'] },
        { q: 'Which set consists strictly of crop micronutrients needed only in trace amounts?', a: 'Iron, Manganese, Boron, Zinc', w: ['Nitrogen, Calcium, Sulfur', 'Magnesium, Potassium, Phosphorus', 'Carbon, Oxygen, Nitrogen'] },
        { q: 'Crossing two genetically distinct crop varieties (e.g., high-yield with disease-resistant) is termed:', a: 'Hybridization', w: ['Vermicomposting', 'Biomagnification', 'Eutrophication'] },
      ]);
      const { options, correctIndex } = buildDistinctOptions(pair.a, pair.w, rng);
      return {
        paramKey: pair.a.slice(0, 18),
        prompt: pair.q,
        options,
        correctIndex,
        explanation: `${pair.a} matches the Class 9 Crop Production & Improvement framework.`,
        conceptHint: 'Macronutrients (N, P, K, Ca, Mg, S) vs Micronutrients (Fe, Mn, B, Zn, Cu, Mo, Cl).',
      };
    },
  },

  // ==================== CRITICAL THINKING (CLASS 9) ====================
  {
    id: 'ct-log-4',
    subject: 'Critical Thinking',
    chapter: 'Syllogisms, Blood Relations & Direction',
    topicTag: 'Coded Arithmetic Operators',
    tier: 3,
    build: (rng) => {
      const a = rng.int(4, 12);
      const b = rng.int(2, 6);
      const c = rng.int(3, 9);
      const d = rng.int(2, 5);
      // Define: P means ×, Q means +, R means -
      // Evaluate a P b Q c R d = a*b + c - d
      const ans = a * b + c - d;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${a + b * c - d}`, `${(a + b) * c - d}`, `${ans + 6}`],
        rng
      );
      return {
        paramKey: `${a}-${b}-${c}-${d}`,
        prompt: `If "P" denotes multiplication (×), "Q" denotes addition (+), and "R" denotes subtraction (-), evaluate: ${a} P ${b} Q ${c} R ${d}.`,
        options,
        correctIndex,
        explanation: `Substitute operators and follow BODMAS: (${a} × ${b}) + ${c} - ${d} = ${a * b} + ${c} - ${d} = ${ans}.`,
        conceptHint: 'Replace symbols first, then apply multiplication before addition/subtraction.',
      };
    },
  },
  {
    id: 'ct-spa-3',
    subject: 'Critical Thinking',
    chapter: 'Spatial, Clock & Cube Reasoning',
    topicTag: 'One-Face Painted Cube Count',
    tier: 4,
    build: (rng) => {
      const n = rng.int(4, 10);
      const oneFace = 6 * (n - 2) * (n - 2);
      const { options, correctIndex } = buildDistinctOptions(
        `${oneFace}`,
        [`${12 * (n - 2)}`, `${Math.pow(n - 2, 3)}`, `${6 * n * n}`],
        rng
      );
      return {
        paramKey: `${n}`,
        prompt: `A large cube of side ${n} cm painted red on every outer face is sliced into ${n * n * n} unit cubes of side 1 cm. How many small cubes have EXACTLY ONE face painted red?`,
        options,
        correctIndex,
        explanation: `Single-face painted cubes sit inside the centers of the 6 faces: 6 × (${n} - 2)² = 6 × ${(n - 2) * (n - 2)} = ${oneFace}.`,
        conceptHint: '1-face painted cubes = 6(n - 2)².',
      };
    },
  },
  {
    id: 'ct-log-5',
    subject: 'Critical Thinking',
    chapter: 'Syllogisms, Blood Relations & Direction',
    topicTag: '3-Set Venn Counting',
    tier: 5,
    build: (rng) => {
      const total = rng.int(45, 80);
      const onlyPhy = rng.int(12, 22);
      const onlyChem = rng.int(10, 18);
      const both = rng.int(5, 12);
      const neither = total - (onlyPhy + onlyChem + both);
      const { options, correctIndex } = buildDistinctOptions(
        `${neither}`,
        [`${total - (onlyPhy + onlyChem)}`, `${both}`, `${neither + both}`],
        rng
      );
      return {
        paramKey: `${total}-${onlyPhy}-${onlyChem}-${both}`,
        prompt: `In a Class 9 Olympiad batch of ${total} students, ${onlyPhy + both} study Physics, ${onlyChem + both} study Chemistry, and ${both} study BOTH subjects. How many students study NEITHER Physics nor Chemistry?`,
        options,
        correctIndex,
        explanation: `At least one subject = (${onlyPhy + both}) + (${onlyChem + both}) - ${both} = ${onlyPhy + onlyChem + both}. Neither = ${total} - ${onlyPhy + onlyChem + both} = ${neither}.`,
        conceptHint: 'n(P ∪ C) = n(P) + n(C) - n(P ∩ C), then subtract from total.',
      };
    },
  },
];
