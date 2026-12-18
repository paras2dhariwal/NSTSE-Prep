import { buildDistinctOptions, SeededRNG } from './prng';
import { QuestionTemplate } from './templatesMathPhysics';

export const EXTRA_CHAPTER_TEMPLATES: QuestionTemplate[] = [
  // Physics - Sound
  {
    id: 'phy-snd-2',
    subject: 'Physics',
    chapter: 'Sound & Wave Mechanics',
    topicTag: 'Wave Speed & Wavelength',
    tier: 1,
    build: (rng) => {
      const f = rng.pick([200, 250, 400, 500, 600, 800, 1000, 1200]);
      const lam = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1.2, 1.5]);
      const v = Math.round(f * lam);
      const { options, correctIndex } = buildDistinctOptions(
        `${v} m/s`,
        [`${Math.round(f / lam)} m/s`, `${v * 2} m/s`, `${Math.max(10, Math.round(v / 2))} m/s`],
        rng
      );
      return {
        paramKey: `${f}-${lam}`,
        prompt: `A tuning fork vibrates at ${f} Hz and produces sound waves of wavelength ${lam} m. Calculate the speed of sound in that medium.`,
        options,
        correctIndex,
        explanation: `Wave speed v = f × λ = ${f} × ${lam} = ${v} m/s.`,
        conceptHint: 'Use the fundamental wave equation v = frequency × wavelength.',
      };
    },
  },
  {
    id: 'phy-snd-3',
    subject: 'Physics',
    chapter: 'Sound & Wave Mechanics',
    topicTag: 'Echo Minimum Distance',
    tier: 4,
    build: (rng) => {
      const v = rng.int(330, 360);
      const minD = ((v * 0.1) / 2).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${minD} m`,
        [`${(v * 0.1).toFixed(1)} m`, `${(Number(minD) / 2).toFixed(2)} m`, `${(Number(minD) + 5).toFixed(1)} m`],
        rng
      );
      return {
        paramKey: `${v}`,
        prompt: `At a certain air temperature, the speed of sound is ${v} m/s. Taking persistence of hearing as 0.1 s, what is the minimum distance to a reflecting wall required to hear a distinct echo?`,
        options,
        correctIndex,
        explanation: `Minimum distance d = (v × t)/2 = (${v} × 0.1)/2 = ${minD} m.`,
        conceptHint: 'Persistence of hearing is 0.1 s and sound travels 2d.',
      };
    },
  },
  {
    id: 'phy-snd-4',
    subject: 'Physics',
    chapter: 'Sound & Wave Mechanics',
    topicTag: 'Compression-Rarefaction Frequency',
    tier: 5,
    build: (rng) => {
      const crests = rng.int(12, 45);
      const secs = rng.pick([2, 3, 4, 5]);
      const freq = (crests / secs).toFixed(1).replace(/\.0$/, '');
      const period = (secs / crests).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `f = ${freq} Hz, T = ${period} s`,
        [`f = ${crests * secs} Hz, T = ${period} s`, `f = ${period} Hz, T = ${freq} s`, `f = ${(Number(freq) * 2).toFixed(1)} Hz, T = ${period} s`],
        rng
      );
      return {
        paramKey: `${crests}-${secs}`,
        prompt: `In a ripple tank, ${crests} complete wave crests pass a fixed marker in ${secs} seconds. Find the frequency f and time period T.`,
        options,
        correctIndex,
        explanation: `Frequency f = cycles / time = ${crests}/${secs} = ${freq} Hz. Time period T = 1/f = ${secs}/${crests} ≈ ${period} s.`,
        conceptHint: 'f = N/t and T = 1/f.',
      };
    },
  },

  // Physics - Work Energy & Power
  {
    id: 'phy-we-3',
    subject: 'Physics',
    chapter: 'Work, Energy & Power',
    topicTag: 'Commercial Electricity Units',
    tier: 3,
    build: (rng) => {
      const watts = rng.pick([60, 100, 200, 500, 1000, 1500]);
      const hours = rng.int(2, 10);
      const days = rng.pick([10, 15, 20, 30]);
      const kwh = ((watts * hours * days) / 1000).toFixed(1).replace(/\.0$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${kwh} kWh`,
        [`${watts * hours * days} kWh`, `${(Number(kwh) * 10).toFixed(0)} kWh`, `${(Number(kwh) / 2).toFixed(1)} kWh`],
        rng
      );
      return {
        paramKey: `${watts}-${hours}-${days}`,
        prompt: `An appliance rated ${watts} W operates for ${hours} hours daily over ${days} days. How many commercial units (kWh) of electrical energy does it consume?`,
        options,
        correctIndex,
        explanation: `Energy in kWh = (Power in W × hours × days) / 1000 = (${watts} × ${hours} × ${days}) / 1000 = ${kwh} kWh.`,
        conceptHint: '1 commercial unit = 1 kWh = (Watts × total hours) / 1000.',
      };
    },
  },

  // Chemistry - Matter & Pure & Atoms
  {
    id: 'chem-mat-3',
    subject: 'Chemistry',
    chapter: 'Matter in Our Surroundings',
    topicTag: 'Kelvin to Celsius & Evaporation',
    tier: 2,
    build: (rng) => {
      const k = rng.int(280, 420);
      const c = k - 273;
      const { options, correctIndex } = buildDistinctOptions(
        `${c}°C`,
        [`${k + 273}°C`, `${c + 10}°C`, `${Math.abs(c - 20)}°C`],
        rng
      );
      return {
        paramKey: `${k}`,
        prompt: `A gas sample is held at ${k} K in a rigid cylinder. What is this temperature on the Celsius scale?`,
        options,
        correctIndex,
        explanation: `T(°C) = T(K) - 273 = ${k} - 273 = ${c}°C.`,
        conceptHint: 'Subtract 273 from Kelvin to obtain Celsius.',
      };
    },
  },
  {
    id: 'chem-mat-4',
    subject: 'Chemistry',
    chapter: 'Matter in Our Surroundings',
    topicTag: 'Specific + Latent Heating',
    tier: 5,
    build: (rng) => {
      const m = rng.int(10, 40);
      const tStart = rng.int(20, 60);
      // Water heated from tStart to 100 C (c = 4.2 J/gC) then vaporized (L = 2260 J/g)
      const qSensible = m * 4.2 * (100 - tStart);
      const qLatent = m * 2260;
      const totalKJ = ((qSensible + qLatent) / 1000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${totalKJ} kJ`,
        [`${(qLatent / 1000).toFixed(2)} kJ`, `${(qSensible / 1000).toFixed(2)} kJ`, `${(Number(totalKJ) + 12).toFixed(2)} kJ`],
        rng
      );
      return {
        paramKey: `${m}-${tStart}`,
        prompt: `Calculate the total heat required to convert ${m} g of liquid water at ${tStart}°C completely into steam at 100°C. (c = 4.2 J/g°C, L_v = 2260 J/g)`,
        options,
        correctIndex,
        explanation: `Sensible heat to 100°C = ${m} × 4.2 × ${100 - tStart} = ${qSensible.toFixed(0)} J. Latent heat = ${m} × 2260 = ${qLatent} J. Total = ${totalKJ} kJ.`,
        conceptHint: 'Add sensible heating (mcΔT) and phase-change latent heat (mL).',
      };
    },
  },
  {
    id: 'chem-pure-3',
    subject: 'Chemistry',
    chapter: 'Is Matter Around Us Pure',
    topicTag: 'Dilution & Target Mass %',
    tier: 5,
    build: (rng) => {
      const solute = rng.pick([10, 15, 20, 25, 30, 40]);
      const targetPct = rng.pick([10, 20, 25]);
      const totalMass = (solute * 100) / targetPct;
      const waterNeeded = totalMass - solute;
      const { options, correctIndex } = buildDistinctOptions(
        `${waterNeeded} g`,
        [`${totalMass} g`, `${waterNeeded + solute} g`, `${waterNeeded - 10} g`],
        rng
      );
      return {
        paramKey: `${solute}-${targetPct}`,
        prompt: `How many grams of water must be added to ${solute} g of pure glucose to prepare a ${targetPct}% (mass/mass) aqueous solution?`,
        options,
        correctIndex,
        explanation: `Target total solution mass = (${solute} × 100)/${targetPct} = ${totalMass} g. Water needed = ${totalMass} - ${solute} = ${waterNeeded} g.`,
        conceptHint: 'Find total solution mass first from % = (solute / total) × 100, then subtract solute.',
      };
    },
  },
  {
    id: 'chem-atom-3',
    subject: 'Chemistry',
    chapter: 'Atoms & Molecules (Mole Concept)',
    topicTag: 'Law of Constant Proportions',
    tier: 2,
    build: (rng) => {
      const ratioA = rng.pick([1, 3]);
      const ratioB = ratioA === 1 ? 8 : 8;
      // H2O (1:8) or CO2 (3:8)
      const isWater = ratioA === 1;
      const massA = rng.int(3, 18) * (isWater ? 1 : 3);
      const massB = (massA / ratioA) * ratioB;
      const compound = isWater ? 'water (H : O = 1 : 8 by mass)' : 'carbon dioxide (C : O = 3 : 8 by mass)';
      const firstElem = isWater ? 'hydrogen' : 'carbon';
      const { options, correctIndex } = buildDistinctOptions(
        `${massB} g`,
        [`${massA * 2} g`, `${massB + 8} g`, `${Math.max(1, massB - 12)} g`],
        rng
      );
      return {
        paramKey: `${isWater}-${massA}`,
        prompt: `In ${compound}, what mass of oxygen is required to react completely with ${massA} g of ${firstElem}?`,
        options,
        correctIndex,
        explanation: `By the Law of Constant Proportions, mass of oxygen = ${massA} × (${ratioB}/${ratioA}) = ${massB} g.`,
        conceptHint: 'Multiply the given reactant mass by the fixed mass ratio.',
      };
    },
  },

  // Biology - Quantitative & Contextual Variants
  {
    id: 'bio-cell-4',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Microscopy Magnification',
    tier: 2,
    build: (rng) => {
      const eye = rng.pick([10, 15, 20]);
      const obj = rng.pick([10, 40, 45, 100]);
      const total = eye * obj;
      const { options, correctIndex } = buildDistinctOptions(
        `${total}×`,
        [`${eye + obj}×`, `${Math.round(obj / eye)}×`, `${total * 2}×`],
        rng
      );
      return {
        paramKey: `${eye}-${obj}`,
        prompt: `A student observes an onion peel slide using a compound microscope with a ${eye}× eyepiece and a ${obj}× objective lens. What is the total magnification?`,
        options,
        correctIndex,
        explanation: `Total magnification = Eyepiece magnification × Objective magnification = ${eye} × ${obj} = ${total}×.`,
        conceptHint: 'Compound microscope magnification is the product of both lenses.',
      };
    },
  },
  {
    id: 'bio-tis-2',
    subject: 'Biology',
    chapter: 'Plant & Animal Tissues',
    topicTag: 'Animal Tissue Matching',
    tier: 3,
    build: (rng) => {
      const pair = rng.pick([
        { loc: 'lining of kidney tubules and salivary gland ducts', tis: 'Cuboidal epithelium', w: ['Squamous epithelium', 'Ciliated columnar epithelium', 'Areolar tissue'] },
        { loc: 'respiratory tract (trachea) to sweep mucus', tis: 'Ciliated columnar epithelium', w: ['Stratified squamous epithelium', 'Adipose tissue', 'Cardiac muscle'] },
        { loc: 'joining skeletal muscle to bone', tis: 'Tendon (dense fibrous connective tissue)', w: ['Ligament', 'Cartilage', 'Smooth muscle'] },
        { loc: 'connecting bone to bone at joints with elasticity', tis: 'Ligament', w: ['Tendon', 'Axon', 'Adipose tissue'] },
        { loc: 'walls of involuntary internal organs like the iris and bronchi', tis: 'Unstriated (smooth) muscle', w: ['Striated skeletal muscle', 'Cardiac muscle', 'Chondrocyte'] },
      ]);
      const { options, correctIndex } = buildDistinctOptions(pair.tis, pair.w, rng);
      return {
        paramKey: pair.tis,
        prompt: `Which specialized animal tissue is primarily found at the ${pair.loc}?`,
        options,
        correctIndex,
        explanation: `${pair.tis} is structurally specialized for the ${pair.loc}.`,
        conceptHint: 'Connect tissue morphology (cilia, striations, collagen density) to anatomical site.',
      };
    },
  },
  {
    id: 'bio-div-2',
    subject: 'Biology',
    chapter: 'Diversity in Living Organisms',
    topicTag: 'Heart Chambers & Warm/Cold Blooded',
    tier: 3,
    build: (rng) => {
      const cls = rng.pick([
        { name: 'Pisces (Fishes)', chambers: '2-chambered (1 auricle, 1 ventricle)', w: ['3-chambered', '4-chambered', '1-chambered'] },
        { name: 'Reptilia (most reptiles except crocodiles)', chambers: '3-chambered (partially divided ventricle)', w: ['2-chambered', '4-chambered completely', '5-chambered'] },
        { name: 'Aves (Birds)', chambers: '4-chambered (complete double circulation)', w: ['2-chambered', '3-chambered', 'Single-loop heart'] },
        { name: 'Mammalia', chambers: '4-chambered (two auricles, two ventricles)', w: ['2-chambered', '3-chambered', 'Open tubular heart'] },
      ]);
      const { options, correctIndex } = buildDistinctOptions(cls.chambers, cls.w, rng);
      return {
        paramKey: cls.name,
        prompt: `What type of heart structure characterizes vertebrate class ${cls.name}?`,
        options,
        correctIndex,
        explanation: `${cls.name} possess a ${cls.chambers} heart adapted to their respiratory and metabolic demand.`,
        conceptHint: 'Evolutionary trend: Fish (2) → Amphibians/Reptiles (3) → Crocodiles/Birds/Mammals (4).',
      };
    },
  },
  {
    id: 'bio-hlth-2',
    subject: 'Biology',
    chapter: 'Why Do We Fall Ill',
    topicTag: 'Vitamins & Deficiency Disorders',
    tier: 2,
    build: (rng) => {
      const item = rng.pick([
        { def: 'Vitamin C (Ascorbic acid)', dis: 'Scurvy (bleeding gums)', w: ['Rickets', 'Beriberi', 'Goitre'] },
        { def: 'Vitamin D (Calciferol)', dis: 'Rickets (soft, bent bones)', w: ['Scurvy', 'Night blindness', 'Pellagra'] },
        { def: 'Vitamin B1 (Thiamine)', dis: 'Beriberi', w: ['Scurvy', 'Anaemia', 'Rickets'] },
        { def: 'Iodine', dis: 'Goitre (enlarged thyroid)', w: ['Beriberi', 'Marasmus', 'Scurvy'] },
        { def: 'Vitamin A (Retinol)', dis: 'Night blindness (Nyctalopia)', w: ['Rickets', 'Goitre', 'Haemophilia'] },
      ]);
      const { options, correctIndex } = buildDistinctOptions(item.dis, item.w, rng);
      return {
        paramKey: item.def,
        prompt: `A chronic dietary deficiency of ${item.def} leads directly to which non-infectious condition?`,
        options,
        correctIndex,
        explanation: `Deficiency of ${item.def} causes ${item.dis}.`,
        conceptHint: 'Distinguish nutrient-deficiency diseases from pathogen-borne infections.',
      };
    },
  },

  // Critical Thinking - Additional Parametric Generators
  {
    id: 'ct-ser-3',
    subject: 'Critical Thinking',
    chapter: 'Number, Alpha & Pattern Series',
    topicTag: 'Alphanumeric Coding',
    tier: 1,
    build: (rng) => {
      const shift = rng.int(2, 5);
      const word = rng.pick(['ATOM', 'CELL', 'WAVE', 'FORCE', 'JOULE', 'NEWTON', 'PRISM', 'ORBIT', 'SOLAR', 'PULSE']);
      const encode = (s: string) =>
        s
          .split('')
          .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
          .join('');
      const target = rng.pick(['MASS', 'VOLT', 'WORK', 'HEAT', 'BOND', 'GENE', 'CORE', 'AXIS']);
      const ans = encode(target);
      const wrong1 = target
        .split('')
        .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + 1) % 26) + 65))
        .join('');
      const wrong2 = target
        .split('')
        .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + Math.max(1, shift - 1)) % 26) + 65))
        .join('');
      const wrong3 = ans.split('').reverse().join('');
      const { options, correctIndex } = buildDistinctOptions(ans, [wrong1, wrong2, wrong3], rng);
      return {
        paramKey: `${word}-${target}-${shift}`,
        prompt: `In a certain cipher, ${word} is coded as ${encode(word)}. Using the exact same letter shift rule, how is ${target} coded?`,
        options,
        correctIndex,
        explanation: `Every letter is shifted forward by +${shift} positions in the alphabet. Applying +${shift} to ${target} yields ${ans}.`,
        conceptHint: 'Check the alphabetical position offset between corresponding letters.',
      };
    },
  },
  {
    id: 'ct-log-3',
    subject: 'Critical Thinking',
    chapter: 'Syllogisms, Blood Relations & Direction',
    topicTag: 'Rank & Order Puzzle',
    tier: 2,
    build: (rng) => {
      const total = rng.int(28, 65);
      const fromTop = rng.int(6, total - 5);
      const fromBottom = total - fromTop + 1;
      const { options, correctIndex } = buildDistinctOptions(
        `${fromBottom}`,
        [`${total - fromTop}`, `${fromBottom + 1}`, `${fromBottom - 2}`],
        rng
      );
      return {
        paramKey: `${total}-${fromTop}`,
        prompt: `In a Class 9 NSTSE merit list of ${total} students, Paras ranks ${fromTop}th from the top. What is his rank from the bottom?`,
        options,
        correctIndex,
        explanation: `Rank from bottom = Total students - Rank from top + 1 = ${total} - ${fromTop} + 1 = ${fromBottom}.`,
        conceptHint: 'Remember to add +1 because the student is counted in both directions.',
      };
    },
  },
];
