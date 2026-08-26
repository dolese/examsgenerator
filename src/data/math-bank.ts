// Curated Mathematics question bank written in NECTA house style.
//
// Every builder is modelled on a real past-paper item: part (a) is a plain
// skill item, part (b) puts the same skill in a Tanzanian context (shillings,
// shambas, buses, school registers), exactly as NECTA sets them. Numbers are
// re-drawn on each generation so the same blueprint never prints twice.

import { pick, ri, tsh, TZ_NAMES, TZ_PLACES, type Rand } from "@/lib/rand";

export interface QPart {
  /** "(a)", "(b) (i)" … left blank for single-part questions. */
  label?: string;
  text: string;
  options?: string[];
  /** Matching-items question: the cues printed as List A. */
  listA?: string[];
  /** Matching-items question: the responses printed as List B. */
  listB?: string[];
  /** Index into `options` of the correct choice, for the marking scheme. */
  answerIndex?: number;
  /** Matching-items question: the List B letter that answers each List A cue. */
  answerKey?: string[];
  /** What the marks are awarded for, on a question with no single answer. */
  markingGuide?: string;
  marks?: number;
}

export type Builder = (r: Rand) => QPart[];

const p = (label: string, text: string): QPart => ({ label, text });

/** adjacent, opposite, hypotenuse — exact ratios, so no tables are needed. */
const PYTHAGOREAN_TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
];
const one = (text: string): QPart[] => [{ text }];

/** Two distinct Tanzanian names, as NECTA uses in sharing questions. */
const twoNames = (r: Rand): [string, string] => {
  const first = pick(r, TZ_NAMES);
  let second = pick(r, TZ_NAMES);
  let guard = 0;
  while (second === first && guard++ < 8) second = pick(r, TZ_NAMES);
  return [first, second];
};

/* ------------------------------------------------------------------ */
/* PRIMARY (PSLE 04E) — multiple choice + short answer                 */
/* ------------------------------------------------------------------ */

/**
 * Shuffle the choices and report where the correct one landed, so the marking
 * scheme can name it. Returning both is what stops every answer being "A".
 */
const mcOptions = (
  r: Rand,
  correct: string,
  distractors: string[],
): { options: string[]; answerIndex: number } => {
  const all = [correct, ...distractors];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answerIndex: all.indexOf(correct) };
};

export const PRIMARY_OBJECTIVE: Record<string, Builder[]> = {
  "Mathematical operations": [
    (r) => {
      const a = ri(r, 12, 48) * 100;
      const b = ri(r, 3, 9);
      const c = ri(r, 2, 6);
      const ans = a - b * c;
      return [
        {
          text: `Work out: ${a} − ${b} × ${c}.`,
          ...mcOptions(r, `${ans}`, [`${(a - b) * c}`, `${ans + b}`, `${a - b - c}`]),
        },
      ];
    },
    (r) => {
      const q = ri(r, 6, 15);
      const d = ri(r, 3, 9);
      return [
        {
          text: `What is the remainder when ${q * d + 2} is divided by ${d}?`,
          ...mcOptions(r, "2", ["0", `${d - 2}`, `${q}`]),
        },
      ];
    },
  ],
  Fractions: [
    (r) => {
      const d = pick(r, [4, 5, 8, 10]);
      const n = ri(r, 1, d - 1);
      return [
        {
          text: `Express ${n}/${d} as a percentage.`,
          ...mcOptions(r, `${(n / d) * 100}%`, [`${n * d}%`, `${d - n}%`, `${(n / d) * 10}%`]),
        },
      ];
    },
  ],
  "Decimals and percentages": [
    (r) => {
      const price = ri(r, 4, 12) * 1000;
      const pct = pick(r, [10, 20, 25, 50]);
      const ans = (price * pct) / 100;
      return [
        {
          text: `A book costs ${tsh(price)}. Find ${pct}% of the price.`,
          ...mcOptions(r, tsh(ans), [tsh(ans * 2), tsh(price - ans), tsh(ans / 2)]),
        },
      ];
    },
  ],
  Measurements: [
    (r) => {
      const km = ri(r, 2, 9);
      return [
        {
          text: `Change ${km} kilometres into metres.`,
          ...mcOptions(r, `${km * 1000} m`, [`${km * 100} m`, `${km * 10} m`, `${km * 10000} m`]),
        },
      ];
    },
  ],
  Geometry: [
    (r) => {
      const a = ri(r, 30, 70);
      const b = ri(r, 30, 80);
      return [
        {
          text: `Two angles of a triangle are ${a}° and ${b}°. Find the third angle.`,
          ...mcOptions(r, `${180 - a - b}°`, [`${a + b}°`, `${360 - a - b}°`, `${90 - a}°`]),
        },
      ];
    },
  ],
  "Money and profit": [
    (r) => {
      const buy = ri(r, 5, 15) * 1000;
      const profit = ri(r, 1, 4) * 500;
      return [
        {
          text: `${pick(r, TZ_NAMES)} bought a basket of tomatoes for ${tsh(buy)} and sold it at ${tsh(buy + profit)}. What was the profit?`,
          ...mcOptions(r, tsh(profit), [tsh(buy), tsh(buy + profit), tsh(profit * 2)]),
        },
      ];
    },
  ],
  "Ratio and proportion": [
    (r) => {
      const total = ri(r, 4, 12) * 8000;
      const share = (total * 3) / 8;
      return [
        {
          text: `${tsh(total)} is shared between two pupils in the ratio 3 : 5. How much does the first pupil get?`,
          ...mcOptions(r, tsh(share), [tsh(total - share), tsh(total / 2), tsh(total / 8)]),
        },
      ];
    },
  ],
  "Time, speed and distance": [
    (r) => {
      const speed = ri(r, 40, 90);
      const hours = ri(r, 2, 5);
      return [
        {
          text: `A bus from ${pick(r, TZ_PLACES)} travels at ${speed} km/h for ${hours} hours. What distance does it cover?`,
          ...mcOptions(r, `${speed * hours} km`, [
            `${speed + hours} km`,
            `${speed * hours * 2} km`,
            `${Math.round(speed / hours)} km`,
          ]),
        },
      ];
    },
  ],
  Algebra: [
    (r) => {
      const x = ri(r, 2, 12);
      const c = ri(r, 3, 20);
      const k = ri(r, 2, 6);
      return [
        {
          text: `Find the value of x if ${k}x + ${c} = ${k * x + c}.`,
          ...mcOptions(r, `${x}`, [`${x + 1}`, `${x + k}`, `${k * x}`]),
        },
      ];
    },
  ],
  Statistics: [
    (r) => {
      const nums = Array.from({ length: 5 }, () => ri(r, 2, 20));
      const mean = nums.reduce((a, b) => a + b, 0) / 5;
      return [
        {
          text: `Find the mean of the numbers ${nums.join(", ")}.`,
          ...mcOptions(r, `${mean}`, [
            `${mean + 1}`,
            `${Math.max(...nums)}`,
            `${Math.min(...nums)}`,
          ]),
        },
      ];
    },
  ],
};

export const PRIMARY_SHORT: Record<string, Builder[]> = {
  "Mathematical operations": [
    (r) =>
      one(
        `Work out: (${ri(r, 20, 60)} + ${ri(r, 10, 40)}) ÷ ${pick(r, [2, 3, 4, 5])}. Show your working.`,
      ),
  ],
  Fractions: [
    (r) => one(`Simplify: ${ri(r, 1, 3)}/${pick(r, [4, 6])} + ${ri(r, 1, 3)}/${pick(r, [3, 8])}.`),
  ],
  "Decimals and percentages": [
    (r) => {
      const price = ri(r, 8, 20) * 1000;
      return one(
        `A shopkeeper in ${pick(r, TZ_PLACES)} reduced the price of a bag of rice from ${tsh(price)} by 15%. Find the new price.`,
      );
    },
  ],
  Measurements: [
    (r) =>
      one(
        `A rectangular shamba is ${ri(r, 20, 60)} m long and ${ri(r, 10, 30)} m wide. Find its area and its perimeter.`,
      ),
  ],
  Geometry: [
    (r) =>
      one(
        `Draw a triangle with sides ${ri(r, 4, 7)} cm, ${ri(r, 5, 8)} cm and ${ri(r, 6, 9)} cm, then measure its largest angle.`,
      ),
  ],
  "Money and profit": [
    (r) => {
      const buy = ri(r, 10, 30) * 1000;
      return one(
        `${pick(r, TZ_NAMES)} bought a goat for ${tsh(buy)} and sold it at a profit of 20%. Find the selling price.`,
      );
    },
  ],
  "Ratio and proportion": [
    (r) =>
      one(
        `Three pupils shared ${tsh(ri(r, 6, 18) * 6000)} in the ratio 1 : 2 : 3. How much did each pupil receive?`,
      ),
  ],
  "Time, speed and distance": [
    (r) =>
      one(
        `A bus left ${pick(r, TZ_PLACES)} at ${ri(r, 6, 9)}:00 a.m. and arrived at ${pick(r, TZ_PLACES)} after ${ri(r, 3, 7)} hours ${ri(r, 1, 5) * 10} minutes. At what time did it arrive?`,
      ),
  ],
  Algebra: [(r) => one(`Solve for x: ${ri(r, 2, 6)}(x − ${ri(r, 1, 5)}) = ${ri(r, 2, 9) * 3}.`)],
  Statistics: [
    (r) =>
      one(
        `The marks of six pupils are ${Array.from({ length: 6 }, () => ri(r, 30, 90)).join(", ")}. Find the mean and the range of the marks.`,
      ),
  ],
};

/* ------------------------------------------------------------------ */
/* O-LEVEL — FTNA (Form II) and CSEE (Form IV)                          */
/* ------------------------------------------------------------------ */

export const OLEVEL_BANK: Record<string, Builder[]> = {
  Numbers: [
    (r) => [
      p(
        "(a)",
        `List the first twelve multiples of ${ri(r, 3, 6)} and ${ri(r, 7, 9)} and hence identify their common multiples.`,
      ),
      p(
        "(b)",
        `Evaluate ${ri(r, 2, 9)}.${ri(r, 10, 99)} × ${ri(r, 1, 9)}.${ri(r, 10, 99)} correct to (i) one significant figure (ii) three decimal places.`,
      ),
    ],
  ],
  "Numbers, fractions, decimals and percentages": [
    (r) => [
      p(
        "(a) (i)",
        `Arrange the following numbers in ascending order of magnitude: ${ri(r, 2, 4)}/${ri(r, 5, 9)}, 0.${ri(r, 4, 8)} and ${ri(r, 2, 6) * 10}% of ${ri(r, 2, 5)}/${ri(r, 6, 9)}.`,
      ),
      p(
        "(a) (ii)",
        `Evaluate the expression ${ri(r, 10, 20)} − ${ri(r, 2, 4)} × ${ri(r, 2, 5)} + ${ri(r, 12, 20)} ÷ (${ri(r, 2, 3)} + ${ri(r, 4, 6)}).`,
      ),
      p(
        "(b)",
        `By listing the multiples of ${ri(r, 2, 4)}, ${ri(r, 5, 6)} and ${ri(r, 8, 10)}, find the L.C.M of these numbers.`,
      ),
    ],
  ],
  "Fractions, decimals and percentages": [
    (r) => [
      p(
        "(a)",
        `Arrange the given fractions in ascending order of magnitude: ${ri(r, 1, 2)}/3, ${ri(r, 2, 3)}/8, 3/${ri(r, 4, 7)} and 4/9.`,
      ),
      p(
        "(b)",
        `In the year ${2016 + ri(r, 0, 6)} the population of ${pick(r, TZ_PLACES)} village was ${ri(r, 12, 40) * 500}. If it increased by ${ri(r, 5, 20)}%, find the population in the following year.`,
      ),
    ],
  ],
  "Exponents, radicals and logarithms": [
    (r) => [
      p(
        "(a)",
        `Find the values of x and y that satisfy the equations 5^(x − 2y) = ${pick(r, [25, 125])} and 3^(2x) ÷ 3^y = 3^${ri(r, 3, 5)}.`,
      ),
      p(
        "(b)",
        `Solve the equation ${ri(r, 2, 5)} + ${ri(r, 2, 3)} log₃ x = log₃ ${ri(r, 20, 30)}.`,
      ),
    ],
  ],
  "Sets and probability": [
    (r) => {
      const boys = ri(r, 20, 40);
      const girls = ri(r, 10, 25);
      return [
        p(
          "(a)",
          `Given the universal set U = {15, 30, 45, 60, 75} and the subsets A = {15, 45} and B = {30, 60}, find (A ∪ B)′ and hence represent this information using a Venn diagram.`,
        ),
        p(
          "(b) (i)",
          `In a class of ${boys + girls} students, ${boys} are boys and ${girls} are girls. If a student is chosen at random, what is the probability that the student is a boy?`,
        ),
        p(
          "(b) (ii)",
          `${pick(r, TZ_NAMES)} has two shirts, blue and red, and three pairs of trousers: black, green and yellow. Using a tree diagram, find the probability of putting on a blue shirt and black trousers.`,
        ),
      ];
    },
  ],
  "Coordinate geometry and vectors": [
    (r) => [
      p(
        "(a)",
        `Show that the triangle whose vertices are A(${ri(r, 2, 5)}, −4), B(−6, −${ri(r, 1, 3)}) and C(2, ${ri(r, 5, 7)}) is isosceles.`,
      ),
      p(
        "(b)",
        `A man walks ${ri(r, 3, 6)} km from village P to village Q and then ${ri(r, 2, 5)} km to village R. If Q is N60°E of P and R is N30°W of Q, (i) represent this information on a well labelled diagram (ii) find the resultant displacement from P to R.`,
      ),
    ],
  ],
  "Coordinate geometry": [
    (r) => [
      p(
        "(a)",
        `Find the gradient and the y-intercept of the line joining the points (${ri(r, 1, 4)}, ${ri(r, 1, 5)}) and (${ri(r, 5, 9)}, ${ri(r, 6, 12)}).`,
      ),
      p(
        "(b)",
        `Draw the graph of y = ${ri(r, 2, 4)}x − ${ri(r, 1, 6)} for values of x from −3 to 3 and use it to find the value of x when y = 0.`,
      ),
    ],
  ],
  "Geometry, perimeters and areas": [
    (r) => [
      p(
        "(a)",
        `In the figure below, ∠RPQ = ∠PQR and ∠SPQ = ∠SQP. If ∠PRQ = ${ri(r, 40, 80)}°, find the size of the angle RPS.`,
      ),
      p(
        "(b)",
        `A rectangular field is ${ri(r, 60, 90)} m long and ${ri(r, 30, 50)} m wide. If a triangular field with a base of ${ri(r, 40, 70)} m has an area equal to that of the rectangular field, find the height of the triangular field.`,
      ),
    ],
  ],
  Geometry: [
    (r) => [
      p(
        "(a)",
        `Two angles of a triangle are (${ri(r, 2, 4)}x)° and (${ri(r, 3, 5)}x + ${ri(r, 5, 20)})°. If the third angle is ${ri(r, 40, 70)}°, find the value of x.`,
      ),
      p(
        "(b)",
        `Prove that the base angles of an isosceles triangle are equal, giving reasons for each step.`,
      ),
    ],
  ],
  "Perimeters and areas": [
    (r) => [
      p("(a)", `Find the area of a circle whose radius is ${ri(r, 7, 21)} cm. (Use π = 22/7.)`),
      p(
        "(b)",
        `A path ${ri(r, 1, 3)} m wide surrounds a rectangular garden of ${ri(r, 20, 40)} m by ${ri(r, 10, 25)} m. Find the area of the path.`,
      ),
    ],
  ],
  "Units, rates and variations": [
    (r) => {
      const sell = ri(r, 15, 30) * 1000;
      return [
        p(
          "(a)",
          `${pick(r, TZ_NAMES)} walks ${ri(r, 12, 30)} km every day. Compute in metres the distance she walks in ${ri(r, 2, 5)} days.`,
        ),
        p(
          "(b)",
          `A dealer sells mattresses whose buying price is directly proportional to the selling price. If the selling price and the buying price of one mattress are ${tsh(sell)} and ${tsh(sell - 2000)} respectively, find (i) the equation relating the buying price and the selling price (ii) the new selling price when the buying price is increased by ${ri(r, 10, 20)}%.`,
        ),
      ];
    },
  ],
  "Units and approximations": [
    (r) => [
      p("(a)", `Convert ${ri(r, 2, 9)} hectares into square metres.`),
      p(
        "(b)",
        `Round off ${ri(r, 100, 999)}.${ri(r, 100, 999)} to (i) the nearest whole number (ii) two decimal places (iii) three significant figures.`,
      ),
    ],
  ],
  "Ratios, profit and loss and accounts": [
    (r) => {
      const total = ri(r, 6, 14) * 8000;
      const [n1, n2] = twoNames(r);
      return [
        p(
          "(a)",
          `${n1} and ${n2} shared ${tsh(total)} in the ratio 3 : 5 respectively. Find the difference between their shares.`,
        ),
        p(
          "(b)",
          `Mr. ${pick(r, TZ_NAMES)} recorded the transactions of his business in February in a cash account: capital ${tsh(1500000)}, sales ${tsh(1200000)} and ${tsh(800000)}, purchases ${tsh(1000000)} and ${tsh(1400000)}, transport ${tsh(200000)}. Using this cash account, extract the trial balance as at 28th February.`,
        ),
      ];
    },
  ],
  "Ratio, profit and loss": [
    (r) => {
      const buy = ri(r, 20, 60) * 1000;
      return [
        p("(a)", `Divide ${tsh(ri(r, 8, 20) * 9000)} among three traders in the ratio 2 : 3 : 4.`),
        p(
          "(b)",
          `A trader bought a bicycle for ${tsh(buy)} and sold it for ${tsh(buy + ri(r, 5, 20) * 1000)}. Find the percentage profit.`,
        ),
      ];
    },
  ],
  "Sequences and series": [
    (r) => [
      p(
        "(a)",
        `Write down the first four terms of a sequence whose general term is n(${ri(r, 2, 4)}n − 1). Briefly explain whether it is an arithmetic progression or a geometric progression.`,
      ),
      p(
        "(b)",
        `The sum of the first eleven terms of an arithmetic progression is ${ri(r, 400, 600)}. If its first term is ${ri(r, 3, 9)}, find the sum of the fourth and ninth terms.`,
      ),
    ],
  ],
  "Pythagoras' theorem and trigonometry": [
    (r) => {
      // A Pythagorean triple keeps the answer exact without tables, which is
      // what the NECTA question relies on; varying which triple keeps two
      // schools from setting the identical question.
      const [adj, opp, hyp] = pick(r, PYTHAGOREAN_TRIPLES);
      return [
        p(
          "(a)",
          `A rectangular plot of land is ${ri(r, 30, 60)} metres long. If the length of its diagonal is ${ri(r, 50, 80)} metres, how wide is the plot?`,
        ),
        p(
          "(b) (i)",
          `Given that A is an acute angle for which ${hyp} cos A − ${adj} = 0, find the value of tan A without using mathematical tables.`,
        ),
        p(
          "(b) (ii)",
          `A triangular pond ABC is such that AB = ${ri(r, 6, 10)} m, AC = ${ri(r, 4, 7)} m and ∠BAC = 60°. Determine the length of BC.`,
        ),
      ];
    },
  ],
  "Quadratic equations and algebra": [
    (r) => [
      p(
        "(a)",
        `If x = −${ri(r, 2, 4)} and x = ${ri(r, 1, 3)}/2 are solutions of the equation ax² + bx + c = 0 where a, b and c are integers, determine the values of a, b and c.`,
      ),
      p(
        "(b)",
        `Solve the inequality ${ri(r, 8, 12)} − x ≤ ${ri(r, 2, 4)}(x + ${ri(r, 6, 12)}), where x is an integer. Hence state the first four values of x that satisfy it.`,
      ),
    ],
  ],
  Algebra: [
    (r) => [
      p(
        "(a)",
        `Solve the simultaneous equations ${ri(r, 2, 4)}x + y = ${ri(r, 8, 16)} and x − ${ri(r, 2, 3)}y = ${ri(r, 1, 6)}.`,
      ),
      p(
        "(b)",
        `Factorise completely: x² ${r() > 0.5 ? "+" : "−"} ${ri(r, 4, 10)}x + ${ri(r, 3, 24)}.`,
      ),
    ],
  ],
  Statistics: [
    (r) => {
      const f = [ri(r, 1, 4), ri(r, 3, 6), ri(r, 5, 9), ri(r, 6, 10), ri(r, 3, 7), ri(r, 1, 4)];
      const n = f.reduce((a, b) => a + b, 0);
      return [
        {
          text: `The frequency distribution table below shows the scores of ${n} students in a Mathematics test.\n\nClass interval: 40–49 | 50–59 | 60–69 | 70–79 | 80–89 | 90–99\nFrequency: ${f.join(" | ")}`,
        },
        p("(a)", "Calculate the median score, correct to two decimal places."),
        p("(b)", "Find the mean score, correct to four significant figures."),
        p("(c)", "Draw a histogram and use it to estimate the mode."),
      ];
    },
  ],
  "The earth as a sphere and three-dimensional figures": [
    (r) => [
      p(
        "(a)",
        `The figure below represents a cube ABCDEFGH whose sides are ${ri(r, 6, 12)} cm each. (i) Determine the total surface area of the box. (ii) Calculate the angle between the line segment AF and the plane ABCD, giving your answer to the nearest degree.`,
      ),
      p(
        "(b)",
        `An aircraft flying at ${ri(r, 400, 700)} km/h leaves Julius Nyerere International Airport (7°S, 45°E) at 8:00 a.m. When will it arrive at Addis Ababa (9°N, 45°E)? (Take R = 6370 km.)`,
      ),
    ],
  ],
  "Matrices and transformations": [
    (r) => [
      p(
        "(a)",
        `Find the values of x and y given that the matrix equation (2 1; ${ri(r, 1, 3)} ${ri(r, 2, 4)})(x; y) = (${ri(r, 5, 12)}; ${ri(r, 6, 14)}) holds.`,
      ),
      p(
        "(b)",
        `In a multiple choice test, 2 marks were awarded for each correct answer, 1 mark deducted for each incorrect answer and 0 for a blank. ${pick(r, TZ_NAMES)} answered ${ri(r, 40, 50)} questions and scored ${ri(r, 55, 70)} marks. (i) Represent this information in matrix form. (ii) Using the inverse matrix method, find the number of questions answered correctly.`,
      ),
      p(
        "(c)",
        `A triangle has vertices A(1, ${ri(r, 2, 4)}), B(2, ${ri(r, 4, 6)}) and C(${ri(r, 3, 5)}, 1). If it is rotated through 180° anticlockwise about the origin, (i) find the coordinates of A′, B′ and C′ (ii) draw both triangles on the same set of axes.`,
      ),
    ],
  ],
  "Functions and linear programming": [
    (r) => [
      p(
        "(a)",
        `A function is defined on the set of integers as f(x) = ${ri(r, 2, 4)}x + ${ri(r, 1, 5)} for x ≥ 0 and f(x) = x² − ${ri(r, 1, 4)} for x < 0. (i) Find the values of f(4) and f(−5). (ii) State the domain and range of f(x).`,
      ),
      p(
        "(b)",
        `A company wants to buy two types of aeroplanes, A and B. Type A requires ${ri(r, 4, 8)} dam² of parking space and type B requires 2 dam², while ${ri(r, 50, 80)} dam² is available. The company has ${ri(r, 400, 600)} billion shillings and types A and B cost 20 and 30 billion shillings respectively. Find the greatest number of aeroplanes the company can buy.`,
      ),
    ],
  ],
};

/* ------------------------------------------------------------------ */
/* A-LEVEL — ACSEE 142/1 and 142/2                                     */
/* ------------------------------------------------------------------ */

export const ALEVEL_BANK: Record<string, Builder[]> = {
  "Calculating devices": [
    (r) => [
      p(
        "(a)",
        `By using a scientific calculator, approximate the mean and standard deviation of the constants π, √2, e, √3, 1.414213, 2.718282, 3.1415 and 1.732051 correct to ${ri(r, 4, 6)} decimal places.`,
      ),
      p(
        "(b)",
        `Use a scientific calculator to compute [ln ${ri(r, 500, 700)} ÷ ln(121 + 4 ln 2)]⁴ correct to six significant figures.`,
      ),
    ],
  ],
  "Hyperbolic functions": [
    (r) => [
      p("(a)", `If m sinh x + n cosh x = h has equal roots, express h in terms of m and n.`),
      p(
        "(b)",
        `Prove that cosh²x − sinh²x = 1 and hence solve ${ri(r, 2, 5)} cosh x − sinh x = ${ri(r, 2, 4)}.`,
      ),
    ],
  ],
  "Linear programming": [
    (r) => [
      p(
        "(a)",
        `Define the terms objective function, constraint and feasible region as used in linear programming.`,
      ),
      p(
        "(b)",
        `A factory produces two products X and Y. Each unit of X needs ${ri(r, 2, 4)} hours of machine time and each unit of Y needs ${ri(r, 1, 3)} hours, with ${ri(r, 40, 90)} hours available. Profits are ${tsh(ri(r, 3, 8) * 1000)} and ${tsh(ri(r, 2, 6) * 1000)} per unit respectively. Formulate the problem and find the maximum profit graphically.`,
      ),
    ],
  ],
  Statistics: [
    (r) => [
      p(
        "(a)",
        `The table below shows the masses (kg) of ${ri(r, 40, 80)} bags of maize harvested in ${pick(r, TZ_PLACES)}. Calculate the mean, mode and standard deviation of the distribution.`,
      ),
      p(
        "(b)",
        `Draw the cumulative frequency curve (ogive) of the distribution and use it to estimate the median and the interquartile range.`,
      ),
    ],
  ],
  Sets: [
    (r) => [
      p("(a)", `Prove that (A ∪ B)′ = A′ ∩ B′ for any two sets A and B.`),
      p(
        "(b)",
        `In a survey of ${ri(r, 100, 200)} students, ${ri(r, 60, 90)} study Physics, ${ri(r, 50, 80)} study Chemistry and ${ri(r, 20, 40)} study both. Using a Venn diagram, find how many study neither subject.`,
      ),
    ],
  ],
  Functions: [
    (r) => [
      p(
        "(a)",
        `Given f(x) = (${ri(r, 2, 4)}x + ${ri(r, 1, 5)})/(x − ${ri(r, 1, 3)}), find f⁻¹(x) and state its domain.`,
      ),
      p(
        "(b)",
        `Sketch the graph of the function above showing clearly its asymptotes and intercepts.`,
      ),
    ],
  ],
  "Numerical methods": [
    (r) => [
      p(
        "(a)",
        `Use the trapezoidal rule with ${pick(r, [4, 6, 8])} sub-intervals to estimate ∫ from 1 to ${ri(r, 2, 4)} of 1/x dx, correct to four decimal places.`,
      ),
      p(
        "(b)",
        `Use the Newton–Raphson formula to find the root of x³ − ${ri(r, 2, 6)}x − ${ri(r, 1, 5)} = 0 correct to three decimal places.`,
      ),
    ],
  ],
  "Coordinate geometry I": [
    (r) => [
      p(
        "(a)",
        `Find the equation of the circle passing through the points (${ri(r, 0, 3)}, ${ri(r, 1, 4)}), (${ri(r, 4, 7)}, ${ri(r, 0, 3)}) and the origin.`,
      ),
      p(
        "(b)",
        `Determine the equation of the tangent to the circle above at the point (${ri(r, 0, 3)}, ${ri(r, 1, 4)}).`,
      ),
    ],
  ],
  Integration: [
    (r) => [
      p("(a)", `Evaluate ∫ x${ri(r, 2, 4)} e^x dx using integration by parts.`),
      p("(b)", `Find the area enclosed between the curve y = x² and the line y = ${ri(r, 2, 6)}x.`),
    ],
  ],
  Differentiation: [
    (r) => [
      p(
        "(a)",
        `Differentiate y = (${ri(r, 2, 5)}x² + ${ri(r, 1, 4)}x)^${ri(r, 2, 4)} with respect to x from first principles where possible, otherwise by the chain rule.`,
      ),
      p(
        "(b)",
        `A cylindrical water tank of volume ${ri(r, 20, 60)} m³ is to be made. Find the radius that minimises the amount of material used.`,
      ),
    ],
  ],
  Probability: [
    (r) => [
      p(
        "(a)",
        `In a school garden, ${ri(r, 10, 20)} per cent of tomatoes are on average defective. Prepare the probability distribution table of obtaining 0, 1, 2, 3, 4 and 5 defective tomatoes in a random batch of 20 using the binomial distribution.`,
      ),
      p(
        "(b)",
        `Using the Poisson approximation, find the probability that at most two tomatoes in the batch are defective.`,
      ),
    ],
  ],
  Logic: [
    (r) => [
      p(
        "(a)",
        `Construct a truth table for the compound statement (p ⟹ q) ∧ (¬q ⟹ ¬p) and state whether it is a tautology.`,
      ),
      p("(b)", `Use the laws of algebra of propositions to simplify ¬(p ∨ q) ∨ (¬p ∧ q).`),
    ],
  ],
  Vectors: [
    (r) => [
      p(
        "(a)",
        `Given a = ${ri(r, 1, 4)}i + ${ri(r, 1, 5)}j − ${ri(r, 1, 3)}k and b = ${ri(r, 2, 5)}i − ${ri(r, 1, 4)}j + ${ri(r, 1, 4)}k, find a × b and the angle between a and b.`,
      ),
      p(
        "(b)",
        `Find the equation of the plane containing the point (${ri(r, 1, 4)}, ${ri(r, 1, 4)}, ${ri(r, 1, 4)}) and perpendicular to the vector a above.`,
      ),
    ],
  ],
  "Complex numbers": [
    (r) => [
      p(
        "(a)",
        `Express z = ${ri(r, 1, 5)} + ${ri(r, 1, 5)}i in polar form and hence find z⁴ using De Moivre's theorem.`,
      ),
      p(
        "(b)",
        `Find all the cube roots of ${ri(r, 2, 9)} + 0i and represent them on an Argand diagram.`,
      ),
    ],
  ],
  Trigonometry: [
    (r) => [
      p("(a)", `Prove the identity (1 + cos 2θ)/(sin 2θ) = cot θ.`),
      p("(b)", `Solve ${ri(r, 2, 4)} sin θ + cos θ = ${ri(r, 1, 2)} for 0° ≤ θ ≤ 360°.`),
    ],
  ],
  Algebra: [
    (r) => [
      p(
        "(a)",
        `Resolve (${ri(r, 2, 5)}x + ${ri(r, 1, 6)})/((x − 1)(x² + ${ri(r, 1, 4)})) into partial fractions.`,
      ),
      p(
        "(b)",
        `Use mathematical induction to prove that the sum of the first n terms of the series 1 + 3 + 5 + … is n².`,
      ),
    ],
  ],
  "Differential equations": [
    (r) => [
      p(
        "(a)",
        `Solve the differential equation dy/dx + ${ri(r, 2, 4)}y = e^(−x), given that y = ${ri(r, 1, 3)} when x = 0.`,
      ),
      p(
        "(b)",
        `A population of bacteria grows at a rate proportional to its size. If it doubles in ${ri(r, 3, 8)} hours, find the time taken to triple.`,
      ),
    ],
  ],
  "Coordinate geometry II": [
    (r) => [
      p(
        "(a)",
        `Find the equation of the ellipse with foci (±${ri(r, 2, 5)}, 0) and eccentricity 1/${ri(r, 2, 4)}.`,
      ),
      p(
        "(b)",
        `Determine the equations of the asymptotes of the hyperbola x²/${ri(r, 4, 16)} − y²/${ri(r, 4, 9)} = 1 and sketch the curve.`,
      ),
    ],
  ],
  "Further statistics": [
    (r) => [
      p(
        "(a)",
        `The heights of students are normally distributed with mean ${ri(r, 160, 175)} cm and standard deviation ${ri(r, 4, 9)} cm. Find the probability that a student chosen at random is taller than ${ri(r, 176, 185)} cm.`,
      ),
      p(
        "(b)",
        `Calculate the rank correlation coefficient for the marks of ten students in Mathematics and Physics given in the table, and interpret your answer.`,
      ),
    ],
  ],
};

export const MATH_SUBJECT_CODES = new Set(["04", "M08E", "041", "042", "043", "141", "142"]);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/**
 * Topic names drift between syllabi — the revised curriculum calls the same
 * ground "Coordinate geometry" where the old one called it "Coordinate geometry
 * and vectors". Match on the exact key first, then on the longest overlapping
 * one, so a bank entry is still found across the two curricula.
 */
function lookup(bank: Record<string, Builder[]>, topic: string): Builder[] | undefined {
  const exact = bank[topic];
  if (exact) return exact;

  const t = norm(topic);
  let best: { key: string; builders: Builder[] } | undefined;
  for (const [key, builders] of Object.entries(bank)) {
    const k = norm(key);
    if (!k.includes(t) && !t.includes(k)) continue;
    if (!best || key.length > best.key.length) best = { key, builders };
  }
  return best?.builders;
}

export function mathBuilders(level: string, topic: string, kind: string): Builder[] | undefined {
  if (level === "primary") {
    return lookup(kind === "objective" ? PRIMARY_OBJECTIVE : PRIMARY_SHORT, topic);
  }
  if (level === "alevel") return lookup(ALEVEL_BANK, topic);
  return lookup(OLEVEL_BANK, topic);
}
