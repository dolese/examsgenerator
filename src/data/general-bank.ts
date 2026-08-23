// Question stems for non-Mathematics subjects, written with the command words
// NECTA actually uses in CSEE/ACSEE papers (State, Outline, Briefly explain,
// Give four reasons, With examples, Justify...). Structured items follow the
// same (a)/(b) split as the national papers.

import { pick, type Rand } from "@/lib/rand";
import type { QPart } from "./math-bank";

const OBJECTIVE_STEMS = [
  "Which of the following best describes {t}?",
  "One of the following is NOT associated with {t}. Which one?",
  "The most important condition for {t} to take place is",
  "A student studying {t} observed the situation described above. The correct explanation is",
  "Which pair of terms below belongs to {t}?",
  "The correct sequence of stages in {t} is",
];

const OBJECTIVE_OPTIONS: string[][] = [
  [
    "The explanation accepted in the syllabus",
    "An idea that is only partly correct",
    "A common misconception about the topic",
    "A statement from an unrelated topic",
  ],
  [
    "The definition given in the syllabus",
    "A definition belonging to another topic",
    "The everyday, non-technical meaning",
    "None of the above",
  ],
  ["The first stage only", "The last stage only", "All stages in the correct order", "All stages in the reverse order"],
];

const SHORT_STEMS = [
  "State four characteristics of {t}.",
  "Outline three importances of {t} in the Tanzanian context.",
  "Briefly explain the meaning of {t} and give two examples.",
  "Give four reasons why {t} is studied in this level.",
  "Mention four factors that influence {t}.",
  "Distinguish between the two main types of {t}.",
];

const STRUCTURED_A = [
  "Define the term {t} as used in this subject.",
  "State three principles that govern {t}.",
  "List four components of {t}.",
  "Outline the main stages involved in {t}.",
];

const STRUCTURED_B = [
  "With four concrete examples from Tanzania, explain how {t} affects daily life.",
  "Using a well labelled diagram, describe the process involved in {t}.",
  "Explain four problems associated with {t} and suggest how each can be solved.",
  "Analyse the contribution of {t} to national development, giving four points.",
];

const ESSAY_STEMS = [
  "\u201c{T} plays a decisive role in the development of Tanzania.\u201d Justify this statement using six points.",
  "Assess the importance of {t} in the light of the revised competence-based curriculum. Give six points.",
  "Examine six challenges facing {t} in Tanzania and propose realistic solutions for each.",
  "With six concrete examples, discuss how {t} has changed over the past fifty years.",
];

const PRACTICAL_STEMS = [
  "You are provided with the specimens/apparatus related to {t}. Carry out the procedure described and record your observations in a table.",
  "Perform the experiment on {t}, tabulate your results and state two sources of error.",
];

const sentenceCase = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function generalParts(kind: string, topic: string, r: Rand): QPart[] {
  const t = topic.toLowerCase();
  switch (kind) {
    case "objective":
      return [
        {
          text: pick(r, OBJECTIVE_STEMS).replace("{t}", t),
          options: pick(r, OBJECTIVE_OPTIONS),
        },
      ];
    case "short":
      return [{ text: pick(r, SHORT_STEMS).replace("{t}", t) }];
    case "essay":
      return [
        {
          text: pick(r, ESSAY_STEMS).replace("{T}", sentenceCase(topic)).replace("{t}", t),
        },
      ];
    case "practical":
      return [{ text: pick(r, PRACTICAL_STEMS).replace("{t}", t) }];
    default:
      return [
        { label: "(a)", text: pick(r, STRUCTURED_A).replace("{t}", t) },
        { label: "(b)", text: pick(r, STRUCTURED_B).replace("{t}", t) },
      ];
  }
}
