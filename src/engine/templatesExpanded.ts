import { buildDistinctOptions, SeededRNG } from './prng';
import { DifficultyTier, SubjectId } from '../types/nstse';
import { QuestionTemplate } from './templatesMathPhysics';

type Exercise = {
  prompt: string;
  answer: string;
  alternatives: string[];
  explanation: string;
  hint: string;
};
type Builder = (rng: SeededRNG) => Exercise;

function numeric(
  prompt: string, answer: number, explanation: string, hint: string,
  unit = '', alternatives = [answer + 1, answer - 1, answer + 2]
): Exercise {
  const format = (n: number) => String(Number(n.toFixed(6))) + unit;
  return { prompt, answer: format(answer), alternatives: alternatives.map(format), explanation, hint };
}

function choice(prompt: string, answer: string, alternatives: string[], explanation: string, hint: string): Exercise {
  return { prompt, answer, alternatives, explanation, hint };
}

const mathematics: Record<string, Builder[]> = {
  'Number Systems': [
    r => {
      const a = r.int(2, 12);
      return numeric('Find the value of 2^' + a + '.', 2 ** a, 'Multiply 2 by itself ' + a + ' times.', 'An exponent counts repeated factors.');
    },
    r => {
      const a = r.int(2, 9), b = r.int(2, 5);
      return numeric('Simplify √' + (a * a * b) + ' / √' + b + '.', a, 'Cancel √' + b + ' to obtain √' + a * a + ' = ' + a + '.', 'Use the quotient rule for square roots.');
    },
    r => {
      const a = r.int(2, 12), b = r.int(2, 7);
      return numeric('Find (2^' + a + ' × 4^' + b + ') / 2^' + b + ' as a power of 2. What is the exponent?', a + b, 'Rewrite 4 as 2². The exponent is ' + a + ' + 2 × ' + b + ' − ' + b + ' = ' + (a + b) + '.', 'Express all powers with the same base.');
    },
    r => {
      const a = r.int(2, 9), b = r.int(2, 7);
      return numeric('Find (√' + a + ' + √' + b + ')² + (√' + a + ' − √' + b + ')².', 2 * (a + b), 'The cross terms cancel, leaving 2(' + a + ' + ' + b + ') = ' + 2 * (a + b) + '.', 'Use (x+y)² + (x−y)² = 2(x²+y²).', '', [a + b, 4 * (a + b), 2 * (a + b) + 1]);
    },
    r => {
      const a = r.int(2, 8), b = r.int(1, 5);
      const answer = 2 * (a * a + 6 * a * b + b * b);
      return numeric('Find (√' + a + ' + √' + b + ')⁴ + (√' + a + ' − √' + b + ')⁴.', answer, 'Expand both fourth powers. Odd powers of the second radical cancel, leaving 2(' + a + '² + 6 × ' + a + ' × ' + b + ' + ' + b + '²) = ' + answer + '.', 'Use the fourth-power identities for a sum and a difference.');
    },
  ],
  'Polynomials': [
    r => {
      const a = r.int(2, 8), x = r.int(1, 5);
      return numeric('For P(x) = ' + a + 'x + 3, find P(' + x + ').', a * x + 3, 'Substitute ' + x + ' for x.', 'Replace the variable with its given value.');
    },
    r => {
      const a = r.int(2, 9);
      return numeric('In (x + ' + a + ')², what is the coefficient of x?', 2 * a, 'Expanding gives x² + ' + 2 * a + 'x + ' + a * a + '.', 'Use (x+a)² = x² + 2ax + a².');
    },
    r => {
      const a = r.int(2, 6), b = r.int(1, 7);
      return numeric('Find the remainder when x³ + ' + a + 'x + ' + b + ' is divided by x − 2.', 8 + 2 * a + b, 'By the remainder theorem, P(2) = 8 + ' + 2 * a + ' + ' + b + '.', 'The remainder on division by x−a is P(a).');
    },
    r => {
      const a = r.int(2, 8);
      return numeric('If x + 1/x = ' + a + ', find x³ + 1/x³.', a ** 3 - 3 * a, 'Expand (x+1/x)³ and subtract 3(x+1/x).', 'Use the cube of a sum.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(1, 6);
      const p = 1 + a + b, q = -1 + a - b;
      return numeric('P(x) = x³ + ax² + bx. If P(1) = ' + p + ' and P(−1) = ' + q + ', find ab.', a * b, 'Adding the equations gives 2a = ' + (p + q) + '. Subtracting gives 2b + 2 = ' + (p - q) + '. Thus a = ' + a + ' and b = ' + b + '.', 'Add and subtract the two evaluations to isolate the coefficients.');
    },
  ],
  'Coordinate Geometry': [
    r => {
      const x = r.int(1, 12), y = r.int(1, 12);
      return choice('In which quadrant is the point (−' + x + ', ' + y + ')?', 'Quadrant II', ['Quadrant I', 'Quadrant III', 'Quadrant IV'], 'The x-coordinate is negative and the y-coordinate is positive.', 'Check the signs of both coordinates.');
    },
    r => {
      const x = r.int(2, 15), y = r.int(2, 15);
      return numeric('What is the distance of P(−' + x + ', ' + y + ') from the x-axis?', y, 'The distance from the x-axis is the absolute y-coordinate, ' + y + '.', 'Distance from the x-axis is |y|.');
    },
    r => {
      const k = r.int(2, 10);
      return numeric('Find the distance between A(0, 0) and B(' + 3 * k + ', ' + 4 * k + ').', 5 * k, 'The horizontal and vertical differences form a 3:4:5 right triangle scaled by ' + k + '.', 'Use the distance formula.');
    },
    r => {
      const a = r.int(2, 12), b = r.int(2, 12);
      return numeric('M(' + a + ', 4) is the midpoint of A(' + b + ', 2) and B. Find the sum of the coordinates of B.', 2 * a - b + 6, 'The x-coordinate of B is 2 × ' + a + ' − ' + b + '. Its y-coordinate is 2 × 4 − 2 = 6.', 'Work backward from the midpoint.');
    },
    r => {
      const a = r.int(2, 8), b = r.int(2, 8);
      return numeric('A triangle has vertices (0, 0), (' + (2 * a) + ', 0), and (' + a + ', ' + (2 * b) + '). Find its area in square units.', 2 * a * b, 'The base is ' + 2 * a + ' and the perpendicular height is ' + 2 * b + '. Area = ½ × base × height.', 'Use the x-axis as the base.');
    },
  ],
  'Linear Equations in Two Variables': [
    r => {
      const a = r.int(2, 9), b = r.int(1, 8);
      return numeric('For x + y = ' + (a + b) + ', find y when x = ' + a + '.', b, 'Subtract ' + a + ' from both sides.', 'Isolate y.');
    },
    r => {
      const a = r.int(2, 6), x = r.int(1, 7), y = r.int(1, 7);
      return numeric('If ' + a + 'x + y = ' + (a * x + y) + ', find y when x = ' + x + '.', y, 'Substitute x = ' + x + ' and subtract ' + a * x + '.', 'Substitute a coordinate into the equation.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(2, 7);
      return numeric('For the line ' + a + 'x + ' + b + 'y = ' + a * b + ', what is its x-intercept?', b, 'At the x-intercept y = 0, so ' + a + 'x = ' + a * b + ' and x = ' + b + '.', 'Set y to zero.');
    },
    r => {
      const a = r.int(2, 6), x = r.int(2, 8), y = r.int(2, 8);
      return numeric('A notebook costs ' + a + ' units and a pen costs 2 units. A purchase costs ' + (a * x + 2 * y) + ' units and includes ' + x + ' notebooks. How many pens were bought?', y, 'The notebooks cost ' + a * x + ' units. Divide the remaining ' + 2 * y + ' units by 2.', 'Model the total cost with a linear equation.');
    },
    r => {
      const a = r.int(2, 6), b = r.int(2, 6);
      return numeric('For positive integers x and y satisfying ' + a + 'x + ' + b + 'y = ' + (2 * a * b) + ', how many solutions are there if x must be a multiple of ' + b + '?', 1, 'Write x = ' + b + 'k. Then y = ' + a + '(2−k). Both are positive only for k = 1.', 'Use the divisibility condition and positivity together.', '', [0, 2, 3]);
    },
  ],
  'Introduction to Euclid’s Geometry': [
    r => choice('Which statement best describes a point in Euclidean geometry?', 'It has position and no dimensions', ['It has length only', 'It has area', 'It has volume'], 'A point indicates position and has no size.', 'Recall the basic geometric definitions.'),
    r => choice('Which Euclidean postulate permits extending a finite straight line indefinitely?', 'The second postulate', ['The first postulate', 'The third postulate', 'The fourth postulate'], 'Euclid’s second postulate allows a finite straight line to be extended continuously.', 'Distinguish the first four postulates.'),
    r => {
      const a = r.int(3, 20);
      return numeric('If AB = AC = ' + a + ' cm and AD = AE = 2 cm, what is AB + AD?', a + 2, 'Adding equals to equals gives equal totals. Both sums are ' + (a + 2) + ' cm.', 'Use the common notion that equals added to equals give equal wholes.', ' cm');
    },
    r => {
      const a = r.int(4, 18), b = r.int(1, 3);
      return numeric('AB = CD = ' + a + ' cm. Remove ' + b + ' cm from AB, then add a segment of ' + b + ' cm to the remainder. By how many cm does the resulting length exceed CD?', 0, 'Subtracting and then adding the same length restores AB, which equals CD.', 'Apply the common notions about equal quantities.', ' cm');
    },
    r => choice('Points A, B and C lie on a straight line, with B between A and C. Points D, E and F are also collinear, with E between D and F. If AB = DE and AC = DF, which conclusion follows from subtracting equals from equals?', 'BC = EF', ['AB = EF', 'BC = DF', 'AC = DE'], 'Since BC = AC − AB and EF = DF − DE, the two remainders are equal.', 'Express each remaining segment as a difference.'),
  ],
  'Lines and Angles': [
    r => {
      const a = r.int(20, 150);
      return numeric('Two adjacent angles form a straight line. One is ' + a + '°. Find the other.', 180 - a, 'A linear pair sums to 180°.', 'Subtract the given angle from 180°.', '°');
    },
    r => {
      const a = r.int(20, 160);
      return numeric('Two lines intersect. One angle is ' + a + '°. Find its vertically opposite angle.', a, 'Vertically opposite angles are equal.', 'Identify the opposite angle at the intersection.', '°');
    },
    r => {
      const a = r.int(30, 85);
      return numeric('A transversal crosses two parallel lines. An interior angle is ' + a + '°. Find the interior angle on the same side of the transversal at the other intersection.', 180 - a, 'Co-interior angles sum to 180° for parallel lines.', 'Use the co-interior angle rule.', '°');
    },
    r => {
      const a = r.int(10, 30);
      return numeric('A linear pair has angles (3x + ' + a + ')° and (2x + ' + (180 - a - 5 * 20) + ')°. Find x.', 20, 'The angles sum to 180°, so 5x + 80 = 180 and x = 20.', 'Form an equation using the linear pair.');
    },
    r => {
      const x = r.int(5, 20), a = r.int(10, 20);
      return numeric('Two parallel lines are cut by a transversal. Alternate interior angles are (4x + ' + a + ')° and (2x + ' + (2 * x + a) + ')°. Find x.', x, 'Set the angles equal: 4x + ' + a + ' = 2x + ' + (2 * x + a) + '. Subtract 2x + ' + a + ' from both sides.', 'Alternate interior angles are equal.');
    },
  ],
  'Triangles': [
    r => {
      const a = r.int(30, 70), b = r.int(30, 70);
      return numeric('Two angles of a triangle are ' + a + '° and ' + b + '°. Find the third.', 180 - a - b, 'The three interior angles sum to 180°.', 'Use the triangle angle sum.', '°');
    },
    r => {
      const a = r.int(25, 75);
      return numeric('An isosceles triangle has vertex angle ' + a + '°. Find either base angle.', (180 - a) / 2, 'The two base angles are equal and share the remaining ' + (180 - a) + '°.', 'Subtract the vertex angle and divide by two.', '°');
    },
    r => {
      const k = r.int(2, 9);
      return numeric('A right triangle has legs ' + 3 * k + ' cm and ' + 4 * k + ' cm. Find its hypotenuse.', 5 * k, 'By Pythagoras, c² = (' + 3 * k + ')² + (' + 4 * k + ')².', 'Use a² + b² = c².', ' cm');
    },
    r => {
      const a = r.int(5, 12), b = r.int(3, 5);
      return numeric('Two sides of a triangle are ' + a + ' cm and ' + b + ' cm. What is the greatest integer length in cm of the third side?', a + b - 1, 'The third side must be strictly less than ' + (a + b) + ' cm.', 'Apply the triangle inequality.', ' cm');
    },
    r => {
      const k = r.int(2, 8);
      return numeric('A triangle has sides 5k, 12k and 13k cm, where k = ' + k + '. Find its altitude to the longest side in cm, rounded to six decimal places.', 60 * k / 13, 'The area is ½ × 5k × 12k. Equate it to ½ × 13k × h, giving h = 60k/13 cm.', 'Find the area in two ways.', ' cm');
    },
  ],
  'Quadrilaterals': [
    r => {
      const a = r.int(55, 130);
      return numeric('One angle of a parallelogram is ' + a + '°. Find the opposite angle.', a, 'Opposite angles of a parallelogram are equal.', 'Use the opposite-angle property.', '°');
    },
    r => {
      const a = r.int(55, 130);
      return numeric('One angle of a parallelogram is ' + a + '°. Find an adjacent angle.', 180 - a, 'Adjacent angles of a parallelogram sum to 180°.', 'Subtract from 180°.', '°');
    },
    r => {
      const a = r.int(4, 18);
      return numeric('The diagonals of a parallelogram intersect at O. If AO = ' + a + ' cm, find diagonal AC.', 2 * a, 'The diagonals bisect each other, so AC = 2AO.', 'Use diagonal bisection.', ' cm');
    },
    r => {
      const a = r.int(4, 15), b = r.int(2, 8);
      return numeric('A trapezium has parallel sides ' + a + ' cm and ' + (a + 2 * b) + ' cm and height ' + b + ' cm. Find its area.', (a + b) * b, 'Area = ½ × sum of parallel sides × height = ' + (a + b) * b + ' cm².', 'Use the average of the parallel sides.', ' cm²');
    },
    r => {
      const k = r.int(2, 9);
      return numeric('A rhombus has diagonals ' + 6 * k + ' cm and ' + 8 * k + ' cm. Find its perimeter.', 20 * k, 'The diagonals bisect at right angles. Half-diagonals are 3k and 4k, so each side is 5k.', 'Use Pythagoras on the half-diagonals.', ' cm');
    },
  ],
  'Circles': [
    r => {
      const a = r.int(3, 18);
      return numeric('A circle has radius ' + a + ' cm. Find its diameter.', 2 * a, 'The diameter is twice the radius.', 'Use d = 2r.', ' cm');
    },
    r => {
      const a = r.int(40, 160);
      return numeric('An arc subtends ' + a + '° at the centre of a circle. Find the angle it subtends at a point on the remaining circumference.', a / 2, 'The angle at the centre is twice the angle at the circumference on the same arc.', 'Use the central angle theorem.', '°');
    },
    r => {
      const k = r.int(1, 5);
      return numeric('A circle has radius ' + 5 * k + ' cm. A chord is ' + 3 * k + ' cm from the centre. Find the chord length.', 8 * k, 'The perpendicular from the centre bisects the chord. Half the chord is √(25k²−9k²) = 4k.', 'Use a right triangle with the radius as hypotenuse.', ' cm');
    },
    r => {
      const a = r.int(60, 150);
      return numeric('A cyclic quadrilateral has one angle of ' + a + '°. Find the opposite angle.', 180 - a, 'Opposite angles in a cyclic quadrilateral are supplementary.', 'Use the cyclic quadrilateral theorem.', '°');
    },
    r => {
      const a = r.int(3, 9), b = r.int(2, 5);
      return numeric('Two chords intersect inside a circle at P. One chord is divided into lengths ' + a + ' and ' + b + ' cm. The other is divided into lengths ' + a * b + '/2 and x cm. Find x.', 2, 'The products of the segments of intersecting chords are equal: ' + a + ' × ' + b + ' = (' + a * b + '/2)x.', 'Use the intersecting-chords relation.', ' cm');
    },
  ],
  'Areas & Mensuration': [
    r => {
      const a = r.int(3, 18), b = r.int(2, 12);
      return numeric('Find the area of a rectangle of length ' + a + ' cm and width ' + b + ' cm.', a * b, 'Area = length × width.', 'Multiply the dimensions.', ' cm²');
    },
    r => {
      const k = r.int(2, 8);
      return numeric('Find the area of a triangle with base ' + 6 * k + ' cm and perpendicular height ' + 4 * k + ' cm.', 12 * k * k, 'Area = ½ × base × height.', 'Use the perpendicular height.', ' cm²');
    },
    r => {
      const k = r.int(1, 8);
      return numeric('A cube has side ' + k + ' cm. Find its total surface area.', 6 * k * k, 'A cube has six square faces, each of area ' + k * k + ' cm².', 'Use 6a².', ' cm²');
    },
    r => {
      const k = r.int(1, 6);
      return numeric('A cylinder has radius ' + 3 * k + ' cm and height ' + 4 * k + ' cm. What is the coefficient of π in its volume in cm³?', 36 * k ** 3, 'Volume = πr²h = π × (3k)² × 4k = 36k³π.', 'Use the base area times height.');
    },
    r => {
      const k = r.int(1, 7);
      return numeric('A solid cylinder of radius ' + (3 * k) + ' cm and height ' + (8 * k) + ' cm is melted into spheres of radius ' + k + ' cm. With no material lost, how many spheres are formed?', 54, 'Divide π(3k)²(8k) by (4/3)πk³. The ratio is 54.', 'Conserve volume when a solid is recast.');
    },
  ],
  'Sequences, Progressions, and Probability': [
    r => {
      const a = r.int(2, 15), d = r.int(2, 8);
      return numeric('Find the next term of the arithmetic sequence ' + [a, a + d, a + 2 * d, a + 3 * d].join(', ') + '.', a + 4 * d, 'Each term increases by ' + d + '.', 'Find the common difference.');
    },
    r => {
      const a = r.int(1, 10), d = r.int(2, 8);
      return numeric('An arithmetic progression starts at ' + a + ' with common difference ' + d + '. Find its 8th term.', a + 7 * d, 'The nth term is a + (n−1)d.', 'Count seven increments from the first term.');
    },
    r => {
      const a = r.int(1, 9), d = r.int(2, 7);
      return numeric('Find the sum of the first 10 terms of an arithmetic progression with first term ' + a + ' and difference ' + d + '.', 5 * (2 * a + 9 * d), 'Use Sₙ = n[2a+(n−1)d]/2.', 'Apply the arithmetic series sum.');
    },
    r => {
      const n = r.int(3, 12), k = r.int(1, n - 1);
      return numeric('A bag contains ' + k + ' red and ' + (n - k) + ' blue equally likely counters. What percentage chance is there of drawing a red counter? Round to two decimal places if needed.', Number((100 * k / n).toFixed(2)), 'Divide the ' + k + ' red counters by ' + n + ' and multiply by 100.', 'Divide favorable outcomes by total outcomes.', '%');
    },
    r => {
      const a = r.int(2, 8), d = r.int(2, 6);
      const total = a + d;
      return choice('A bag contains ' + a + ' red and ' + d + ' blue counters. Two are drawn without replacement. What is the probability that both are red?', a * (a - 1) + '/' + (total * (total - 1)), ['0', '1', a + '/' + total], 'Multiply the probability of red on the first draw by the probability of red on the second draw.', 'The total and red count each decrease by one after a red draw.');
    },
  ],
};

const criticalThinking: Record<string, Builder[]> = {
  'Logical & Inductive Reasoning': [
    r => {
      const a = r.int(2, 12), d = r.int(2, 7);
      return numeric('What comes next in the pattern ' + [a, a + d, a + 2 * d, a + 3 * d].join(', ') + '?', a + 4 * d, 'The difference is always ' + d + '.', 'Look for a repeated change.');
    },
    r => {
      const a = r.int(1, 9);
      return numeric('All members of group A are in group B. There are ' + a + ' members in A. What is the minimum possible number in B?', a, 'B must contain every member of A and may contain no additional members.', 'Use the meaning of a subset.');
    },
    r => {
      const a = r.int(2, 8), d = r.int(2, 5);
      const terms = [0, 1, 2, 3, 4].map(n => a + d * n * n);
      return numeric('Assuming a constant second difference, what comes next in ' + terms.join(', ') + '?', a + 25 * d, 'The terms follow ' + a + ' + ' + d + 'n² starting at n = 0.', 'Compare successive differences and then their differences.');
    },
    r => choice('All poets in a club are readers. Some readers are musicians. No musician is a pilot. Which conclusion must follow?', 'Some readers are not pilots', ['All poets are musicians', 'No reader is a pilot', 'All pilots are poets'], 'The readers who are musicians cannot be pilots. The premises give no such restriction on all other readers.', 'Combine the existence statement with the exclusion.'),
    r => {
      const n = r.int(8, 20);
      return choice('A researcher observes that the first ' + n + ' terms of a sequence are even. A colleague claims every term is even. Which additional evidence would disprove the claim?', 'One later term is odd', ['Another even term', 'The first term is divisible by 4', 'A second observer confirms the first ' + n + ' terms'], 'A single counterexample disproves a universal claim. Further confirming examples cannot establish it for every term.', 'Look for a counterexample to the universal statement.');
    },
  ],
  'Conscious Application in Real Life': [
    r => {
      const a = r.int(15, 60), n = r.int(2, 6);
      return numeric('A student reads ' + a + ' pages each day for ' + n + ' days. How many pages are read?', a * n, 'Multiply pages per day by days.', 'Keep the units consistent.', ' pages');
    },
    r => {
      const price = r.pick([80, 120, 160, 200, 240]), discount = 25;
      return numeric('A school bag costs ' + price + ' units and is discounted by ' + discount + '%. What is the sale price?', price * 0.75, 'The discount is one quarter of the price. Pay the remaining three quarters.', 'Subtract the discount from the original price.', ' units');
    },
    r => {
      const a = r.int(3, 9), b = r.int(2, 5);
      return numeric('A bus travels ' + 60 * a + ' km in ' + a + ' hours, then ' + 40 * b + ' km in ' + b + ' hours. What is its average speed for the whole trip, rounded to six decimal places?', (60 * a + 40 * b) / (a + b), 'Divide total distance ' + (60 * a + 40 * b) + ' km by total time ' + (a + b) + ' h.', 'Average speed is total distance divided by total time.', ' km/h');
    },
    r => {
      const a = r.int(2, 8), b = r.int(2, 6);
      return numeric('A tank initially contains ' + 20 * a + ' L. A tap adds 6 L/min and a drain removes 2 L/min. After ' + b + ' minutes the drain closes. How many litres are in the tank 3 minutes later?', 20 * a + 4 * b + 18, 'The first stage adds 4 × ' + b + ' L. The second adds 6 × 3 = 18 L.', 'Calculate the net rate separately for each stage.', ' L');
    },
    r => {
      const a = r.int(2, 8);
      return numeric('A household uses ' + (100 * a) + ' kWh in a month. Its first 100 kWh cost 2 units each and all remaining kWh cost 3 units each. A change reduces usage by 25%, with the same tariff. How many units does the household save?', 75 * a, 'Both usage levels are at least 100 kWh. The reduction is 25% of ' + 100 * a + ' = ' + 25 * a + ' kWh, all at 3 units each.', 'Apply the tariff bands separately to each bill.', ' units');
    },
  ],
  'Tactics & Strategies in Decision Making': [
    r => {
      const a = r.int(3, 10), b = r.int(2, a - 1);
      return numeric('Two routes take ' + a + ' and ' + b + ' minutes. If the only goal is to minimize travel time, how many minutes does the faster route save?', a - b, 'Subtract the shorter time from the longer time.', 'Identify the stated objective.', ' min');
    },
    r => {
      const a = r.int(3, 8), b = r.int(2, 5);
      return numeric('A team has ' + (a + b) + ' hours. Task A takes ' + a + ' hours and must be completed first. How many hours remain for task B?', b, 'Subtract the mandatory first task from the available time.', 'Respect the order constraint.', ' h');
    },
    r => {
      const a = r.int(4, 12);
      return numeric('Plan A costs ' + (a * 3) + ' units for ' + a + ' items. Plan B costs ' + (a * 4) + ' units for ' + (a * 2) + ' items. How many units per item does the cheaper plan save?', 1, 'A costs 3 units per item and B costs 2 units per item.', 'Compare unit costs using the same basis.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(2, 7);
      return numeric('A team has two workers. Task A takes ' + (2 * a) + ' hours, B takes ' + (2 * b) + ' hours and C takes 2 hours. C can start only after A and B finish. What is the shortest total completion time if A and B can run in parallel?', 2 * Math.max(a, b) + 2, 'Start A and B together, wait for the longer task, then spend 2 hours on C.', 'Identify the dependency and the critical path.', ' h');
    },
    r => {
      const a = r.int(2, 6);
      return choice('A club must transport ' + (18 * a) + ' students. A van has ' + (8 * a) + ' passenger seats and costs 5 units to hire. A bus has ' + (20 * a) + ' passenger seats and costs 11 units. Each vehicle can make one trip. Which plan meets the requirement at lowest cost?', 'One bus', ['Two vans', 'Three vans', 'One van'], 'One bus meets the capacity requirement and costs 11. Two vans cost 10 but lack seats. Three vans cost 15.', 'Check feasibility before comparing costs.');
    },
  ],
  'Higher-Order Thinking (HOTS)': [
    r => {
      const a = r.int(2, 8);
      return numeric('A cube has side length ' + a + ' cm. How many small 1 cm cubes fill it?', a ** 3, 'There are ' + a + ' layers of ' + a + ' × ' + a + ' cubes.', 'Visualize the cube as equal layers.');
    },
    r => {
      const a = r.int(3, 12), b = r.int(2, 8);
      return numeric('A student walks ' + a + ' m east, ' + b + ' m north and ' + a + ' m west. How far north of the start is the student?', b, 'East and west cancel, leaving ' + b + ' m north.', 'Track each direction separately.', ' m');
    },
    r => {
      const a = r.int(20, 35), b = r.int(15, 25), both = r.int(5, 12), total = a + b + 10;
      return numeric('Of ' + total + ' students, ' + a + ' study art, ' + b + ' study music, and ' + both + ' study both. How many study exactly one of the two?', a + b - 2 * both, 'The sum counts each student in both groups twice. Subtract twice the overlap.', 'Use inclusion and exclusion.');
    },
    r => {
      const a = r.int(3, 9);
      return numeric('A cube is painted on every face and cut into ' + a + ' × ' + a + ' × ' + a + ' equal cubes. How many small cubes have exactly one painted face?', 6 * (a - 2) ** 2, 'Each face has an interior square of (' + a + '−2)² cubes. Multiply by six.', 'Exclude edges and corners.');
    },
    r => {
      const a = r.int(3, 7);
      return numeric('A cube is painted on every face, then cut into ' + a + '³ equal cubes. All cubes with at least two painted faces are removed. How many cubes remain?', a ** 3 - 12 * (a - 2) - 8, 'Remove 8 corner cubes and 12 × (' + a + '−2) edge-interior cubes from the total ' + a ** 3 + '.', 'Count the removed corners and edge interiors separately.');
    },
  ],
  'Coding & Decoding': [
    r => {
      const shift = r.int(1, 5), letter = r.int(0, 20);
      const from = String.fromCharCode(65 + letter), to = String.fromCharCode(65 + letter + shift);
      return choice('A code shifts every letter forward by ' + shift + ' places. What is the code for ' + from + '?', to, ['A', 'M', 'Z'].filter(s => s !== to).concat(['B', 'C', 'D']), 'Move ' + shift + ' places forward from ' + from + ' to get ' + to + '.', 'Count positions in the alphabet.');
    },
    r => {
      const a = r.int(2, 8), b = r.int(2, 8);
      return numeric('In a code, each letter is replaced by its position in the alphabet (A = 1). What is the sum of the codes for letters at positions ' + a + ' and ' + b + '?', a + b, 'The two codes are ' + a + ' and ' + b + '. Add them.', 'Use alphabet positions.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(2, 7);
      return numeric('In a symbol code, x ★ y means 2x + y. Find ' + a + ' ★ ' + b + '.', 2 * a + b, 'Substitute into the rule: 2 × ' + a + ' + ' + b + '.', 'Replace the symbol with its defined operation.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(2, 7), c = r.int(2, 5);
      return numeric('The code defines x ★ y = x + 2y. Evaluate (' + a + ' ★ ' + b + ') ★ ' + c + '.', a + 2 * b + 2 * c, 'First compute the bracket: ' + (a + 2 * b) + '. Then add twice ' + c + '.', 'Evaluate the inner coded operation first.');
    },
    r => {
      const a = r.int(2, 7), b = r.int(2, 6), c = r.int(2, 5);
      return numeric('Two codes are defined by x ★ y = 2x + y and x ◆ y = x − y. Evaluate (' + a + ' ★ ' + b + ') ◆ (' + b + ' ★ ' + c + ').', 2 * a + b - c, 'The first bracket is ' + (2 * a + b) + ' and the second is ' + (2 * b + c) + '. Subtract to get ' + (2 * a + b - c) + '.', 'Decode each bracket before combining the results.');
    },
  ],
};

function makeTemplates(subject: SubjectId, chapters: Record<string, Builder[]>): QuestionTemplate[] {
  return Object.entries(chapters).flatMap(([chapter, levels], chapterIndex) =>
    levels.map((buildExercise, levelIndex) => ({
      id: 'expanded-' + (subject === 'Mathematics' ? 'math' : 'ct') + '-' + chapterIndex + '-' + (levelIndex + 1),
      subject,
      chapter,
      topicTag: chapter,
      tier: (levelIndex + 1) as DifficultyTier,
      build: (rng: SeededRNG) => {
        const exercise = buildExercise(rng);
        const { options, correctIndex } = buildDistinctOptions(exercise.answer, exercise.alternatives, rng);
        return {
          paramKey: exercise.prompt,
          prompt: exercise.prompt,
          options,
          correctIndex,
          explanation: exercise.explanation,
          conceptHint: exercise.hint,
        };
      },
    }))
  );
}

export const EXPANDED_TEMPLATES = [
  ...makeTemplates('Mathematics', mathematics),
  ...makeTemplates('Critical Thinking', criticalThinking),
];
