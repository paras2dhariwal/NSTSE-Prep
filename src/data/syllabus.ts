import { ChapterInfo, SubjectId } from '../types/nstse';

export const ALL_SUBJECTS: SubjectId[] = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Critical Thinking',
];

export const SUBJECT_DESCRIPTIONS: Record<SubjectId, string> = {
  Mathematics: 'Number systems, polynomials, Euclidean geometry, mensuration, and probability',
  Physics: 'Kinematics, Newtonian mechanics, gravitation, work-energy, and acoustics',
  Chemistry: 'States of matter, mixtures, mole concept, and atomic structure',
  Biology: 'Cell organelles, tissues, biodiversity, health, and food resource science',
  'Critical Thinking': 'Deductive logic, spatial folding, analytical puzzles, and pattern series',
};

export const NSTSE_CHAPTERS: ChapterInfo[] = [
  // Mathematics
  {
    id: 'math-number-systems',
    subject: 'Mathematics',
    name: 'Number Systems & Surds',
    summary: 'Rationalization, laws of exponents, recurring decimals, and real number identities',
  },
  {
    id: 'math-polynomials',
    subject: 'Mathematics',
    name: 'Polynomials & Identities',
    summary: 'Remainder theorem, factor theorem, and algebraic cube/square expansions',
  },
  {
    id: 'math-linear-coord',
    subject: 'Mathematics',
    name: 'Coordinate Geometry & Linear Equations',
    summary: 'Cartesian quadrants, intercepts, distance from axes, and linear solutions',
  },
  {
    id: 'math-geometry',
    subject: 'Mathematics',
    name: 'Lines, Angles, Triangles & Circles',
    summary: 'Parallel transversals, congruence, cyclic quadrilaterals, and chord properties',
  },
  {
    id: 'math-mensuration',
    subject: 'Mathematics',
    name: "Heron's Formula & Surface Areas / Volumes",
    summary: 'Triangle area, cones, spheres, cylinders, and frustum ratios',
  },
  {
    id: 'math-stats-prob',
    subject: 'Mathematics',
    name: 'Statistics & Probability',
    summary: 'Mean, median, empirical probability, and frequency distribution analysis',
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
    name: 'Number, Alpha & Pattern Series',
    summary: 'Second-order differences, alternating sequences, and alphanumeric matrix rules',
  },
  {
    id: 'ct-spatial',
    subject: 'Critical Thinking',
    name: 'Spatial, Clock & Cube Reasoning',
    summary: 'Painted cube cuts, clock hand angles, mirror images, and Venn sets',
  },
  {
    id: 'ct-logic',
    subject: 'Critical Thinking',
    name: 'Syllogisms, Blood Relations & Direction',
    summary: 'Shortest-path displacement, family tree deduction, and truth-teller puzzles',
  },
];

export function getChaptersForSubjects(subjects: SubjectId[]): ChapterInfo[] {
  return NSTSE_CHAPTERS.filter((c) => subjects.includes(c.subject));
}
