| AI question writer (Claude API) | `src/lib/ai-questions.functions.ts` |
| Question bank — stored AI questions, keyed by slot | `src/lib/question-bank.ts` |
| Postgres pool and schema bootstrap | `src/lib/db.ts` |# ExamsTZ — working notes for agents

Examination paper generator for Tanzanian schools. TanStack Start + React 19 +
Tailwind 4, deployed as a Node server on Railway.

## Where things live

| Concern                                                  | File                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| Levels, classes, subjects, paper shapes, exam types      | `src/data/curriculum.ts`                                   |
| Syllabus content per class (Form I–II vs III–IV vs V–VI) | `src/data/syllabus-topics.ts`                              |
| NECTA tables of specifications (topic weights)           | `src/data/topic-weights.ts`                                |
| Per-question topic order from real papers                | `src/data/topic-orders.ts`                                 |
| Question stems by subject family                         | `src/data/subject-families.ts`, `src/data/general-bank.ts` |
| Curated Mathematics questions                            | `src/data/math-bank.ts`                                    |
| Paper assembly                                           | `src/lib/exam-generator.ts`                                |
| AI question writer (Claude API)                          | `src/lib/ai-questions.functions.ts`                        |

## Rules of the road

- **Every format number must be sourced.** The paper shapes, topic lists and
  weights come from NECTA's published booklets — see `docs/` for what was read
  and how it was verified. Do not invent question counts or marks.
- **Two curricula are live at once.** Subjects carry `curricula: ["revised"]`,
  `["old"]` or both; O-level subjects also carry a `stream`. Neither is going
  away until NECTA reissues CSEE and ACSEE.
- **Design system follows dolese.tech** — palette, Inter/Newsreader pairing, and
  a 900px primary breakpoint exposed to Tailwind as the `nav:` variant.
- **No Lovable.** This project is built and hosted independently.
- **Reference data lives in code, user data lives in Postgres.** The curriculum,
  formats, topics and weights are sourced evidence and belong in git. Only what
  cannot be regenerated — AI-written questions — goes in the database.
- **The app must run without Postgres and without an API key.** Both are
  optional; the generator falls back to its own bank.
