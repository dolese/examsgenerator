// Question stem templates used by the generator. They are competence-based
// prompts that a teacher can adapt, keyed by question type.

export const OBJECTIVE_STEMS = [
  "Which of the following statements best describes {topic}?",
  "The main reason for studying {topic} is",
  "One of the following is NOT related to {topic}. Which one?",
  "In {topic}, the term used to describe the process above is",
  "A learner observed a situation involving {topic}. The most likely explanation is",
  "Which pair of items below belongs to {topic}?",
  "The correct order of steps in {topic} is",
  "What would happen if the conditions in {topic} were changed?",
];

export const OBJECTIVE_OPTIONS = [
  ["The correct scientific/technical explanation", "A partially correct but incomplete idea", "A common misconception", "An unrelated concept"],
  ["A definition drawn from the syllabus", "A definition from a different topic", "An everyday non-technical meaning", "None of the above"],
  ["The first step only", "The last step only", "All steps in the right order", "All steps in the wrong order"],
];

export const SHORT_STEMS = [
  "Define the term {topic} and give TWO examples from your daily life.",
  "State FOUR importance of {topic} in the Tanzanian context.",
  "Briefly explain how {topic} affects the community around your school.",
  "Give THREE differences between the concepts studied under {topic}.",
  "Outline the steps followed when dealing with {topic}.",
  "Mention FIVE terms used in {topic} and explain each in one sentence.",
  "Why is knowledge of {topic} important to a citizen of Tanzania? Give FOUR points.",
];

export const STRUCTURED_STEMS = [
  "(a) Explain the meaning of {topic}. (b) Using a well labelled diagram, illustrate ONE key idea in {topic}. (c) Give THREE applications of {topic}.",
  "(a) Identify the main components involved in {topic}. (b) Describe how they interact. (c) Suggest TWO ways of improving practice in {topic}.",
  "Study the information given by your teacher on {topic} and: (a) summarise the main idea, (b) analyse TWO causes, (c) propose TWO solutions.",
  "(a) Show all working steps for a problem drawn from {topic}. (b) Interpret your answer. (c) State any assumption you have made.",
  "A school project deals with {topic}. (a) Plan the activities. (b) State the materials required. (c) Explain how results would be recorded.",
];

export const ESSAY_STEMS = [
  "\"{topic} plays a central role in the development of Tanzania.\" Justify this statement using SIX points.",
  "Discuss the challenges facing {topic} and suggest possible solutions. Use SIX clear points.",
  "With SIX relevant examples, explain the contribution of {topic} to national development.",
  "Critically analyse the concept of {topic}, showing its strengths and weaknesses in SIX points.",
  "Write an essay of not less than 300 words on the importance of {topic} to a secondary school learner.",
];

export const PRACTICAL_STEMS = [
  "You are provided with materials related to {topic}. Carry out the activity, record your observations and explain your results.",
  "Design a simple investigation on {topic}. State the aim, apparatus, procedure, expected results and precautions.",
];