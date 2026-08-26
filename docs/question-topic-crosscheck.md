# Cross-check: which topic does each question actually get?

## What the cross-check found

### 1. Every section restarted at the first topic — the worst defect

`topicsForSection` was called once per section and always indexed the pool from
zero. Traced over a Form IV Physics mock, whose pool is the full 35-topic
four-year syllabus:

| Section | Questions | Topics used                            |
| ------- | --------- | -------------------------------------- |
| A       | 2         | pool[0], pool[1]                       |
| B       | 6         | pool[0] … pool[5] — **restarts**       |
| C       | 3         | pool[0] … pool[2] — **restarts again** |

**Six distinct topics out of thirty-five**, and always the same six: the opening
Form I material — _Introduction to Physics, laboratory practice, Measurement,
Force, Archimedes' Principle, Structure of matter_. A Form IV mock that never
reaches waves, electromagnetism or radioactivity is not a mock.

### 2. Reshuffle never changed the topics

The seed fed question wording only; it never entered topic selection. Pressing
Reshuffle produced the same six topics forever.

### 3. Shorter exams always took the opening topics

`coverage` narrowed the pool with `pool.slice(0, n)` — always from the start. A
Term 1 and a Term 2 terminal paper drew on identical ground.

### 4. A ten-item multiple-choice question carried one topic

CSEE and FTNA section A question 1 is ten multiple-choice items worth a mark
each; in the real papers those ten items span ten different topics. The
generator treated the whole question as a single topic with a single stem.

### 5. Paper 1 and paper 2 of a subject were seeded identically

The seed used `paper.code.length`. `131/1` and `131/2` are the same length, so
both Physics papers drew the same topics in the same order.

## What changed

- **One rotation per paper, not per section.** The pool is shuffled once with the
  seed and a cursor runs continuously across every section, so section B carries
  on where section A stopped.
- **Objective questions carry one topic per item**, rendered as `(i)`, `(ii)`,
  `(iii)`… each with its own stem and four options — the shape of a real
  section A.
- **Coverage takes a seeded contiguous window** of the syllabus rather than
  always the opening topics.
- **The seed hashes the paper code**, so each paper of a multi-paper subject
  examines different ground, and Reshuffle genuinely re-samples the syllabus.

## Coverage after the fix

Topic slots per paper: an objective question contributes one slot per item, a
matching question one slot (it spreads its own List A internally), every other
question one slot. The standard CSEE theory paper is 10 + 1 + 6 + 3 = **20
slots**; the standard FTNA paper is 10 + 1 + 7 + 1 = **19 slots**.

### Form II — FTNA mock, pre-mock, pre-NECTA and annual

| Subject                              | Pool | Topics examined |
| ------------------------------------ | ---- | --------------- |
| 011 Civics                           | 11   | 11 (100%)       |
| 012 History                          | 6    | 6 (100%)        |
| 013 Geography                        | 10   | 10 (100%)       |
| 014 Bible Knowledge                  | 7    | 7 (100%)        |
| 015 Elimu ya Dini ya Kiislamu        | 9    | 9 (100%)        |
| 016 Fine Art                         | 3    | 3 (100%)        |
| 017 Music                            | 3    | 3 (100%)        |
| 018 Physical Education               | 8    | 8 (100%)        |
| 019 Theatre Arts                     | 6    | 6 (100%)        |
| 021 Kiswahili                        | 2    | 2 (100%)        |
| 022 English Language                 | 6    | 6 (100%)        |
| 023 French Language                  | 2    | 2 (100%)        |
| 026 Chinese Language                 | 3    | 3 (100%)        |
| 031 Physics                          | 18   | 18 (100%)       |
| 032 Chemistry                        | 10   | 10 (100%)       |
| 033 Biology                          | 9    | 9 (100%)        |
| 034 Agriculture                      | 9    | 9 (100%)        |
| 035 Engineering Science              | 9    | 9 (100%)        |
| 036 Information and Computer Studies | 8    | 8 (100%)        |
| 041 Basic Mathematics                | 18   | 18 (100%)       |
| 042 Additional Mathematics           | 8    | 8 (100%)        |
| 061 Commerce                         | 6    | 6 (100%)        |
| 062 Book Keeping                     | 7    | 7 (100%)        |

Every Form II large exam now examines the whole Form I–II syllabus.

### Form IV — CSEE mock, pre-mock, pre-NECTA and annual

Pool is the cumulative Form I–IV syllabus, which is what CSEE examines.

| Subject                              | Pool   | Topics examined | Was   |
| ------------------------------------ | ------ | --------------- | ----- |
| 011 Civics                           | 15     | 15 (100%)       | 6     |
| 012 History                          | 16     | 16 (100%)       | 6     |
| 013 Geography                        | 25     | 20 (80%)        | 6     |
| 014 Bible Knowledge                  | 22     | 20 (90%)        | 8     |
| 015 Elimu ya Dini ya Kiislamu        | 18     | 18 (100%)       | 6     |
| 016 Fine Art                         | 5      | 5 (100%)        | 5     |
| 017 Music                            | 3      | 3 (100%)        | 3     |
| 018 Physical Education               | 12     | 12 (100%)       | 6     |
| 019 Theatre Arts                     | 11     | 11 (100%)       | 6     |
| 021 Kiswahili                        | 6      | 6 (100%)        | 6     |
| 022 English Language                 | 11     | 11 (100%)       | 6     |
| 023 French Language                  | 14     | 14 (100%)       | 6     |
| 024 Literature in English            | 6      | 6 (100%)        | 6     |
| 026 Chinese Language                 | 13     | 13 (100%)       | 6     |
| **031 Physics**                      | **35** | **20 (57%)**    | **6** |
| 032 Chemistry                        | 26     | 20 (76%)        | 6     |
| 033 Biology                          | 18     | 18 (100%)       | 6     |
| 034 Agriculture                      | 17     | 17 (100%)       | 6     |
| 035 Engineering Science              | 21     | 20 (95%)        | 6     |
| 036 Information and Computer Studies | 16     | 16 (100%)       | 6     |
| 042 Additional Mathematics           | 20     | 20 (100%)       | 10    |
| 061 Commerce                         | 15     | 15 (100%)       | 6     |
| 062 Book Keeping                     | 18     | 18 (100%)       | 4     |

**041 Basic Mathematics is exempt**: it uses the transcribed topic order from the
real CSEE 2023 paper, so its fourteen questions examine exactly the fourteen
topics NECTA examined that year, in that order. The same applies to FTNA 041,
PSLE 04E and ACSEE 142/1 and 142/2.

The subjects short of 100% are short because the paper is short, not because the
allocator is wrong: eleven questions cannot examine thirty-five Physics topics,
and the real CSEE paper does not either. What matters is that a second mock now
draws a different sample, because the rotation is seeded.

### Form VI — ACSEE

A-level papers are few and long, and NECTA splits the content across papers 1
and 2, so per-paper coverage is naturally lower. With the seed fix, paper 1 and
paper 2 of a subject now examine different topics.

| Subject                       | Slots in paper 1 | Pool | Topics examined |
| ----------------------------- | ---------------- | ---- | --------------- |
| 111 General Studies           | 7                | 6    | 6 (100%)        |
| 112 History                   | 7                | 15   | 7 (46%)         |
| 113 Geography                 | 7                | 20   | 7 (35%)         |
| 114 Divinity                  | 9                | 24   | 9 (37%)         |
| 115 Islamic Knowledge         | 9                | 20   | 9 (45%)         |
| 121 Kiswahili                 | 8                | 11   | 8 (72%)         |
| 122 English Language          | 8                | 14   | 8 (57%)         |
| 123 French Language           | 10               | 11   | 10 (90%)        |
| 131 Physics                   | 10               | 12   | 10 (83%)        |
| 132 Chemistry                 | 10               | 26   | 10 (38%)        |
| 133 Biology                   | 10               | 13   | 10 (76%)        |
| 134 Agriculture               | 10               | 25   | 10 (40%)        |
| 136 Computer Science          | 10               | 12   | 10 (83%)        |
| 141 Basic Applied Mathematics | 10               | 11   | 10 (90%)        |
| 142 Advanced Mathematics      | 10               | 18   | 10 (55%)        |
| 151 Economics                 | 8                | 20   | 8 (40%)         |
| 152 Commerce                  | 7                | 22   | 7 (31%)         |
| 153 Accountancy               | 8                | 19   | 8 (42%)         |
| 155 Food and Human Nutrition  | 9                | 11   | 9 (81%)         |

### Standard VII — PSLE

45 slots (40 objective questions of one item each, plus 5 short answers) over a
10-topic pool, so every topic is examined four or five times — which is what the
real PSLE does. 04E Mathematics uses the transcribed 2023 topic order.

## Weighting by NECTA's table of specifications

Every subject format ends with a table of specifications giving the number of
items each topic carries. Those are now in `src/data/topic-weights.ts` and drive
the allocation.

They matter. In CSEE Civics, **Culture carries four of the twenty items (20%)**
while Work, Poverty and Globalisation carry one each; Promotion of life skills
and Government of Tanzania carry two. In FTNA Physics, Measurement and Simple
machines carry two items each and everything else one.

_(An earlier draft of this document said Democracy carried 20% of Civics. That
came from reading the table with `pdftotext -layout`, which interleaves the
columns and misaligns the counts against the topic names. `pdftotext -table`
preserves the alignment, and the 20% belongs to Culture.)_

### How the weights are applied

`weightsFor` matches each specification row against the syllabus topic list.
Where a row merges several topics into one assessed grouping — Physics has
_"Friction, Force and Pressure"_ — its items are shared between whichever topics
it matches. Topics no row mentions keep a baseline weight of one.

`weightedSequence` then allocates the paper's topic slots by **largest
remainder**, so the weights are honoured exactly rather than approached by
random sampling. The pool is shuffled before allocation, so when a paper has
fewer slots than the syllabus has topics, the ones that drop out vary with the
seed instead of always being the same tail.

### Which tables are shipped

Extraction is validated by reconciling each table's item counts against the
total printed at its foot. **Only tables that reconcile are shipped** — a
partially read table would silently under-weight whatever it lost, which is
worse than weighting evenly.

**51 subjects across 54 tables**: 31 CSEE, 21 FTNA and 16 ACSEE. Two reading
faults had to be understood first, and both had produced silently wrong numbers:

- **The percentage column is sometimes `5.0` and sometimes `5`**, so it cannot
  be told from the item count by format. Taking the last number on the row meant
  whole tables summed to 100 — the percentages. What is stable is the order:
  when two numbers trail a row, the item count is the first of them.
- **Subjects with a practical paper print a second table under a `/2` code.**
  Merging it into the theory table inflated every science subject — Physics read
  22 items against a printed total of 20.

ACSEE had yielded nothing at all: it writes `112/1 History 1 Table of
Specifications` with the code first, and numbers its rows without a dot.

`npm test` reports how many specification rows actually bind to a syllabus
topic — currently **511 of 561 (91%)**, with most subjects at 100%. A table that
binds nothing is treated as a failure, because inert weights look identical to
absent ones.

Fixing the two Arabic tables meant fixing the _syllabus_ side, not the weights:
025 and 125 carried placeholder topic lists, because the CSEE content list is
bilingual and the Arabic script does not survive text extraction. The
specification tables name the same topics in English, so those are now the
subjects' topic lists — closing a gap this document previously recorded as
unfixable.

## Terms

Terminal, mid-term and test papers cover a term, not a year. Those three exam
types are now marked `termScoped`, and the generator takes a **contiguous slice
of the class's topic list**: Term I is the first half, Term II the second.

The justification is that a syllabus is taught in its published order, so a term
is a contiguous run of it. That is an assumption, not a published fact —
**NECTA does not publish a term-by-term breakdown**, and TIE's syllabi, which do
carry one, were unreachable throughout this work (`tie.go.tz` refused
connections). The term is a control the teacher sets rather than something the
data knows, and the generator says as much in the UI.

Whole-syllabus exam types — annual, pre-mock, mock and pre-NECTA — ignore the
term entirely.

## Still open

- **Eighteen tables still do not reconcile** and are not shipped, so those
  subjects are weighted evenly: CSEE 023, 025, 026, 073, 080, 081; FTNA 011,
  019, 021, 022, 023, 032, 035, 050, 062, 073, 080; ACSEE 112/1, 113/1, 121/1,
  153/1. Each needs its own look — the causes are not shared.
- **Fifty rows out of 561 do not bind to a syllabus topic.** They are mostly
  specification rows that merge topics the syllabus lists separately. Harmless —
  those topics keep the baseline weight — but each one is a weight NECTA
  published that the generator is not using.
- **Term boundaries are an assumption.** If TIE's syllabi become reachable, the
  real per-term topic allocation should replace the half-and-half split.

---

## Answer keys and the always-"A" defect

Building the marking scheme surfaced a defect in the objective questions.

`generalParts` did `options: pick(r, stems.options)` — it picked an option set
but **never shuffled it**, and every option set in `subject-families.ts` is
written with the correct choice first. So **every multiple-choice question
outside Mathematics answered "A"**, in every paper, for every subject. The
Mathematics bank did shuffle, but recorded nothing about where the answer
landed, so it could not be marked either.

Both are fixed:

- **`generalParts`** now shuffles the choices and records `answerIndex`. Verified
  on a Form IV History mock: the ten section A items answer A, D, C, D, B, D, C,
  B, D, C.
- **`mcOptions`** replaces `shuffleOptions` in the Mathematics bank, returning
  `{ options, answerIndex }` so the shuffled position is known. All eleven call
  sites now spread it into the question part.
- **`matchingParts`** records `answerKey` — the List B letter each List A cue
  resolves to. Verified against the printed paper: every key letter points at
  the topic its cue was built from.
- **Written questions** carry a `markingGuide` instead of a pretended answer,
  because they have none: one mark per point for short answers, an
  introduction/points/conclusion split for essays, a procedure/observation/
  interpretation split for practicals. Kiswahili-medium papers get Kiswahili
  guidance.

The marking scheme renders from the same `GeneratedPaper` as the question paper
(`src/components/exam/marking-scheme.tsx`), so the two cannot drift, and the
generator has a Question paper / Marking scheme toggle. Printing while the
scheme is shown prints the scheme.

**AI-written questions carry answers too.** The writer is asked for an
`answerIndex` on every multiple-choice part, an `answerKey` on every matching
part, and a one-line `markingGuide` on every written part — in the style NECTA
marking schemes use ("Any 4 of: soil exhaustion; falling prices; forced labour;
poor transport. 2 marks each."), not a model answer.

Nothing the model says about an answer is trusted on sight. `src/lib/ai-answers.ts`
keeps an answer only when it is checkable against the question it belongs to: an
`answerIndex` must point at an option that exists, and an `answerKey` must have
one letter per List A cue with every letter naming a real List B row. Anything
else is dropped and the scheme falls back to its generic guidance — unhelpful,
but never wrong. A wrong answer would be far worse than a missing one, because
nothing about the printed paper would look wrong.

That guard caught a real defect in its own tests: `Number(null)` is `0`, so a
missing `answerIndex` was becoming a confident "the answer is A". It now rejects
any non-numeric type outright.
