import { ChapterInfo, SubjectId } from '../types/nstse';

export const ALL_SUBJECTS: SubjectId[] = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Critical Thinking',
];

export const SUBJECT_DESCRIPTIONS: Record<SubjectId, string> = {
  Mathematics: 'Number systems, algebra, coordinate geometry, Euclidean geometry, mensuration, sequences, and probability',
  Physics: 'Kinematics, Newtonian mechanics, gravitation, work-energy, and acoustics',
  Chemistry: 'States of matter, mixtures, mole concept, and atomic structure',
  Biology: 'Cell organelles, tissues, biodiversity, health, and food resource science',
  'Critical Thinking': 'Logical reasoning, real-life application, decision making, higher-order thinking, and coding and decoding',
};

export const NSTSE_CHAPTERS: ChapterInfo[] = [
  // Mathematics
  {
    id: 'math-number-systems',
    subject: 'Mathematics',
    name: 'Number Systems',
    summary: 'Rationalization, laws of exponents, recurring decimals, and real number identities',
  },
  {
    id: 'math-polynomials',
    subject: 'Mathematics',
    name: 'Polynomials',
    summary: 'Remainder theorem, factor theorem, and algebraic cube/square expansions',
  },
  {
    id: 'math-linear-coord',
    subject: 'Mathematics',
    name: 'Coordinate Geometry',
    summary: 'Cartesian quadrants, coordinates, distances, and plotting points',
  },
  {
    id: 'math-linear-equations',
    subject: 'Mathematics',
    name: 'Linear Equations in Two Variables',
    summary: 'Solution pairs, graphs, intercepts, and linear models',
  },
  {
    id: 'math-euclid',
    subject: 'Mathematics',
    name: 'Introduction to Euclid’s Geometry',
    summary: 'Axioms, postulates, definitions, and deductions',
  },
  {
    id: 'math-geometry',
    subject: 'Mathematics',
    name: 'Lines and Angles',
    summary: 'Linear pairs, vertically opposite angles, and parallel lines',
  },
  {
    id: 'math-triangles',
    subject: 'Mathematics',
    name: 'Triangles',
    summary: 'Congruence, angle properties, and triangle inequalities',
  },
  {
    id: 'math-quadrilaterals',
    subject: 'Mathematics',
    name: 'Quadrilaterals',
    summary: 'Parallelograms, diagonals, and angle properties',
  },
  {
    id: 'math-circles',
    subject: 'Mathematics',
    name: 'Circles',
    summary: 'Chords, arcs, central angles, and cyclic figures',
  },
  {
    id: 'math-mensuration',
    subject: 'Mathematics',
    name: 'Areas & Mensuration',
    summary: "Heron's formula, surface areas, volumes, and composite figures",
  },
  {
    id: 'math-stats-prob',
    subject: 'Mathematics',
    name: 'Sequences, Progressions, and Probability',
    summary: 'Arithmetic and geometric patterns, means, frequency tables, and probability',
  },

  // Physics
  {
    id: 'phy-motion',
    subject: 'Physics',
    name: 'Motion & Kinematics',
    summary: 'Distance-displacement, velocity-time graphs, and equations of uniform acceleration',
  },
  {
    id: 'phy-forces',
    subject: 'Physics',
    name: 'Force & Laws of Motion',
    summary: 'Momentum conservation, impulse, inertia, and second-law net force problems',
  },
  {
    id: 'phy-gravitation',
    subject: 'Physics',
    name: 'Gravitation & Flotation',
    summary: 'Universal gravitation, variation of g, Archimedes principle, and relative density',
  },
  {
    id: 'phy-work-energy',
    subject: 'Physics',
    name: 'Work, Energy & Power',
    summary: 'Kinetic/potential energy conversion, work-energy theorem, and commercial power',
  },
  {
    id: 'phy-sound',
    subject: 'Physics',
    name: 'Sound & Wave Mechanics',
    summary: 'Wave speed, echo timing, SONAR depth, frequency, and pitch/loudness relations',
  },

  // Chemistry
  {
    id: 'chem-matter',
    subject: 'Chemistry',
    name: 'Matter in Our Surroundings',
    summary: 'Latent heat, evaporation cooling, Kelvin-Celsius conversion, and diffusion',
  },
  {
    id: 'chem-pure',
    subject: 'Chemistry',
    name: 'Is Matter Around Us Pure',
    summary: 'Mass-by-mass concentration, colloids, Tyndall effect, and separation techniques',
  },
  {
    id: 'chem-atoms',
    subject: 'Chemistry',
    name: 'Atoms & Molecules (Mole Concept)',
    summary: 'Avogadro number, molar mass, empirical formula, and law of constant proportions',
  },
  {
    id: 'chem-structure',
    subject: 'Chemistry',
    name: 'Structure of the Atom',
    summary: 'Bohr shells, valency, isotopes, isobars, and subatomic particle counts',
  },

  // Biology
  {
    id: 'bio-cell',
    subject: 'Biology',
    name: 'The Fundamental Unit of Life',
    summary: 'Osmosis tonicity, mitochondria, plastids, lysosomes, and cell division',
  },
  {
    id: 'bio-tissues',
    subject: 'Biology',
    name: 'Plant & Animal Tissues',
    summary: 'Meristematic, xylem/phloem, parenchyma, epithelial, muscular, and nervous tissue',
  },
  {
    id: 'bio-diversity',
    subject: 'Biology',
    name: 'Diversity in Living Organisms',
    summary: 'Five-kingdom classification, bryophytes, pteridophytes, and chordate classes',
  },
  {
    id: 'bio-health',
    subject: 'Biology',
    name: 'Why Do We Fall Ill',
    summary: 'Infectious pathogens, vectors, immunization principles, and deficiency diseases',
  },
  {
    id: 'bio-resources',
    subject: 'Biology',
    name: 'Natural Resources & Food Improvement',
    summary: 'Biogeochemical cycles, crop rotation, hybridization, and manure vs fertilizers',
  },

  // Critical Thinking
  {
    id: 'ct-series',
    subject: 'Critical Thinking',
    name: 'Logical & Inductive Reasoning',
    summary: 'Pattern recognition, syllogisms, and inference from examples',
  },
  {
    id: 'ct-spatial',
    subject: 'Critical Thinking',
    name: 'Conscious Application in Real Life',
    summary: 'Apply information, estimates, and evidence to everyday situations',
  },
  {
    id: 'ct-logic',
    subject: 'Critical Thinking',
    name: 'Tactics & Strategies in Decision Making',
    summary: 'Compare plans, constraints, risks, and outcomes',
  },
  {
    id: 'ct-hots',
    subject: 'Critical Thinking',
    name: 'Higher-Order Thinking (HOTS)',
    summary: 'Spatial reasoning, multi-step analysis, and evaluation of conclusions',
  },
  {
    id: 'ct-coding',
    subject: 'Critical Thinking',
    name: 'Coding & Decoding',
    summary: 'Letter shifts, symbol substitutions, and coded operations',
  },
];

export function getChaptersForSubjects(subjects: SubjectId[]): ChapterInfo[] {
  return NSTSE_CHAPTERS.filter((c) => subjects.includes(c.subject));
}

// Older saved sessions used combined chapter names. Expand those selections
// when generating a retry so they retain their original coverage.
const LEGACY_CHAPTERS: Record<string, string[]> = {
  'Number Systems & Surds': ['Number Systems'],
  'Polynomials & Identities': ['Polynomials'],
  'Coordinate Geometry & Linear Equations': ['Coordinate Geometry', 'Linear Equations in Two Variables'],
  'Lines, Angles, Triangles & Circles': ['Lines and Angles', 'Triangles', 'Quadrilaterals', 'Circles'],
  "Heron's Formula & Surface Areas / Volumes": ['Areas & Mensuration'],
  'Statistics & Probability': ['Sequences, Progressions, and Probability'],
  'Number, Alpha & Pattern Series': ['Logical & Inductive Reasoning', 'Coding & Decoding'],
  'Spatial, Clock & Cube Reasoning': ['Higher-Order Thinking (HOTS)'],
  'Syllogisms, Blood Relations & Direction': [
    'Logical & Inductive Reasoning', 'Tactics & Strategies in Decision Making',
    'Higher-Order Thinking (HOTS)', 'Coding & Decoding',
  ],
};

export function resolveChapterNames(names: string[]): string[] {
  return [...new Set(names.flatMap((name) => LEGACY_CHAPTERS[name] ?? [name]))];
}

export function getMathAndCriticalThinkingSyllabus(): Record<string, string[]> {
  return Object.fromEntries(
    (['Mathematics', 'Critical Thinking'] as SubjectId[]).map((subject) => [
      subject, getChaptersForSubjects([subject]).map((chapter) => chapter.name),
    ])
  );
}
