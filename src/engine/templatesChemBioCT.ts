import { buildDistinctOptions, SeededRNG } from './prng';
import { QuestionTemplate } from './templatesMathPhysics';

export const CHEM_BIO_CT_TEMPLATES: QuestionTemplate[] = [
  // ==================== CHEMISTRY ====================
  {
    id: 'chem-mat-1',
    subject: 'Chemistry',
    chapter: 'Matter in Our Surroundings',
    topicTag: 'Physical State & Melting/Boiling Points',
    tier: 1,
    build: (rng) => {
      const mp = rng.int(-30, 45);
      const bp = mp + rng.int(40, 120);
      const stateChoice = rng.pick(['solid', 'liquid', 'gas'] as const);
      const testC =
        stateChoice === 'solid'
          ? mp - rng.int(10, 35)
          : stateChoice === 'liquid'
          ? mp + rng.int(10, Math.max(12, Math.floor((bp - mp) / 2)))
          : bp + rng.int(12, 45);
      const testK = testC + 273;
      const ans =
        stateChoice === 'solid'
          ? 'Solid state'
          : stateChoice === 'liquid'
          ? 'Liquid state'
          : 'Gaseous state';
      const { options, correctIndex } = buildDistinctOptions(
        ans,
        ['Solid state', 'Liquid state', 'Gaseous state', 'Triple-point plasma'],
        rng
      );
      return {
        paramKey: `${mp}-${bp}-${testK}`,
        prompt: `A pure substance X has a melting point of ${mp}°C and a boiling point of ${bp}°C at 1 atm. In which physical state does X exist at ${testK} K?`,
        options,
        correctIndex,
        explanation: `Convert ${testK} K to Celsius: ${testK} - 273 = ${testC}°C. Comparing ${testC}°C with melting point (${mp}°C) and boiling point (${bp}°C) places X in the ${ans.toLowerCase()}.`,
        conceptHint: 'Convert Kelvin to °C first (T°C = TK - 273), then check whether T < MP (solid), MP < T < BP (liquid), or T > BP (gas).',
      };
    },
  },
  {
    id: 'chem-mat-2',
    subject: 'Chemistry',
    chapter: 'Matter in Our Surroundings',
    topicTag: 'Latent Heat of Vaporization',
    tier: 3,
    build: (rng) => {
      const m = rng.int(2, 9) * 10; // grams
      const L = 2260; // J/g for steam
      const heatKJ = ((m * L) / 1000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${heatKJ} kJ`,
        [`${((m * 334) / 1000).toFixed(2)} kJ`, `${(m * L).toFixed(0)} kJ`, `${(Number(heatKJ) * 2).toFixed(2)} kJ`],
        rng
      );
      return {
        paramKey: `${m}`,
        prompt: `How much heat energy is needed to completely vaporize ${m} g of water already at 100°C? (Latent heat of vaporization of water = 2260 J/g)`,
        options,
        correctIndex,
        explanation: `Q = m × L_v = ${m} g × 2260 J/g = ${m * L} J = ${heatKJ} kJ.`,
        conceptHint: 'At the boiling point, all supplied heat goes into latent heat Q = mL without raising temperature.',
      };
    },
  },
  {
    id: 'chem-pure-1',
    subject: 'Chemistry',
    chapter: 'Is Matter Around Us Pure',
    topicTag: 'Mass-by-Mass Concentration',
    tier: 2,
    build: (rng) => {
      const solute = rng.pick([15, 20, 25, 30, 40, 45]);
      const solvent = rng.pick([100, 120, 150, 175, 180, 205]);
      const total = solute + solvent;
      const pct = ((solute / total) * 100).toFixed(1).replace(/\.0$/, '');
      const wrong = ((solute / solvent) * 100).toFixed(1).replace(/\.0$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${pct}%`,
        [`${wrong}%`, `${((solvent / total) * 100).toFixed(1)}%`, `${(Number(pct) + 5).toFixed(1)}%`],
        rng
      );
      return {
        paramKey: `${solute}-${solvent}`,
        prompt: `A solution is prepared by dissolving ${solute} g of common salt in ${solvent} g of water. Calculate the mass-by-mass percentage concentration.`,
        options,
        correctIndex,
        explanation: `Total solution mass = ${solute} + ${solvent} = ${total} g. Concentration = (${solute}/${total}) × 100 = ${pct}%.`,
        conceptHint: 'Always divide solute mass by TOTAL solution mass (solute + solvent), not solvent mass alone.',
      };
    },
  },
  {
    id: 'chem-pure-2',
    subject: 'Chemistry',
    chapter: 'Is Matter Around Us Pure',
    topicTag: 'Separation Methods',
    tier: 3,
    build: (rng) => {
      const pair = rng.pick([
        {
          mix: 'acetone (bp 56°C) and water (bp 100°C)',
          method: 'Simple distillation',
          wrong: ['Separating funnel', 'Centrifugation', 'Sublimation'],
          why: 'Two miscible liquids whose boiling points differ by more than 25°C are separated by simple distillation.',
        },
        {
          mix: 'kerosene oil and water',
          method: 'Separating funnel',
          wrong: ['Fractional distillation', 'Chromatography', 'Crystallization'],
          why: 'Immiscible liquids separate into distinct density layers in a separating funnel.',
        },
        {
          mix: 'camphor and sodium chloride',
          method: 'Sublimation',
          wrong: ['Centrifugation', 'Distillation', 'Magnetic separation'],
          why: 'Camphor sublimes directly from solid to vapor on heating, leaving non-volatile NaCl behind.',
        },
        {
          mix: 'colored pigments present in black ink',
          method: 'Paper chromatography',
          wrong: ['Sublimation', 'Separating funnel', 'Sieving'],
          why: 'Different soluble dyes travel at different speeds with the solvent along filter paper.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(pair.method, pair.wrong, rng);
      return {
        paramKey: pair.method,
        prompt: `Which separation technique is most appropriate for separating a mixture of ${pair.mix}?`,
        options,
        correctIndex,
        explanation: pair.why,
        conceptHint: 'Match miscibility, boiling-point difference, volatility, or solubility difference.',
      };
    },
  },
  {
    id: 'chem-atom-1',
    subject: 'Chemistry',
    chapter: 'Atoms & Molecules (Mole Concept)',
    topicTag: 'Moles & Mass',
    tier: 3,
    build: (rng) => {
      const spec = rng.pick([
        { name: 'CO₂', molar: 44 },
        { name: 'H₂O', molar: 18 },
        { name: 'CH₄', molar: 16 },
        { name: 'NH₃', molar: 17 },
        { name: 'O₂', molar: 32 },
        { name: 'CaCO₃', molar: 100 },
      ]);
      const mult = rng.pick([0.5, 1.5, 2, 2.5, 3, 4]);
      const mass = spec.molar * mult;
      const { options, correctIndex } = buildDistinctOptions(
        `${mult} mol`,
        [`${mult * 2} mol`, `${(mass / 10).toFixed(1)} mol`, `${mult + 1} mol`],
        rng
      );
      return {
        paramKey: `${spec.name}-${mult}`,
        prompt: `Calculate the number of moles present in ${mass} g of ${spec.name} (molar mass = ${spec.molar} g/mol).`,
        options,
        correctIndex,
        explanation: `n = Given mass / Molar mass = ${mass} / ${spec.molar} = ${mult} mol.`,
        conceptHint: 'Number of moles n = m / M.',
      };
    },
  },
  {
    id: 'chem-atom-2',
    subject: 'Chemistry',
    chapter: 'Atoms & Molecules (Mole Concept)',
    topicTag: 'Avogadro Atom Count',
    tier: 5,
    build: (rng) => {
      const spec = rng.pick([
        { name: 'H₂SO₄', atomsPerMol: 7, molar: 98 },
        { name: 'NH₃', atomsPerMol: 4, molar: 17 },
        { name: 'CH₄', atomsPerMol: 5, molar: 16 },
        { name: 'CO₂', atomsPerMol: 3, molar: 44 },
      ]);
      const moles = rng.pick([0.5, 1, 2, 3]);
      const mass = spec.molar * moles;
      const totalAtomsNA = moles * spec.atomsPerMol;
      const { options, correctIndex } = buildDistinctOptions(
        `${totalAtomsNA} × N_A`,
        [`${moles} × N_A`, `${spec.atomsPerMol} × N_A`, `${totalAtomsNA + 2} × N_A`],
        rng
      );
      return {
        paramKey: `${spec.name}-${moles}`,
        prompt: `How many total atoms are present in ${mass} g of ${spec.name} (Molar mass = ${spec.molar} g/mol; N_A = Avogadro constant)?`,
        options,
        correctIndex,
        explanation: `Moles of ${spec.name} = ${mass}/${spec.molar} = ${moles} mol. Each molecule has ${spec.atomsPerMol} atoms, so total atoms = ${moles} × ${spec.atomsPerMol} × N_A = ${totalAtomsNA} × N_A.`,
        conceptHint: 'Total atoms = moles × atomicity × N_A.',
      };
    },
  },
  {
    id: 'chem-str-1',
    subject: 'Chemistry',
    chapter: 'Structure of the Atom',
    topicTag: 'Valency & Shells',
    tier: 2,
    build: (rng) => {
      const elem = rng.pick([
        { z: 7, sym: 'Nitrogen (Z=7)', config: '2, 5', val: 3 },
        { z: 8, sym: 'Oxygen (Z=8)', config: '2, 6', val: 2 },
        { z: 12, sym: 'Magnesium (Z=12)', config: '2, 8, 2', val: 2 },
        { z: 13, sym: 'Aluminium (Z=13)', config: '2, 8, 3', val: 3 },
        { z: 15, sym: 'Phosphorus (Z=15)', config: '2, 8, 5', val: 3 },
        { z: 17, sym: 'Chlorine (Z=17)', config: '2, 8, 7', val: 1 },
      ]);
      const { options, correctIndex } = buildDistinctOptions(
        `${elem.val}`,
        [`${elem.val === 1 ? 7 : 8 - elem.val}`, `${elem.val + 2}`, `0`],
        rng
      );
      return {
        paramKey: `${elem.z}`,
        prompt: `What is the valency of ${elem.sym}?`,
        options,
        correctIndex,
        explanation: `Electronic configuration is ${elem.config}. To achieve a stable octet, it gains or loses ${elem.val} electron(s), so valency = ${elem.val}.`,
        conceptHint: 'If valence electrons ≤ 4, valency = v; if v > 4, valency = 8 - v.',
      };
    },
  },
  {
    id: 'chem-str-2',
    subject: 'Chemistry',
    chapter: 'Structure of the Atom',
    topicTag: 'Isotope Average Atomic Mass',
    tier: 4,
    build: (rng) => {
      const pct1 = rng.pick([20, 25, 40, 60, 75, 80]);
      const pct2 = 100 - pct1;
      const m1 = rng.int(10, 35);
      const m2 = m1 + 2;
      const avg = ((m1 * pct1 + m2 * pct2) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      const { options, correctIndex } = buildDistinctOptions(
        `${avg} u`,
        [`${m1 + 1} u`, `${((m1 * pct2 + m2 * pct1) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} u`, `${(Number(avg) + 1.5).toFixed(1)} u`],
        rng
      );
      return {
        paramKey: `${pct1}-${m1}`,
        prompt: `An element X exists as two isotopes with mass numbers ${m1} u (${pct1}% abundance) and ${m2} u (${pct2}% abundance). Find its average atomic mass.`,
        options,
        correctIndex,
        explanation: `Average mass = (${m1}×${pct1} + ${m2}×${pct2}) / 100 = ${avg} u.`,
        conceptHint: 'Weight each isotope mass by its fractional percentage abundance.',
      };
    },
  },

  // ==================== BIOLOGY ====================
  {
    id: 'bio-cell-1',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Cell Organelles',
    tier: 1,
    build: (rng) => {
      const fact = rng.pick([
        {
          q: 'Which cell organelle contains its own circular DNA and 70S ribosomes and generates ATP via aerobic respiration?',
          a: 'Mitochondria',
          w: ['Golgi apparatus', 'Lysosome', 'Smooth endoplasmic reticulum'],
          e: 'Mitochondria are semi-autonomous organelles with their own DNA and synthesize ATP.',
        },
        {
          q: 'Which organelle packages, modifies, and dispatches proteins synthesized on the ER and forms lysosomes?',
          a: 'Golgi apparatus',
          w: ['Centrosome', 'Vacuole', 'Nucleolus'],
          e: 'The Golgi apparatus processes ER products in cisternae and buds off lysosomes.',
        },
        {
          q: 'In plant cells, which organelle maintains turgidity and rigidity by storing cell sap?',
          a: 'Central vacuole',
          w: ['Peroxisome', 'Ribosome', 'Centriole'],
          e: 'The large central vacuole exerts turgor pressure against the plant cell wall.',
        },
        {
          q: 'Which organelle carries powerful hydrolytic enzymes capable of digesting damaged cell components?',
          a: 'Lysosome',
          w: ['Chloroplast', 'Leucoplast', 'Ribosome'],
          e: 'Lysosomes contain digestive hydrolases ("suicide bags" during autolysis).',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(fact.a, fact.w, rng);
      return {
        paramKey: fact.a,
        prompt: fact.q,
        options,
        correctIndex,
        explanation: fact.e,
        conceptHint: 'Connect organelle structure to its specialized physiological role.',
      };
    },
  },
  {
    id: 'bio-cell-2',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Osmosis & Tonicity',
    tier: 3,
    build: (rng) => {
      const scenario = rng.pick([
        {
          sol: 'concentrated hypertonic sugar solution',
          effect: 'shrinks due to exosmosis (plasmolysis)',
          w: ['swells and bursts due to endosmosis', 'shows zero net water movement', 'undergoes rapid mitosis'],
          why: 'Water moves out from higher water potential inside the cell to lower water potential outside (exosmosis).',
        },
        {
          sol: 'pure distilled hypotonic water',
          effect: 'swells as water enters by endosmosis',
          w: ['undergoes plasmolysis', 'loses cytoplasm across the tonoplast', 'remains completely unchanged in volume'],
          why: 'Water enters the cell down its concentration gradient; in a plant cell, the rigid cell wall prevents bursting.',
        },
        {
          sol: 'an isotonic saline medium matching intracellular solute concentration',
          effect: 'retains its normal size with zero net water gain or loss',
          w: ['rapidly plasmolyzes', 'ruptures immediately', 'doubles its vacuole volume'],
          why: 'Equal solute potential inside and outside means water crosses in both directions at equal rates.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(scenario.effect, scenario.w, rng);
      return {
        paramKey: scenario.sol,
        prompt: `When a fresh plant epidermal cell is placed in ${scenario.sol}, what happens to the cell?`,
        options,
        correctIndex,
        explanation: scenario.why,
        conceptHint: 'Water always moves across a semi-permeable membrane from hypotonic (dilute) to hypertonic (concentrated).',
      };
    },
  },
  {
    id: 'bio-tis-1',
    subject: 'Biology',
    chapter: 'Plant & Animal Tissues',
    topicTag: 'Plant Conducting & Mechanical Tissues',
    tier: 2,
    build: (rng) => {
      const item = rng.pick([
        {
          q: 'Which living plant tissue provides flexible mechanical support to bending stems and leaf petioles without breaking?',
          a: 'Collenchyma',
          w: ['Sclerenchyma', 'Xylem vessels', 'Cork (phellem)'],
          e: 'Collenchyma has unevenly thickened cellulose/pectin corners allowing elasticity in growing shoots.',
        },
        {
          q: 'Which component of phloem is living yet lacks a nucleus at maturity and relies on companion cells?',
          a: 'Sieve tube element',
          w: ['Phloem fiber', 'Tracheid', 'Sclereid'],
          e: 'Mature sieve tube elements lack nuclei and are metabolically regulated by adjacent companion cells.',
        },
        {
          q: 'Husk of coconut and gritty pulp of pear owe their hardness to which dead, lignified tissue?',
          a: 'Sclerenchyma',
          w: ['Aerenchyma', 'Chlorenchyma', 'Apical meristem'],
          e: 'Sclerenchyma fibers and sclereids have thick, lignified cell walls with no protoplasm at maturity.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(item.a, item.w, rng);
      return {
        paramKey: item.a,
        prompt: item.q,
        options,
        correctIndex,
        explanation: item.e,
        conceptHint: 'Distinguish living thin-walled parenchyma, corner-thickened collenchyma, and dead lignified sclerenchyma.',
      };
    },
  },
  {
    id: 'bio-div-1',
    subject: 'Biology',
    chapter: 'Diversity in Living Organisms',
    topicTag: 'Plant & Animal Classification',
    tier: 4,
    build: (rng) => {
      const item = rng.pick([
        {
          q: 'Which plant division is called the "amphibians of the plant kingdom" because it lacks true vascular tissue and requires water for fertilization?',
          a: 'Bryophyta',
          w: ['Pteridophyta', 'Gymnosperms', 'Thallophyta'],
          e: 'Bryophytes (e.g., Marchantia, Funaria) live on land but need external water for flagellated antherozoids to reach the egg.',
        },
        {
          q: 'Which phylum features jointed appendages, an open circulatory system, and a chitinous exoskeleton?',
          a: 'Arthropoda',
          w: ['Annelida', 'Mollusca', 'Echinodermata'],
          e: 'Arthropoda is the largest animal phylum characterized by jointed legs and chitinous cuticle.',
        },
        {
          q: 'Which vertebrate class is cold-blooded, breathes via gills in larval stage and lungs/skin as adults, and has a 3-chambered heart?',
          a: 'Amphibia',
          w: ['Pisces', 'Aves', 'Mammalia'],
          e: 'Amphibians have mucus-rich scaleless skin, a 3-chambered heart, and dual aquatic-terrestrial respiration.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(item.a, item.w, rng);
      return {
        paramKey: item.a,
        prompt: item.q,
        options,
        correctIndex,
        explanation: item.e,
        conceptHint: 'Track key evolutionary markers: vascular tissue, coelom, heart chambers, and exoskeleton.',
      };
    },
  },
  {
    id: 'bio-hlth-1',
    subject: 'Biology',
    chapter: 'Why Do We Fall Ill',
    topicTag: 'Pathogens & Antibiotics',
    tier: 4,
    build: (rng) => {
      const item = rng.pick([
        {
          q: 'Why are antibiotics like penicillin ineffective against common cold and influenza?',
          a: 'Viruses lack cell walls and independent metabolic pathways that antibiotics target',
          w: ['Viruses neutralize antibiotics using chlorophyll', 'Antibiotics only act in red blood cells', 'Influenza is caused by protozoan cysts'],
          e: 'Penicillin blocks bacterial cell-wall synthesis; viruses hijack host machinery and have no cell wall.',
        },
        {
          q: 'Kala-azar (visceral leishmaniasis) and malaria are both caused by which group of organisms?',
          a: 'Protozoa',
          w: ['Fungi', 'Helminth worms', 'Retroviruses'],
          e: 'Leishmania (Kala-azar) and Plasmodium (malaria) are unicellular eukaryotic protozoan parasites.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(item.a, item.w, rng);
      return {
        paramKey: item.a.slice(0, 20),
        prompt: item.q,
        options,
        correctIndex,
        explanation: item.e,
        conceptHint: 'Match diseases to bacteria, viruses, fungi, protozoa, or helminths.',
      };
    },
  },
  {
    id: 'bio-res-1',
    subject: 'Biology',
    chapter: 'Natural Resources & Food Improvement',
    topicTag: 'Nitrogen Cycle & Cropping',
    tier: 5,
    build: (rng) => {
      const nCycles = rng.int(2, 5);
      const item = rng.pick([
        {
          q: `In a ${nCycles}-field crop rotation plan, why do farmers alternate wheat or rice with leguminous crops like gram or soybean?`,
          a: 'Rhizobium in root nodules fixes atmospheric N₂ into soluble nitrates, restoring soil fertility',
          w: ['Legumes increase soil salinity to kill earthworms', 'Legumes convert ammonia back into N₂ gas', 'Wheat absorbs nitrogen directly as N₂ through stomata'],
          e: 'Symbiotic Rhizobium bacteria fix atmospheric dinitrogen into bioavailable nitrogenous compounds.',
        },
        {
          q: `Which pair of practices represents composite fish culture in a single ${nCycles}-acre pond to maximize yield without food competition?`,
          a: 'Surface-feeding Catla, column-feeding Rohu, and bottom-feeding Mrigal',
          w: ['Three surface-feeding species stocked together', 'Only predatory carnivores in shallow water', 'Mixing marine tuna with freshwater carp'],
          e: 'Catla (surface), Rohu (middle zone), and Mrigal (bottom) utilize distinct feeding zones in the same pond.',
        },
      ]);
      const { options, correctIndex } = buildDistinctOptions(item.a, item.w, rng);
      return {
        paramKey: `${nCycles}-${item.a.slice(0, 14)}`,
        prompt: item.q,
        options,
        correctIndex,
        explanation: item.e,
        conceptHint: 'Biological nitrogen fixation and vertical niche partitioning maximize sustainable yield.',
      };
    },
  },

  // ==================== CRITICAL THINKING ====================
  {
    id: 'ct-ser-1',
    subject: 'Critical Thinking',
    chapter: 'Number, Alpha & Pattern Series',
    topicTag: 'Second-Order Difference Series',
    tier: 2,
    build: (rng) => {
      const start = rng.int(3, 14);
      const d1 = rng.int(3, 7);
      const step = rng.int(2, 5);
      const seq = [start];
      for (let i = 0; i < 4; i++) {
        seq.push(seq[seq.length - 1] + d1 + i * step);
      }
      const nextVal = seq[seq.length - 1] + d1 + 4 * step;
      const { options, correctIndex } = buildDistinctOptions(
        `${nextVal}`,
        [`${nextVal + step}`, `${nextVal - 2}`, `${seq[4] + d1 + 3 * step}`],
        rng
      );
      return {
        paramKey: `${start}-${d1}-${step}`,
        prompt: `Find the missing next term in the sequence: ${seq.join(', ')}, ?`,
        options,
        correctIndex,
        explanation: `Successive differences are ${d1}, ${d1 + step}, ${d1 + 2 * step}, ${d1 + 3 * step} (increasing by +${step}). Next difference is ${d1 + 4 * step}, so ${seq[4]} + ${d1 + 4 * step} = ${nextVal}.`,
        conceptHint: 'Compute first-order differences between consecutive terms, then check second-order differences.',
      };
    },
  },
  {
    id: 'ct-ser-2',
    subject: 'Critical Thinking',
    chapter: 'Number, Alpha & Pattern Series',
    topicTag: 'Square/Cube Offset Sequence',
    tier: 4,
    build: (rng) => {
      const offset = rng.pick([-2, -1, 1, 2, 3]);
      const baseStart = rng.int(2, 5);
      const terms = [0, 1, 2, 3, 4].map((i) => Math.pow(baseStart + i, 2) + offset);
      const ans = Math.pow(baseStart + 5, 2) + offset;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${ans + 2}`, `${Math.pow(baseStart + 5, 2)}`, `${ans - 4}`],
        rng
      );
      return {
        paramKey: `${baseStart}-${offset}`,
        prompt: `Identify the next number in the pattern: ${terms.join(', ')}, ?`,
        options,
        correctIndex,
        explanation: `Each term follows n² ${offset >= 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`} starting from n = ${baseStart}. For n = ${baseStart + 5}, value = ${baseStart + 5}² + (${offset}) = ${ans}.`,
        conceptHint: 'Compare terms against nearby perfect squares.',
      };
    },
  },
  {
    id: 'ct-spa-1',
    subject: 'Critical Thinking',
    chapter: 'Spatial, Clock & Cube Reasoning',
    topicTag: 'Painted Cube Slicing',
    tier: 5,
    build: (rng) => {
      const n = rng.int(4, 8);
      const askZero = rng.int(0, 1) === 0;
      const zeroFace = Math.pow(n - 2, 3);
      const twoFace = 12 * (n - 2);
      const ans = askZero ? zeroFace : twoFace;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${askZero ? twoFace : zeroFace}`, `${6 * (n - 2) * (n - 2)}`, `${ans + 8}`],
        rng
      );
      return {
        paramKey: `${n}-${askZero}`,
        prompt: `A solid cube is painted blue on all 6 faces and then sliced into ${n * n * n} identical smaller cubes (${n}×${n}×${n}). How many smaller cubes have ${askZero ? 'NO face painted' : 'EXACTLY TWO faces painted'}?`,
        options,
        correctIndex,
        explanation: askZero
          ? `Inner unpainted core is (${n} - 2)³ = ${n - 2}³ = ${zeroFace} cubes.`
          : `Two-face painted cubes lie along the 12 edges (excluding corners): 12 × (${n} - 2) = ${twoFace} cubes.`,
        conceptHint: 'For an n×n×n painted cube: 0-face = (n-2)³, 1-face = 6(n-2)², 2-face = 12(n-2), 3-face = 8.',
      };
    },
  },
  {
    id: 'ct-spa-2',
    subject: 'Critical Thinking',
    chapter: 'Spatial, Clock & Cube Reasoning',
    topicTag: 'Clock Hand Angle',
    tier: 3,
    build: (rng) => {
      const h = rng.int(1, 11);
      const m = rng.pick([10, 20, 30, 40, 50]);
      const raw = Math.abs(30 * h - 5.5 * m);
      const angle = Math.min(raw, 360 - raw);
      const aStr = Number.isInteger(angle) ? `${angle}°` : `${angle.toFixed(1)}°`;
      const { options, correctIndex } = buildDistinctOptions(
        aStr,
        [`${(angle + 15).toFixed(0)}°`, `${Math.abs(30 * h - 6 * m)}°`, `${(360 - angle).toFixed(0)}°`],
        rng
      );
      return {
        paramKey: `${h}-${m}`,
        prompt: `Find the smaller (acute/obtuse) angle between the hour hand and minute hand of an analog clock at ${h}:${m}.`,
        options,
        correctIndex,
        explanation: `Angle = |30H - 5.5M| = |30(${h}) - 5.5(${m})| = ${raw}°. Smaller angle = min(${raw}°, ${360 - raw}°) = ${aStr}.`,
        conceptHint: 'Use θ = |30H - 11M/2| and take min(θ, 360° - θ).',
      };
    },
  },
  {
    id: 'ct-log-1',
    subject: 'Critical Thinking',
    chapter: 'Syllogisms, Blood Relations & Direction',
    topicTag: 'Shortest Displacement',
    tier: 3,
    build: (rng) => {
      const k = rng.int(2, 6);
      const useSecond = rng.int(0, 1) === 1;
      const e = (useSecond ? 5 : 3) * k;
      const n = (useSecond ? 12 : 4) * k;
      const hyp = (useSecond ? 13 : 5) * k;
      const { options, correctIndex } = buildDistinctOptions(
        `${hyp} m`,
        [`${e + n} m`, `${n - e} m`, `${hyp + k} m`],
        rng
      );
      return {
        paramKey: `${k}-${useSecond}`,
        prompt: `A student walks ${e} m due East, turns left and walks ${n} m due North. What is the straight-line displacement from the starting point?`,
        options,
        correctIndex,
        explanation: `East and North are perpendicular: √(${e}² + ${n}²) = √(${e * e + n * n}) = ${hyp} m.`,
        conceptHint: 'Combine orthogonal displacements using Pythagoras theorem.',
      };
    },
  },
  {
    id: 'ct-log-2',
    subject: 'Critical Thinking',
    chapter: 'Syllogisms, Blood Relations & Direction',
    topicTag: 'Truth-Teller Deduction',
    tier: 5,
    build: (rng) => {
      const names = rng.shuffle(['Aarav', 'Bhavna', 'Chirag', 'Diya', 'Eshan']);
      const a = names[0];
      const b = names[1];
      const c = names[2];
      const item = rng.pick(['golden pass', 'laboratory key', 'olympiad badge', 'cipher card']);
      const prompt = `${a}, ${b}, and ${c} are interviewed about a missing ${item} held by exactly ONE of them. Exactly ONE student tells the truth and the other TWO lie:\n• ${a}: "I have the ${item}."\n• ${b}: "I do NOT have the ${item}."\n• ${c}: "${a} is lying."\nWho holds the ${item}?`;
      const { options, correctIndex } = buildDistinctOptions(
        b,
        [a, c, 'Cannot be determined'],
        rng
      );
      return {
        paramKey: `${a}-${b}-${c}-${item}`,
        prompt,
        options,
        correctIndex,
        explanation: `Test each suspect with "exactly 1 truth-teller": If ${a} has it, both ${a} and ${b} tell the truth (2 truths). If ${c} has it, both ${b} and ${c} tell the truth (2 truths). Only when ${b} has it are ${a} and ${b} lying while ${c} alone tells the truth.`,
        conceptHint: 'Test each of the 3 suspects and count how many statements evaluate to true.',
      };
    },
  },
  {
    id: 'bio-cell-3',
    subject: 'Biology',
    chapter: 'The Fundamental Unit of Life',
    topicTag: 'Chromosome & Ploidy',
    tier: 5,
    build: (rng) => {
      const n = rng.int(4, 23);
      const diploid = 2 * n;
      const askMeiosis = rng.int(0, 1) === 0;
      const ans = askMeiosis ? n : diploid;
      const { options, correctIndex } = buildDistinctOptions(
        `${ans}`,
        [`${askMeiosis ? diploid : n}`, `${diploid * 2}`, `${n + 2}`],
        rng
      );
      return {
        paramKey: `${n}-${askMeiosis}`,
        prompt: `A somatic (body) cell of a plant species has ${diploid} chromosomes (2n = ${diploid}). How many chromosomes will each daughter cell contain after ${askMeiosis ? 'meiosis (gamete formation)' : 'equational mitosis'}?`,
        options,
        correctIndex,
        explanation: askMeiosis
          ? `Meiosis is reductional division producing haploid (n) gametes: ${diploid} ÷ 2 = ${n} chromosomes.`
          : `Mitosis is equational division preserving the diploid (2n) chromosome number: ${diploid} chromosomes.`,
        conceptHint: 'Mitosis preserves chromosome count (2n → 2n); meiosis halves it (2n → n).',
      };
    },
  },
  {
    id: 'chem-str-3',
    subject: 'Chemistry',
    chapter: 'Structure of the Atom',
    topicTag: 'Ion Subatomic Particles',
    tier: 5,
    build: (rng) => {
      const ion = rng.pick([
        { sym: 'Al³⁺', Z: 13, A: 27, e: 10 },
        { sym: 'Mg²⁺', Z: 12, A: 24, e: 10 },
        { sym: 'O²⁻', Z: 8, A: 16, e: 10 },
        { sym: 'Cl⁻', Z: 17, A: 35, e: 18 },
        { sym: 'Ca²⁺', Z: 20, A: 40, e: 18 },
        { sym: 'N³⁻', Z: 7, A: 14, e: 10 },
      ]);
      const p = ion.Z;
      const n = ion.A - ion.Z;
      const correct = `${p} protons, ${n} neutrons, ${ion.e} electrons`;
      const { options, correctIndex } = buildDistinctOptions(
        correct,
        [
          `${p} protons, ${n} neutrons, ${p} electrons`,
          `${ion.e} protons, ${n} neutrons, ${p} electrons`,
          `${p} protons, ${ion.A} neutrons, ${ion.e} electrons`,
        ],
        rng
      );
      return {
        paramKey: ion.sym,
        prompt: `Determine the number of protons, neutrons, and electrons in the ion ${ion.sym} (Atomic number Z = ${ion.Z}, Mass number A = ${ion.A}).`,
        options,
        correctIndex,
        explanation: `Protons = Z = ${p}. Neutrons = A - Z = ${ion.A} - ${ion.Z} = ${n}. Because of the ionic charge, electrons = ${ion.e}.`,
        conceptHint: 'Cations (+) have fewer electrons than protons; anions (-) have more electrons than protons.',
      };
    },
  },
];
