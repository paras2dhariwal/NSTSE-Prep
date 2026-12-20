import { SeededRNG, buildDistinctOptions } from './prng';
import { DifficultyTier } from '../types/nstse';
import { QuestionTemplate } from './templatesMathPhysics';

// Parameterized problems provide additional distinct questions when a small
// template family runs out of examples.
export function buildAdditionalExercise(chapter: string, tier: DifficultyTier, rng: SeededRNG): ReturnType<QuestionTemplate['build']> | null {
  const a = rng.int(2, 35), b = rng.int(2, 30), c = rng.int(2, 20);
  let prompt = '', answer = 0, explanation = '';
  switch (chapter) {
    case 'Number Systems':
      answer = (a * a + b * b) * tier;
      prompt = 'Find ' + tier + ' times the sum of the squares of ' + a + ' and ' + b + '.';
      explanation = 'Square each number, add, and multiply by ' + tier + '.';
      break;
    case 'Polynomials':
      answer = a * tier ** 2 + b * tier + c;
      prompt = 'Find P(' + tier + ') for P(x) = ' + a + 'x² + ' + b + 'x + ' + c + '.';
      explanation = 'Substitute ' + tier + ' for x and evaluate.';
      break;
    case 'Coordinate Geometry':
      answer = (a + c) * tier + b;
      prompt = 'A(' + (-a) + ', ' + b + ') and B(' + c + ', ' + b + ') lie on a horizontal line. Move ' + tier + ' times the distance AB upward from A. What is the new y-coordinate?';
      explanation = 'AB = ' + (a + c) + '. Add ' + tier + ' times this distance to the original y-coordinate.';
      break;
    case 'Linear Equations in Two Variables':
      answer = b * tier + c;
      prompt = 'For ' + a + 'x + y = ' + (a * tier + answer) + ', find y when x = ' + tier + '.';
      explanation = 'Subtract ' + (a * tier) + ' from both sides.';
      break;
    case 'Introduction to Euclid’s Geometry':
      answer = a + b * tier;
      prompt = 'A segment AB has length ' + a + ' cm. Append ' + tier + ' segments of length ' + b + ' cm in a straight line without overlap. What is the total length in cm?';
      explanation = 'Add the equal segments to AB using the common notion about adding equals.';
      break;
    case 'Lines and Angles':
      answer = (180 - a) / (tier + 1);
      prompt = 'A straight angle is divided into an angle of ' + a + '° and ' + (tier + 1) + ' equal angles. Find each equal angle in degrees, rounded to six decimal places.';
      explanation = 'Subtract ' + a + ' from 180 and divide by ' + (tier + 1) + '.';
      break;
    case 'Triangles':
      answer = (a + b) * tier / 2;
      prompt = 'A triangle has base ' + (a + b) + ' cm and perpendicular height ' + tier + ' cm. Find its area in cm².';
      explanation = 'Area is half the base times the perpendicular height.';
      break;
    case 'Quadrilaterals':
      answer = (a + b) * tier;
      prompt = 'A parallelogram has base ' + (a + b) + ' cm and height ' + tier + ' cm. Find its area in cm².';
      explanation = 'Multiply the base by the perpendicular height.';
      break;
    case 'Circles':
      answer = (a + b) ** 2 - a ** 2;
      prompt = 'Two concentric circles have radii ' + a + ' and ' + (a + b) + ' cm. Find the coefficient of π in the area between them.';
      explanation = 'Subtract the square of the smaller radius from the square of the larger radius.';
      break;
    case 'Areas & Mensuration':
      answer = a * b * tier;
      prompt = 'A rectangular box is ' + a + ' cm long, ' + b + ' cm wide and ' + tier + ' cm high. Find its volume in cm³.';
      explanation = 'Multiply length, width and height.';
      break;
    case 'Sequences, Progressions, and Probability':
      answer = a + (tier + 4) * b;
      prompt = 'An arithmetic progression begins at ' + a + ' and has difference ' + b + '. Find term ' + (tier + 5) + '.';
      explanation = 'Use a + (n − 1)d.';
      break;
    case 'Logical & Inductive Reasoning':
      answer = a + b * tier + c * tier * tier;
      prompt = 'Assume a quadratic pattern with nth term ' + c + 'n² + ' + b + 'n + ' + a + '. What is term ' + tier + '?';
      explanation = 'Substitute n = ' + tier + ' into the rule.';
      break;
    case 'Conscious Application in Real Life':
      answer = a * b + c * tier;
      prompt = 'A student saves ' + a + ' units per week for ' + b + ' weeks and receives ' + c + ' units on each of ' + tier + ' special occasions. How much is saved in total?';
      explanation = 'Add regular savings ' + a * b + ' and extra savings ' + c * tier + '.';
      break;
    case 'Tactics & Strategies in Decision Making':
      answer = Math.ceil(a / b) * c + tier;
      prompt = 'A team needs to move ' + a + ' boxes. A trip carries at most ' + b + ' boxes and costs ' + c + ' units. A fixed booking fee is ' + tier + ' units. What is the minimum total cost?';
      explanation = 'Round ' + a + '/' + b + ' up to whole trips, multiply by the trip cost, then add the fee.';
      break;
    case 'Higher-Order Thinking (HOTS)':
      answer = a + b - c + tier;
      prompt = 'In a group, ' + a + ' study art and ' + b + ' study music. Exactly ' + c + ' study both. Another ' + tier + ' study neither. How many are in the group?';
      if (c > Math.min(a, b)) return null;
      explanation = 'Add both group sizes, subtract the overlap and add those studying neither.';
      break;
    case 'Coding & Decoding':
      answer = (a + tier * b) * c;
      prompt = 'A code defines x ★ y = (' + tier + 'y + x) × ' + c + '. Decode ' + a + ' ★ ' + b + '.';
      explanation = 'Multiply ' + b + ' by ' + tier + ', add ' + a + ', then multiply by ' + c + '.';
      break;
    case 'The Fundamental Unit of Life':
      answer = a * b * tier;
      prompt = 'A microscope magnifies a cell image by ' + a + ' times. The actual cell length is ' + (b * tier) + ' micrometres. What is the image length in micrometres?';
      explanation = 'Image length equals actual length multiplied by magnification.';
      break;
    case 'Plant & Animal Tissues':
      answer = a * b * tier;
      prompt = 'A tissue sample has ' + a + ' rows of cells per layer, with ' + b + ' cells per row and ' + tier + ' layers. How many cells are counted?';
      explanation = 'Multiply rows per layer by cells per row and number of layers.';
      break;
    case 'Diversity in Living Organisms':
      answer = a * b + tier * c;
      prompt = 'A survey records ' + a + ' groups with ' + b + ' organisms each and ' + tier + ' other groups with ' + c + ' organisms each. How many organisms are recorded?';
      explanation = 'Add the counts from the two sets of groups.';
      break;
    case 'Why Do We Fall Ill':
      answer = a * b + c * tier;
      prompt = 'A health survey records ' + a + ' classes with ' + b + ' participants each and ' + tier + ' additional groups of ' + c + '. How many people participate?';
      explanation = 'Multiply the sizes within each set and add the results.';
      break;
    case 'Natural Resources & Food Improvement':
      answer = a * b * tier;
      prompt = 'A farm has ' + a + ' plots per field, ' + b + ' kilograms of grain per plot and ' + tier + ' fields. What is the total yield in kilograms?';
      explanation = 'Multiply plots per field by yield per plot and number of fields.';
      break;
    default:
      return null;
  }
  const format = (n: number) => String(Number(n.toFixed(6)));
  const { options, correctIndex } = buildDistinctOptions(format(answer),
    [format(answer + 1), format(answer + 2), format(answer - 1)], rng);
  return { paramKey: prompt, prompt, options, correctIndex, explanation, conceptHint: explanation };
}
