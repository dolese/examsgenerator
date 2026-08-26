# ExamsTZ

Examination paper generator for Tanzanian schools — Primary, Ordinary Level and
Advanced Level — built on the revised (2023) curriculum and NECTA's published
examination formats: SFNA, PSLE, FTNA, CSEE and ACSEE.

Papers follow the format NECTA publishes for the class: the same sections,
question counts, mark weights, rubric wording and timing. Two curricula are
carried side by side, because both are live in Tanzanian schools at once.

## What it does

- **Every exam a school sets** — weekly test, mid-term, terminal, annual,
  pre-mock, mock and pre-NECTA. Terminal and above keep the full national
  question count; only tests and mid-terms are shorter.
- **Class-scoped topics** — a Form I paper draws on Form I–II content, a Form IV
  mock on all four years, taken from NECTA's own content lists.
- **Weighted by the table of specifications** where NECTA publishes one, so a
  paper emphasises what the national paper emphasises.
- **No question set twice** — one paper never repeats a stem, and every
  multiple-choice item is offered answers of the kind it actually asks for.
- **Editable** — correct any question by hand before printing: its wording, its
  choices, which choice is right, and its marking guide. The header and
  instructions are editable too, so a regional or joint mock can carry the
  council, zone or syndicate that issued it.
- **Print ready** — renders as an A4 sheet with school header, candidate number
  box, optional answer space and an assessor grid where the real paper has one.
- **Optional AI question writer** — rewrites the generated slots as full
  NECTA-house-style questions via the Claude API.
- **A whole exam series at once** — every subject a class sits, on one exam
  type, printed back to back or saved to the library in one go.
- **School accounts and a shared library** — teachers at the same school sign in
  and save papers to one library everyone at that school can reopen.

The research behind the formats, subject lists and topic scoping is in
[`docs/`](./docs). Two of those documents are worth naming: what the generated
questions look like and what is still wrong with them, in
[`docs/question-quality.md`](./docs/question-quality.md), and how real Tanzanian
papers head themselves, transcribed line by line, in
[`docs/paper-headers.md`](./docs/paper-headers.md).

## Running locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Generating and printing papers needs nothing but Node. Accounts, the school
library and the question bank need Postgres:

```bash
npm run db:up   # Postgres 16 in Docker on port 5433
```

then put its URL in `.env` (see below). The AI question writer is the only
feature that needs an API key.

### Environment

Copy `.env.example` to `.env` and fill in what you need:

| Variable            | Required              | Purpose                                           |
| ------------------- | --------------------- | ------------------------------------------------- |
| `ANTHROPIC_API_KEY` | for AI questions only | Enables the question writer                       |
| `ANTHROPIC_MODEL`   | no                    | Overrides the model (defaults to `claude-opus-5`) |
| `DATABASE_URL`      | for accounts          | Accounts, the library and the question bank       |
| `PORT`              | no                    | Set by the host in production                     |

## Sharing a paper

The whole paper configuration lives in the URL, so a generated paper is a link:

```
/generate?curriculum=old&class=Form+IV&subject=031&seed=7&exam=prenecta
```

That reproduces byte-identical questions on any machine — no login, no storage.
Only values that differ from the defaults appear, so `/generate` stays clean.
Add `&view=scheme` for the marking scheme.

## Setting a whole exam series

A school does not set one paper, it sets a term's worth. `/series` takes a class
and an exam type and produces every subject's paper together — with the totals a
head of department actually needs:

```
8 papers · 80 questions · 800 marks · 20.0 hours of exam time
```

Untick the subjects your school does not offer. **Print all** lays every paper
out one after another, each starting on a fresh sheet; **Save all to library**
stores them individually, so each can be reopened and edited on its own.

The selection lives in the URL, tilde-joined so it stays short enough to paste
into a message:

```
/series?class=Form+II&exam=terminal&subjects=012~013~021~022~031~032~033~043
```

Subjects with more than one paper contribute all of them: a series that quietly
dropped Physics 2 would be missing an exam.

## Accounts and the school library

Signing in is optional: generating, previewing and printing all work signed out.
What an account adds is a library.

The first person from a school signs up at `/sign-in?mode=join`, which creates
the school and makes them its administrator. **Save to my papers** then stores
the paper for everyone at that school, and `/papers` lists what the school has
saved. Signed in, papers are headed with your school's name without your having
to type it.

### Inviting colleagues

Everyone after the first joins by invitation. An administrator presses **Invite
a colleague** on `/school` and gets a code plus a link to send. Codes work once,
expire after 14 days, and can be revoked before they are used; the alphabet
leaves out `I`, `L`, `O`, `0` and `1` so a code can be read out loud without
being misheard.

`/school` is also where administrators rename the school, promote a teacher to
administrator, or remove someone. Removing a teacher does not empty the
library — their saved papers pass to the administrator doing the removing,
because a paper belongs to the school rather than the person who set it. The
last administrator cannot demote themselves, since a school with no
administrator could never invite or manage anyone again.

Roles are enforced in the server functions, not just hidden in the interface: a
teacher calling `createInvite` or `renameSchool` directly is refused.

A saved paper is its _configuration_, not its rendered text — the generator
rebuilds the same questions from the same seed, so there is nothing to gain from
duplicating them. AI-written parts are the exception, since they cannot be
recomputed, so those are stored alongside and come back with the paper.

Every read and write is scoped to the signed-in user's school inside the `WHERE`
clause, so a paper id from another school simply matches nothing. Passwords are
hashed with `node:crypto`'s scrypt at OWASP's parameters; sessions are opaque
32-byte ids in an `httpOnly`, `sameSite=lax` cookie, valid for 30 days.

## The question bank

AI-written questions are the one thing the app cannot regenerate and the one
thing that costs money, so they are stored in Postgres and reused.

Questions are keyed by _slot_ — subject, class, curriculum, national exam,
medium, topic, question type, marks, item count — not by paper. Two papers
rarely match end to end, but their slots overlap constantly, so a new paper
reuses what it can and only pays for what is genuinely new. Three variants are
kept per slot so Reshuffle still produces a different paper; once a slot has
that many, it stops calling the model at all.

The effect is that cost falls and variety rises as the bank fills. Without
`DATABASE_URL` the app still runs — the bank is skipped and every AI paper is
written from scratch.

### Running the bank locally

```bash
npm run db:up          # Postgres 16 in Docker on port 5433
npm run db:test        # exercise the bank against it
```

`npm run dev` picks the database up from `.env`, so set it there once:

```
DATABASE_URL=postgres://postgres:examstz@localhost:5433/examstz
```

`npm run db:seed` fills the bank with placeholder variants for one paper's
slots, which lets you exercise the reuse path without an API key — the writer
should report _"10 reused from the bank, 0 newly written"_.

The schema is created on first use, so there is no migration step. `npm run
db:down` stops the container.

## Deploying to Railway

The build targets a plain Node server (`nitro` preset `node-server`), which is
what Railway runs.

1. Create a Railway project from this repository.
2. Railway detects Node and runs `npm run build`, then `npm start`, which serves
   `.output/server/index.mjs`.
3. Add the **Postgres** plugin. Railway injects `DATABASE_URL` and the schema is
   created on first use, so there is no migration step. Accounts and the school
   library need it; without it the deploy still generates and prints papers.
4. Add `ANTHROPIC_API_KEY` as a service variable if you want the AI writer.
   `PORT` is injected by Railway — do not set it yourself.

`railway.json` pins the build and start commands so the deploy does not depend
on autodetection.

## Scripts

| Script            | Does                                                         |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Dev server with HMR                                          |
| `npm run build`   | Production build into `.output/`                             |
| `npm start`       | Serve the production build                                   |
| `npm run preview` | Preview the build locally                                    |
| `npm run lint`    | ESLint                                                       |
| `npm run format`  | Prettier                                                     |
| `npm run db:up`   | Postgres 16 in Docker, port 5433                             |
| `npm run db:down` | Stop it                                                      |
| `npm run db:test` | Exercise the question bank                                   |
| `npm run db:seed` | Fill the bank for one paper                                  |
| `npm test`        | Sanitiser, invites, edits, matching, variety and bank checks |

## Notes

Not affiliated with NECTA or TIE. Generated papers are for school use and
rehearsal.
