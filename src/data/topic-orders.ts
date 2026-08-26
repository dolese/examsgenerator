// Question-by-question topic order transcribed from real NECTA papers and the
// matching Candidates' Item Response Analysis (CIRA) reports, so a generated
// paper examines the same topic at the same question number as the national one.
//
// Keyed by "<nationalExam>:<paperCode>". Papers without an entry fall back to
// rotating through the subject's syllabus topics.

export const TOPIC_ORDERS: Record<string, string[][]> = {
  // NECTA PSLE 04E Mathematics 2023 — 40 objective items then 5 short answers.
  "psle:04E": [
    [
      "Mathematical operations",
      "Fractions",
      "Decimals and percentages",
      "Measurements",
      "Geometry",
      "Money and profit",
      "Ratio and proportion",
      "Time, speed and distance",
      "Algebra",
      "Statistics",
    ],
    ["Mathematical operations", "Money and profit", "Measurements", "Geometry", "Statistics"],
  ],

  // NECTA FTNA 041 Basic Mathematics, Form Two 2023 — ten compulsory questions.
  "ftna:041": [
    [
      "Numbers, fractions, decimals and percentages",
      "Numbers, fractions, decimals and percentages",
      "Units, rates and variations",
      "Geometry, perimeters and areas",
      "Quadratic equations and algebra",
      "Ratios, profit and loss",
      "Coordinate geometry and vectors",
      "Geometry, perimeters and areas",
      "Statistics",
      "Pythagoras' theorem and trigonometry",
    ],
  ],

  // NECTA CSEE 041 Basic Mathematics 2023 — section A ten short, section B four structured.
  "csee:041": [
    [
      "Numbers, fractions, decimals and percentages",
      "Exponents, radicals and logarithms",
      "Sets and probability",
      "Coordinate geometry and vectors",
      "Geometry, perimeters and areas",
      "Units, rates and variations",
      "Ratios, profit and loss",
      "Sequences and series",
      "Pythagoras' theorem and trigonometry",
      "Quadratic equations and algebra",
    ],
    [
      "Statistics",
      "The earth as a sphere",
      "Matrices and transformations",
      "Functions and linear programming",
    ],
  ],

  // NECTA ACSEE 142/1 and 142/2 Advanced Mathematics 2023.
  "acsee:142/1": [
    [
      "Calculating devices",
      "Hyperbolic functions",
      "Linear programming",
      "Statistics",
      "Sets",
      "Functions",
      "Numerical methods",
      "Coordinate geometry I",
      "Integration",
      "Differentiation",
    ],
  ],
  "acsee:142/2": [
    ["Probability", "Logic", "Vectors", "Complex numbers"],
    ["Differential equations", "Coordinate geometry II", "Statistics", "Algebra"],
  ],
};

export const topicOrderFor = (nationalExam: string, paperCode: string): string[][] | undefined =>
  TOPIC_ORDERS[`${nationalExam}:${paperCode}`];
