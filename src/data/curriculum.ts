// ExamsTZ curriculum model — aligned with the Tanzanian revised (new) curriculum
// and NECTA examination formats (SFNA, PSLE, FTNA, CSEE, ACSEE).

export type LevelId = "primary" | "olevel" | "alevel";

export interface Level {
  id: LevelId;
  name: string;
  swahili: string;
  classes: string[];
  nationalExams: string[];
  description: string;
}

export const LEVELS: Level[] = [
  {
    id: "primary",
    name: "Primary School",
    swahili: "Elimu ya Msingi",
    classes: ["Standard I", "Standard II", "Standard III", "Standard IV", "Standard V", "Standard VI", "Standard VII"],
    nationalExams: ["SFNA (Standard IV)", "PSLE (Standard VII)"],
    description:
      "Competence-based learning under the revised curriculum. National checkpoints at Standard II (3R assessment), Standard IV (SFNA) and Standard VII (PSLE).",
  },
  {
    id: "olevel",
    name: "Ordinary Level",
    swahili: "Kidato cha 1 - 4",
    classes: ["Form I", "Form II", "Form III", "Form IV"],
    nationalExams: ["FTNA (Form II)", "CSEE (Form IV)"],
    description:
      "Four-year secondary cycle with general and vocational streams. Assessed nationally by FTNA in Form II and CSEE in Form IV.",
  },
  {
    id: "alevel",
    name: "Advanced Level",
    swahili: "Kidato cha 5 - 6",
    classes: ["Form V", "Form VI"],
    nationalExams: ["ACSEE (Form VI)"],
    description:
      "Two-year specialised cycle built on subject combinations (PCM, CBG, HGE, EGM, HKL and others), examined by ACSEE.",
  },
];

export interface SectionTemplate {
  name: string;
  instruction: string;
  questionType: "objective" | "short" | "essay" | "structured" | "practical";
  questions: number;
  marksPerQuestion: number;
  answerAll: boolean;
}

export interface Subject {
  code: string;
  name: string;
  level: LevelId;
  duration: number; // minutes for a full national-style paper
  sections: SectionTemplate[];
  topics: string[];
}

const obj = (questions: number, marks = 1): SectionTemplate => ({
  name: "SECTION A",
  instruction: `Answer ALL questions in this section. Each question carries ${marks} mark(s).`,
  questionType: "objective",
  questions,
  marksPerQuestion: marks,
  answerAll: true,
});

export const SUBJECTS: Subject[] = [
  // ---------------- PRIMARY ----------------
  {
    code: "01",
    name: "Kiswahili",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Jibu maswali YOTE katika sehemu hii.", questionType: "short", questions: 10, marksPerQuestion: 2, answerAll: true },
      { name: "SECTION C", instruction: "Jibu maswali YOTE. Andika insha fupi.", questionType: "essay", questions: 2, marksPerQuestion: 10, answerAll: true },
    ],
    topics: ["Kusoma kwa ufahamu", "Sarufi", "Msamiati", "Utungaji", "Ushairi", "Matumizi ya lugha"],
  },
  {
    code: "02",
    name: "English Language",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 2, answerAll: true },
      { name: "SECTION C", instruction: "Answer ALL questions. Write a short composition.", questionType: "essay", questions: 2, marksPerQuestion: 10, answerAll: true },
    ],
    topics: ["Reading comprehension", "Grammar", "Vocabulary", "Guided composition", "Listening & speaking", "Punctuation"],
  },
  {
    code: "04",
    name: "Mathematics",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Answer ALL questions. Show all your working clearly.", questionType: "short", questions: 14, marksPerQuestion: 3, answerAll: true },
      { name: "SECTION C", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 4, marksPerQuestion: 6, answerAll: true },
    ],
    topics: ["Numbers", "Fractions and decimals", "Measurement", "Geometry", "Money and interest", "Ratio and proportion", "Statistics"],
  },
  {
    code: "05",
    name: "Science and Technology",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 3, answerAll: true },
      { name: "SECTION C", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 3, marksPerQuestion: 10, answerAll: true },
    ],
    topics: ["Human body and health", "Plants and animals", "Matter and energy", "Environment", "Simple machines", "Computer basics"],
  },
  {
    code: "03",
    name: "Social Studies and Vocational Skills",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 3, answerAll: true },
      { name: "SECTION C", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 3, marksPerQuestion: 10, answerAll: true },
    ],
    topics: ["Maps and geography of Tanzania", "History of Tanzania", "Climate", "Economic activities", "Entrepreneurship", "Agriculture and livestock keeping"],
  },
  {
    code: "06",
    name: "Civic and Moral Education",
    level: "primary",
    duration: 90,
    sections: [
      obj(20),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 3, answerAll: true },
      { name: "SECTION C", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 3, marksPerQuestion: 10, answerAll: true },
    ],
    topics: ["Family and society", "Rights and responsibilities", "Good governance", "National symbols", "Ethics and moral values", "Peace and unity"],
  },

  // ---------------- O LEVEL ----------------
  {
    code: "041",
    name: "Basic Mathematics",
    level: "olevel",
    duration: 180,
    sections: [
      { name: "SECTION A", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 6, answerAll: true },
      { name: "SECTION B", instruction: "Answer FOUR (04) questions from this section.", questionType: "structured", questions: 6, marksPerQuestion: 10, answerAll: false },
    ],
    topics: ["Numbers", "Fractions", "Algebra", "Quadratic equations", "Geometry", "Trigonometry", "Statistics", "Probability", "Matrices and transformations", "Linear programming", "Sequences and series", "Vectors"],
  },
  {
    code: "011",
    name: "Civics",
    level: "olevel",
    duration: 180,
    sections: [
      obj(15),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 5, marksPerQuestion: 6, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section. Write essays of not less than 300 words each.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Our nation", "Promotion of life skills", "Human rights", "Democracy", "Government of Tanzania", "Culture", "Work", "Economic and social development", "Globalisation"],
  },
  {
    code: "022",
    name: "English Language",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 6, marksPerQuestion: 5, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 20, answerAll: false },
    ],
    topics: ["Comprehension", "Summary writing", "Grammar and language use", "Vocabulary", "Composition writing", "Letter writing", "Literary appreciation"],
  },
  {
    code: "021",
    name: "Kiswahili",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SEHEMU B", instruction: "Jibu maswali YOTE katika sehemu hii.", questionType: "short", questions: 6, marksPerQuestion: 5, answerAll: true },
      { name: "SEHEMU C", instruction: "Jibu maswali MAWILI (02) kutoka sehemu hii.", questionType: "essay", questions: 3, marksPerQuestion: 20, answerAll: false },
    ],
    topics: ["Ufahamu", "Ufupisho", "Sarufi", "Maendeleo ya Kiswahili", "Utungaji", "Fasihi kwa jumla", "Ushairi", "Riwaya na tamthiliya"],
  },
  {
    code: "031",
    name: "Physics",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 7, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 10, answerAll: false },
    ],
    topics: ["Measurement", "Forces", "Motion", "Work energy and power", "Light", "Heat", "Current electricity", "Magnetism", "Waves", "Radioactivity", "Electronics"],
  },
  {
    code: "032",
    name: "Chemistry",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 7, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 10, answerAll: false },
    ],
    topics: ["Laboratory techniques and safety", "Matter", "Air combustion rusting and fire", "Water", "Acids bases and salts", "Chemical kinetics", "The mole concept", "Ionic theory and electrolysis", "Organic chemistry", "Extraction of metals", "Soil chemistry"],
  },
  {
    code: "033",
    name: "Biology",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 7, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 10, answerAll: false },
    ],
    topics: ["Introduction to biology", "Safety in the environment", "Cell structure", "Classification of organisms", "Movement", "Nutrition", "Transport of materials", "Gaseous exchange", "Excretion", "Coordination", "Reproduction", "Genetics", "Ecology"],
  },
  {
    code: "012",
    name: "History",
    level: "olevel",
    duration: 180,
    sections: [
      obj(15),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 5, marksPerQuestion: 6, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Sources of historical information", "Evolution of man", "Development of economic activities", "Social and political developments", "Interactions among peoples of Africa", "Colonisation of Africa", "Colonial administration", "Struggle for independence", "Africa after independence"],
  },
  {
    code: "013",
    name: "Geography",
    level: "olevel",
    duration: 180,
    sections: [
      obj(15),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 5, marksPerQuestion: 6, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["The earth and the solar system", "Weather and climate", "Rocks and soil", "Water masses", "Map reading", "Photograph interpretation", "Agriculture", "Population and settlement", "Transport and communication", "Environmental issues", "Mining and manufacturing"],
  },
  {
    code: "036",
    name: "Information and Computer Studies",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 6, marksPerQuestion: 5, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Computer basics", "Computer hardware", "Software", "Operating systems", "Word processing", "Spreadsheets", "Databases", "Internet and networking", "Computer ethics and security", "Programming basics"],
  },
  {
    code: "061",
    name: "Commerce",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 6, marksPerQuestion: 5, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Introduction to commerce", "Production", "Trade", "Business units", "Warehousing", "Transport", "Insurance", "Banking", "Marketing", "Consumer protection"],
  },
  {
    code: "062",
    name: "Book Keeping",
    level: "olevel",
    duration: 180,
    sections: [
      { name: "SECTION A", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 10, marksPerQuestion: 4, answerAll: true },
      { name: "SECTION B", instruction: "Answer THREE (03) questions from this section.", questionType: "structured", questions: 5, marksPerQuestion: 20, answerAll: false },
    ],
    topics: ["Double entry", "Books of original entry", "Ledger accounts", "Trial balance", "Final accounts", "Bank reconciliation", "Depreciation", "Control accounts", "Partnership accounts", "Government accounting"],
  },
  {
    code: "034",
    name: "Agriculture",
    level: "olevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 6, marksPerQuestion: 5, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 3, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Soil science", "Crop production", "Animal husbandry", "Farm machinery", "Agricultural economics", "Pests and diseases", "Irrigation", "Agroforestry"],
  },

  // ---------------- A LEVEL ----------------
  {
    code: "131",
    name: "Advanced Mathematics",
    level: "alevel",
    duration: 180,
    sections: [
      { name: "SECTION A", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 6, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION B", instruction: "Answer FOUR (04) questions from this section.", questionType: "structured", questions: 6, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Calculating devices", "Sets", "Functions", "Algebra", "Trigonometry", "Differentiation", "Integration", "Statistics", "Probability", "Coordinate geometry", "Vectors", "Complex numbers", "Differential equations", "Numerical methods", "Linear programming"],
  },
  {
    code: "131P",
    name: "Physics (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer FIVE (05) questions from this section.", questionType: "structured", questions: 7, marksPerQuestion: 12, answerAll: false },
      { name: "SECTION C", instruction: "Answer ONE (01) question from this section.", questionType: "essay", questions: 2, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Measurement", "Mechanics", "Properties of matter", "Thermal physics", "Oscillations and waves", "Optics", "Electrostatics", "Current electricity", "Electromagnetism", "Atomic physics", "Nuclear physics", "Electronics", "Environmental physics"],
  },
  {
    code: "132C",
    name: "Chemistry (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer FIVE (05) questions from this section.", questionType: "structured", questions: 7, marksPerQuestion: 12, answerAll: false },
      { name: "SECTION C", instruction: "Answer ONE (01) question from this section.", questionType: "essay", questions: 2, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Atomic structure", "Chemical bonding", "Gas laws", "Thermochemistry", "Chemical equilibrium", "Chemical kinetics", "Electrochemistry", "Periodic table", "Organic chemistry", "Qualitative analysis", "Volumetric analysis", "Polymers", "Environmental chemistry"],
  },
  {
    code: "133B",
    name: "Biology (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer FIVE (05) questions from this section.", questionType: "structured", questions: 7, marksPerQuestion: 12, answerAll: false },
      { name: "SECTION C", instruction: "Answer ONE (01) question from this section.", questionType: "essay", questions: 2, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Cell biology", "Biological molecules", "Enzymes", "Nutrition", "Transport", "Respiration", "Photosynthesis", "Excretion and osmoregulation", "Coordination", "Genetics", "Evolution", "Ecology", "Growth and development"],
  },
  {
    code: "114",
    name: "General Studies",
    level: "alevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 5, marksPerQuestion: 8, answerAll: true },
      { name: "SECTION C", instruction: "Answer TWO (02) questions from this section.", questionType: "essay", questions: 4, marksPerQuestion: 20, answerAll: false },
    ],
    topics: ["Communication skills", "Personal and community health", "Social development", "Economic development", "Political development", "Science technology and environment", "Development of Africa", "International relations"],
  },
  {
    code: "121",
    name: "History (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      { name: "SECTION A", instruction: "Answer ALL questions in this section.", questionType: "short", questions: 4, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION B", instruction: "Answer FOUR (04) questions from this section.", questionType: "essay", questions: 6, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Pre-colonial African societies", "Rise of capitalism", "Slave trade", "Colonial conquest", "Colonial economy", "Nationalism", "Pan-Africanism", "Post-independence Africa", "Cold war and Africa", "Tanzania's foreign policy"],
  },
  {
    code: "122",
    name: "Geography (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      { name: "SECTION A", instruction: "Answer ALL questions in this section.", questionType: "structured", questions: 4, marksPerQuestion: 10, answerAll: true },
      { name: "SECTION B", instruction: "Answer FOUR (04) questions from this section.", questionType: "essay", questions: 6, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Physical geography", "Climatology", "Geomorphology", "Soil and vegetation", "Map work and statistics", "Population studies", "Settlement", "Agriculture systems", "Industry", "Regional focal studies", "Environmental management"],
  },
  {
    code: "123",
    name: "Economics",
    level: "alevel",
    duration: 180,
    sections: [
      obj(10),
      { name: "SECTION B", instruction: "Answer FOUR (04) questions from this section.", questionType: "structured", questions: 6, marksPerQuestion: 15, answerAll: false },
      { name: "SECTION C", instruction: "Answer ONE (01) question from this section.", questionType: "essay", questions: 2, marksPerQuestion: 20, answerAll: false },
    ],
    topics: ["Basic economic concepts", "Demand and supply", "Theory of production", "Market structures", "National income", "Money and banking", "Public finance", "International trade", "Economic planning", "Development economics", "Population and labour"],
  },
  {
    code: "124",
    name: "Kiswahili (A-Level)",
    level: "alevel",
    duration: 180,
    sections: [
      { name: "SEHEMU A", instruction: "Jibu maswali YOTE katika sehemu hii.", questionType: "short", questions: 4, marksPerQuestion: 10, answerAll: true },
      { name: "SEHEMU B", instruction: "Jibu maswali MANNE (04) kutoka sehemu hii.", questionType: "essay", questions: 6, marksPerQuestion: 15, answerAll: false },
    ],
    topics: ["Fonolojia", "Mofolojia", "Sintaksia", "Semantiki", "Historia ya Kiswahili", "Fasihi simulizi", "Riwaya", "Tamthiliya", "Ushairi", "Uhakiki wa kazi za fasihi"],
  },
];

export type ExamTypeId =
  | "test"
  | "midterm"
  | "terminal"
  | "annual"
  | "premock"
  | "mock"
  | "prenecta";

export interface ExamType {
  id: ExamTypeId;
  name: string;
  swahili: string;
  purpose: string;
  /** Fraction of the full national format used for this exam. */
  scale: number;
  durationFactor: number;
  when: string;
  levels: LevelId[];
}

export const EXAM_TYPES: ExamType[] = [
  {
    id: "test",
    name: "Weekly / Monthly Test",
    swahili: "Jaribio",
    purpose: "Short formative check on one or two recently taught topics.",
    scale: 0.25,
    durationFactor: 0.35,
    when: "Every 2-4 weeks",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "midterm",
    name: "Mid-Term Examination",
    swahili: "Mtihani wa Katikati ya Muhula",
    purpose: "Covers roughly half of the term's syllabus content.",
    scale: 0.5,
    durationFactor: 0.6,
    when: "Week 6-8 of the term",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "terminal",
    name: "Terminal Examination",
    swahili: "Mtihani wa Muhula",
    purpose: "End-of-term examination covering the whole term syllabus in national format.",
    scale: 0.8,
    durationFactor: 0.85,
    when: "End of Term I or Term II",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "annual",
    name: "Annual Examination",
    swahili: "Mtihani wa Mwaka",
    purpose: "Full-year promotional examination using the complete NECTA format.",
    scale: 1,
    durationFactor: 1,
    when: "November / December",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "premock",
    name: "Pre-Mock Examination",
    swahili: "Mtihani wa Kabla ya Mock",
    purpose: "First full-format rehearsal for candidate classes, usually regional or school based.",
    scale: 1,
    durationFactor: 1,
    when: "March - May (candidate classes)",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "mock",
    name: "Mock Examination",
    swahili: "Mtihani wa Mock",
    purpose: "Regional/district examination set to the exact NECTA standard and marking scheme.",
    scale: 1,
    durationFactor: 1,
    when: "June - August (candidate classes)",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "prenecta",
    name: "Pre-NECTA Examination",
    swahili: "Mtihani wa Kabla ya NECTA",
    purpose: "Final rehearsal weeks before the national examination, strictly NECTA format and timing.",
    scale: 1,
    durationFactor: 1,
    when: "Weeks before SFNA / PSLE / FTNA / CSEE / ACSEE",
    levels: ["primary", "olevel", "alevel"],
  },
];

export const NATIONAL_EXAM_BY_CLASS: Record<string, string> = {
  "Standard IV": "SFNA",
  "Standard VII": "PSLE",
  "Form II": "FTNA",
  "Form IV": "CSEE",
  "Form VI": "ACSEE",
};

export const subjectsForLevel = (level: LevelId) => SUBJECTS.filter((s) => s.level === level);
export const examTypesForLevel = (level: LevelId) => EXAM_TYPES.filter((e) => e.levels.includes(level));