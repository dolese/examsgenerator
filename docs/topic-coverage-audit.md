# Topic coverage audit — which topics belong to which class

## What the audit found

Before this pass, every subject carried **one flat topic list covering its whole
cycle**. 72 lists, none scoped to a class. The generator picked from that list
regardless of the class selected, so:

- a **Form I** Physics terminal exam could set questions on _radioactivity_,
  _thermionic emission_ and _geophysics_ — all Form III–IV content;
- a **Form II** Book Keeping paper could examine _partnership accounts_;
- a **Standard V** paper drew on the same pool as Standard VII.

For a mock or pre-NECTA paper that is harmless, because those examine the whole
syllabus anyway. For every test, mid-term, terminal and annual paper below the
candidate class it is simply wrong.

## Method

NECTA publishes the scope twice, and the two lists nest:

| Booklet            | Section                   | Scope     |
| ------------------ | ------------------------- | --------- |
| FTNA Formats 2022  | `5.0 ASSESSMENT CONTENTS` | Form I–II |
| CSEE Formats 2022  | `5.0 EXAMINATION CONTENT` | Form I–IV |
| ACSEE Formats 2019 | `5.0 EXAMINATION CONTENT` | Form V–VI |

The FTNA list is a **strict prefix** of the CSEE list — verified subject by
subject. Physics, for example, runs identically through the first eighteen
topics in both booklets and the CSEE list then continues with _application of
vectors, friction, optical instruments…_. So:

- **Form I–II content** = the FTNA list
- **Form III–IV content** = the CSEE list minus the FTNA list

This is a subtraction of two published lists, not an estimate. Extraction joined
lines the PDF had wrapped, stripped page numbers and specification tables, and
de-duplicated the practical paper's repeat of the theory topics.

## Result

45 subjects now carry class-scoped topics in `src/data/syllabus-topics.ts`.

| Subject                               | Form I–II | Form III–IV | Form V–VI |
| ------------------------------------- | --------- | ----------- | --------- |
| 011 Civics                            | 11        | 4           | —         |
| 012 History                           | 6         | 10          | —         |
| 013 Geography                         | 10        | 15          | —         |
| 014 Bible Knowledge                   | 7         | 15          | —         |
| 015 Elimu ya Dini ya Kiislamu         | 9         | 9           | —         |
| 016 Fine Art                          | 3         | 2           | —         |
| 017 Music                             | 3         | —           | —         |
| 018 Physical Education                | 8         | 4           | —         |
| 019 Theatre Arts                      | 6         | 5           | —         |
| 021 Kiswahili                         | 2         | 4           | —         |
| 022 English Language                  | 6         | 5           | —         |
| 023 French Language                   | 2         | 12          | —         |
| 024 Literature in English             | —         | 6           | —         |
| 026 Chinese Language                  | 3         | 10          | —         |
| 031 Physics                           | 18        | 17          | —         |
| 032 Chemistry                         | 10        | 16          | —         |
| 033 Biology                           | 9         | 9           | —         |
| 034 Agriculture                       | 9         | 8           | —         |
| 035 Engineering Science               | 9         | 12          | —         |
| 036 Information and Computer Studies  | 8         | 8           | —         |
| 041 Basic Mathematics                 | 18        | 13          | —         |
| 042 Additional Mathematics            | 8         | 12          | —         |
| 051 Food and Human Nutrition          | 5         | 12          | —         |
| 052 Textiles and Garment Construction | 5         | 16          | —         |
| 061 Commerce                          | 6         | 9           | —         |
| 062 Book Keeping                      | 7         | 11          | —         |
| 111 General Studies                   | —         | —           | 6         |
| 112 History                           | —         | —           | 15        |
| 113 Geography                         | —         | —           | 20        |
| 114 Divinity                          | —         | —           | 24        |
| 115 Islamic Knowledge                 | —         | —           | 20        |
| 121 Kiswahili                         | —         | —           | 11        |
| 122 English Language                  | —         | —           | 14        |
| 123 French Language                   | —         | —           | 11        |
| 131 Physics                           | —         | —           | 12        |
| 132 Chemistry                         | —         | —           | 26        |
| 133 Biology                           | —         | —           | 13        |
| 134 Agriculture                       | —         | —           | 25        |
| 136 Computer Science                  | —         | —           | 12        |
| 141 Basic Applied Mathematics         | —         | —           | 11        |
| 142 Advanced Mathematics              | —         | —           | 18        |
| 151 Economics                         | —         | —           | 20        |
| 152 Commerce                          | —         | —           | 22        |
| 153 Accountancy                       | —         | —           | 19        |
| 155 Food and Human Nutrition          | —         | —           | 11        |

## How the generator uses it

`topicsFor(subject, className, curriculum, { cumulative })` in `curriculum.ts`:

| Class           | Exam type                         | Topic pool                                  |
| --------------- | --------------------------------- | ------------------------------------------- |
| Form I, Form II | any                               | Form I–II list                              |
| Form III        | any                               | Form III–IV list                            |
| Form IV         | test, mid-term, terminal          | Form III–IV list                            |
| Form IV         | annual, pre-mock, mock, pre-NECTA | **Form I–IV** — what CSEE actually examines |
| Form V, Form VI | any                               | Form V–VI list                              |

Cumulative scope is triggered by `coverage >= 1 && isCandidateClass(className)`,
so only a candidate class writing a whole-syllabus paper reaches back over the
earlier years. `coverage` then narrows the pool further for terminal and
mid-term papers, as before.

Language subjects are marked `recurring`: they revisit the same areas each year
at greater depth rather than adding new ones, so their Form III–IV papers always
draw on the union of both lists.

## Subjects that still need a human pass

| Subject                                                           | Problem                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **025 Arabic Language**                                           | The CSEE content list is bilingual and `pdftotext` dropped the Arabic script, leaving truncated entries such as `Literature ()`. No entry was written; it falls back to the whole-cycle list.                                                                                                            |
| **021 Kiswahili**                                                 | The two booklets word the same areas differently (_Mawasiliano na utumizi wa lugha_ vs _Utumizi wa Lugha_), so only two areas matched and the split reads 2/4. It is marked `recurring`, so Form III–IV papers still see everything — but the Form I–II list is thinner than it should be.               |
| **017 Music** — _resolved_                                        | The CSEE table names the same three areas as the FTNA one (rudiments, harmony, applied music) with only the weighting between them changing, so Music is now marked `recurring` alongside the languages rather than falling back.                                                                        |
| **051 / 052 Food and Nutrition, Textiles** — _resolved_           | FTNA 2022 examines these as a single subject, `050 Home Economics`, and their Form I–II lists were split out of it by hand. They had **no CSEE list at all**, so a Form IV paper was being set on Form II topics; the CSEE content column of each subject's own table of specifications now supplies it. |
| **Revised-curriculum O-level subjects** (020, 037, 043, 060, 065) | The new FTNA booklet publishes _competences_, not a topic list, so these keep their hand-written whole-cycle topics. No class split is possible until TIE's syllabi are readable.                                                                                                                        |
| **Vocational stream (34 fields)**                                 | One stage only (Form I–II), so no split is needed. Topics are the booklet's own competence statements.                                                                                                                                                                                                   |
| **Primary**                                                       | SFNA and PSLE each cover one stage, so no split applies. NECTA does not publish a per-standard breakdown.                                                                                                                                                                                                |

## What is still not possible

NECTA's finest published granularity is **Form I–II** and **Form I–IV**. There is
no published split between Form I and Form II, or between Form III and Form IV,
or between Form V and Form VI — so a Form I paper and a Form II paper draw on the
same pool. Splitting those would require TIE's per-form syllabi, which were
unreachable during this work (`tie.go.tz` refused connections).

## Follow-up: the rows that bind

A topic list can be complete and still be ignored, because the weighting only
applies where a specification row _matches_ a topic name. `npm test` reports the
binding rate, and three findings came out of chasing it down:

1. **017, 051 and 052 had no list for the level they are examined at.** Music
   fell back to its Form I–II areas by accident rather than by design; Food and
   Nutrition and Textiles were setting Form IV papers on Form II topics — a
   content bug, not just a weighting one. Fixed as noted in the table above.
2. **The matcher lived in two copies**, one in the generator and one in the
   test, so the reported rate could drift from what a paper actually did. It is
   now one function, `src/lib/topic-match.ts`, used by both.
3. **NECTA's own booklets disagree on plurals** — the FTNA Music table says
   "Rudiments of music" where the CSEE one says "Rudiment of music", and the
   same happens with "Opening/Openings and fastenings". The matcher now folds
   simple plurals, keeping "process", "analysis" and "nucleus" whole.

Together these took binding from **511/561 rows (91%) to 536/561 (96%)**, with
no subject binding fewer rows than before. `scripts/unbound-rows.ts` prints what
is left, next to the topics that were available to it:

```bash
npx tsx scripts/unbound-rows.ts        # every table with a gap
npx tsx scripts/unbound-rows.ts 025    # one subject
```

The 25 rows still unbound are mostly the wording mismatches already listed above
(Arabic's dropped script, Kiswahili's two vocabularies) plus a handful of rows
that genuinely name something the syllabus list does not.
