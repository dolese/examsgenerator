# Question quality

What the generator produces without the AI writer, what was wrong with it, and
what is still wrong. Measured with `scripts/audit-papers.ts`, which generates
every subject × class × exam type — 2,083 papers — and reads the questions
rather than counting them.

## Repetition: 1,442 papers → 15

The first audit found that **1,442 of 2,083 papers asked the same question more
than once**, and mean within-paper variety was 85%. The worst cases printed one
stem five times over:

```
40%  06 06E  Standard V  terminal  Uraia na Maadili
       5x Taasisi inayohusika na masuala ya Alama za taifa ni
       5x Sababu muhimu zaidi ya kukuza Alama za taifa katika jamii ni
       4x Ipi kati ya zifuatazo inaeleza vizuri zaidi Maadili?
```

Two causes, both fixed.

**Stems were drawn independently per slot.** A ten-item multiple-choice section
built from a pool of five collides by simple arithmetic. `src/lib/stem-deck.ts`
now deals each stem once before any is dealt again, and refuses a stem whose
_filled_ text has already appeared in the paper — so the same stem may return
only on a different topic. One deck lives for one paper, drawing from the
paper's own `Rand`, so a seed still reproduces a paper exactly.

**The pools were too small to fill a section.** Four objective stems cannot
produce ten distinct items however they are dealt. The banks grew from 4–5
objective stems per family to 12–13, and every other question kind grew with
them: **406 stems added**, 163 objective stems across 14 English families plus
the Kiswahili-medium banks.

Two smaller fixes closed the rest. Mathematics builders are now walked in a
shuffled order rather than sampled at random, and every part of a question is
checked rather than only the first — a repeated `(b)` inside an otherwise new
question is exactly what a candidate notices. Where a topic's builders are
genuinely exhausted the generator falls through to the family stems instead of
printing a duplicate.

**Result: mean variety 100%, 15 papers repeating any printed line** — all of
them an _instruction_ line ("Choose the correct answer from the box…") on a
primary class whose topic list is too short for the allocator to give each
question its own topic. `scripts/test-paper-variety.ts` holds the budget at 25
papers and no line printed more than twice.

## Answer choices that match the question

Options used to be drawn from a per-family pool independently of the stem, which
produced items that did not hang together at all:

```
The people most affected by elementary surveying and map making were
  A. The definition given in the syllabus
  B. A definition belonging to a different topic
  C. None of the above
  D. The everyday, non-technical meaning
```

Every stem now carries **what it asks for** — a period, a person, an instrument,
a cause, a unit, an order of steps — as data next to the stem itself
(`["The instrument used to measure the quantity in {t} is", "instrument"]`), and
the choices come from the set for that kind in `src/data/option-sets.ts`. All
234 stems were tagged, and 25 whose wording misled the first pass were corrected
by hand. The same item now reads:

```
The condition necessary for the process in optical instruments to take place is
  A. A condition that helps but is not required
  B. A condition that prevents it
  C. The condition that must be present
  D. A condition belonging to a different process
```

The generator has no content database behind a topic, so the choices are still
written at one remove from the subject matter. What changed is that the item is
now a _well-formed examination question_ a teacher can substitute real content
into — and the AI writer replaces them outright.

## Grammar

Topic names are singular or plural — "Magnetism", "Waves", "Optical
instruments" — so no verb in a template may agree with `{t}`. The homepage
preview surfaced "Explain briefly how **waves takes** place". 41 stem
occurrences were reworded so the topic is never the grammatical subject
("Explain briefly the process involved in {t}…"). The eight remaining stems that
match the pattern are correct English: the verb agrees with a preceding noun
("the method", "knowledge", "a deficiency").

## Geography

Geography was classed with History and inherited its stems, which produced "The
evidence used by **historians** when studying the solar system". It now has its
own family: map extracts, distributions, field data and survey instruments.
Codes 013, 113 and A06E.

## Editing by hand

The generator gets a paper's _shape_ right but cannot know the syllabus content
behind a topic, so some questions will always need correcting before a teacher
prints them. Every question on the paper now carries a pencil in the margin
(`no-print`, so the sheet on screen is the sheet that comes out of the printer)
which opens an editor for its text, its choices, which choice is correct, and
its marking guide.

Edits are written into the **same per-slot override map the AI writer uses**
(`aiParts`, keyed `sectionIndex:questionIndex`), which means they were already
saved with the paper, already restored when it is reopened from the school
library, and already reflected in the marking scheme — no second mechanism.
An edited question is marked with a small ✎ on screen only, and _Reset to
generated_ drops that one override without touching the others.

Changing the class, subject, exam type, topics or seed rebuilds the paper and
makes the slot keys meaningless, so the overrides have to go. Because that is
real work to lose, those changes now **ask first** rather than discarding
silently.

One piece of that is easy to get subtly wrong and is tested directly in
`scripts/test-question-edits.ts`: deleting a choice above the correct one shifts
every later choice down, so `answerIndex` has to move with it. Leaving it alone
would silently mark a different option correct — a mistake nobody notices until
a class has been marked against it.

## Editing the header and instructions

Everything above the first question is editable too, from the same margin
pencil. The generator words the header from the class, subject and exam type,
which is right for a school's own paper — but a real Tanzanian mock is as often
issued by a council, a zone or a school syndicate, printing that body above the
school name with its own wording underneath. Rather than guess at every
arrangement, the header is simply typed over:

```
CHRISTIAN SOCIAL SERVICES COMMISSION (CSSC)      ← issuing body, added by hand
MWENGE SECONDARY SCHOOL
FORM FOUR PRE-NATIONAL EXAMINATION, 2026
012 HISTORY
Time: 3:00 Hours          Tuesday 20th August, 2026 p.m
```

Editable: the issuing-body lines, school, examination line, code, subject, time,
date or year, and the instruction list — which can be reworded, added to,
deleted from and reordered.

**An empty box means "keep what the generator writes."** Only fields actually
typed over are stored, so changing the subject updates the code and subject line
while the letterhead and date stay put. Verified: switching History to Geography
moved `012 HISTORY` to `013 GEOGRAPHY` and left everything else alone.

One exception is deliberate. Instructions _describe the paper_ — "sections A, B
and C with a total of eleven (11) questions" — so an edited instruction list is
dropped, with a notice, when the paper's shape changes underneath it. A
letterhead is not tied to the paper's contents; that sentence is, and printing a
stale one on the front page is exactly the sort of silent wrongness a teacher
would not catch.

Overrides are stored in a `header` jsonb column added to `papers` by an
idempotent `ALTER TABLE`, so an existing deployment picks it up on next start
with no migration step.

## Repetition across papers, not just within one

`test-paper-variety.ts` proves no question repeats inside a single paper. That
is the easy half. The harder question is what a teacher sees across the papers
they set over a term — and `scripts/audit-repetition.ts` measures it three ways:

|           | what it counts                             |
| --------- | ------------------------------------------ |
| verbatim  | the same sentence, word for word           |
| skeleton  | the same sentence with the digits blanked  |
| blueprint | the same topic, kind and skeleton together |

Eight reshuffles of the same paper, before any of the work below:

```
verbatim  skeleton   subject
   69%      22%      142 Advanced Mathematics (Form VI)
   81%      35%      041 Basic Mathematics (Form IV)
   79%      29%      043 Mathematics (Form II)
   43%      43%      011 Civics (Form IV)
```

The gap between the two columns is the whole problem. A Mathematics builder
re-rolls its figures on every draw, so "Solve 2x + 5 = 15" and "Solve 3x + 7 =
24" are different sentences testing the identical thing in the identical shape:
four fifths of Basic Mathematics texts were distinct, but only a third of its
_structures_ were. That is number variation, not question variety.

Where verbatim and skeleton are equal — Civics, History — the stems carry no
digits, and the shortfall is a different one: the deck resets per paper, so
across eight papers the same twelve stems cycle.

**The deck now records a question's skeleton alongside its text**, and treats a
renumbered question as a repeat. Form II Mathematics went from 29% to 46%
structurally distinct, Additional Mathematics from 30% to 49%.

Advanced Mathematics did not move, and that is informative: the mechanism can
only reach for an alternative if one exists. At 22% its curated builders are
simply too few, which is a content gap rather than a mechanism gap.

**The AI writer is no longer set to work blind.** It is now told what the bank
already holds for each slot and asked to assess the same objective differently —
explicitly, that changing the names, the figures or the wording is not enough.

### What this does not yet do

- **No history across papers.** The deck lives for one paper, because it must:
  the seed has to reproduce a paper exactly. Guaranteeing that next term's paper
  differs from this term's needs the generated questions stored and consulted,
  which is a schema and a privacy question, not a code change.
- **No semantic duplicate detection.** Two questions worded differently but
  asking the same thing would need embeddings and a vector store — a real
  dependency and a per-question cost. For template-generated questions it is
  also unnecessary: the generator knows the structure and does not have to infer
  it. It would only earn its place for AI-written questions.

## Still open

- **15 papers repeat a printed instruction line.** Primary classes with two or
  three topics in the pool; the allocator has nothing else to give the second
  question. Fixing it means either more topics per primary class or letting the
  prompt path pull the next topic from the rotation.
- **Options are generic.** They are of the right _kind_ but not drawn from the
  subject matter, which a strong candidate could exploit. A per-topic content
  bank, the AI writer, or a teacher editing the question by hand solves this.
- **Stem × topic mismatches.** "The people whose livelihood depends most on
  elementary surveying and map making are" is well-formed but odd. Nothing in
  the data says which stems suit which topics.
- **25 specification rows still do not bind** to a syllabus topic — down from 50;
  see [`topic-coverage-audit.md`](./topic-coverage-audit.md) for what is left and
  why.

## Running the audit

```bash
npx tsx scripts/audit-papers.ts              # summary across all 2,083 papers
npx tsx scripts/audit-papers.ts 031 "Form IV"  # print one paper in full
npx tsx scripts/test-paper-variety.ts        # the regression test, in npm test
npx tsx scripts/test-question-edits.ts       # option removal keeps the answer
```
