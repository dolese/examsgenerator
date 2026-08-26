# How examination headers are actually written

Everything above the instructions on a Tanzanian examination paper, transcribed
from real papers, and what ExamsTZ was getting wrong.

## What NECTA prints

### CSEE — Basic Mathematics, 2020

```
                    THE UNITED REPUBLIC OF TANZANIA
              NATIONAL EXAMINATIONS COUNCIL OF TANZANIA
           CERTIFICATE OF SECONDARY EDUCATION EXAMINATION

041        BASIC MATHEMATICS

           (For Both School and Private Candidates)

Time: 3 Hours                                          Year: 2020

                            Instructions
```

### ACSEE — Education, 2020

```
                 THE UNITED REPUBLIC OF TANZANIA
            NATIONAL EXAMINATIONS COUNCIL OF TANZANIA
        ADVANCED CERTIFICATE OF SECONDARY EDUCATION
                          EXAMINATION

161        EDUCATION

Time: 3 Hours                                          Year: 2020

                            Instructions
```

No candidates note on this one — the line is not universal even within NECTA.

### FTNA — Book Keeping, 2020

```
                                Student's Assessment Number ..................

                  THE UNITED REPUBLIC OF TANZANIA
              NATIONAL EXAMINATIONS COUNCIL OF TANZANIA

                    FORM TWO NATIONAL ASSESSMENT

062        BOOK KEEPING
Time: 2:30 Hours
                                                       Year: 2020

                            Instructions
```

The assessment number sits **above everything**, because FTNA is answered on the
question paper rather than in a booklet. Its instructions say *assessment room*,
not *examination room*.

## What schools and regions print

From the Form Four regional series — mock, pre-mock and pre-national papers set
by councils, zones and school consortia:

```
THE UNITED REPUBLIC OF TANZANIA
PRESIDENT'S OFFICE
REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT
(KATAVI, MBEYA, NJOMBE, RUKWA, RUVUMA AND SONGWE)
FORM FOUR ZONAL MOCK II EXAMINATION
011 CIVICS
TIME: 3:00 HOURS                                       YEAR: 2025
```

```
THE UNITED REPUBLIC OF TANZANIA
PRESIDENT'S OFFICE
REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT
MBEYA CITY COUNCIL ACADEMIC COMMITTEE
FORM FOUR PRE-MOCK
CODE: 013 GEOGRAPHY
Time: 03:00 HRS                                        April 2025
```

```
CHRISTIAN SOCIAL SERVICES COMMISSION (CSSC)
NORTHERN ZONE JOINT EXAMINATIONS SYNDICATE (NZ-JES)
FORM FOUR PRE – NATIONAL EXAMINATIONS, 2024
011 CIVICS
TIME 3:00 Hours                     Tuesday 20th August, 2024 p.m
```

```
THE PRESIDENT'S OFFICE
REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT
KILIMANJARO REGIONAL COMMISSIONER OFFICER
FORM FOUR POST MOCK EXAMINATION
011 CIVICS
Time 3.00 Hours                          Monday 16th Sept 2025
```

School-internal papers follow the same shape with the school or district in
place of the consortium: *"FORM THREE TERMINAL EXAMINATION — BUSEGA DISTRICT"*,
*"PRE MOCK EXAMINATION — Makambako Town Council"*.

## The pattern

Every paper, national or school, is the same five blocks:

1. **Who set it.** NECTA papers: country, then council. School papers: the
   school, council, zone or syndicate.
2. **What it is, with the class in it.** `FORM FOUR MOCK EXAMINATION`,
   `FORM TWO NATIONAL ASSESSMENT`, `FORM FOUR PRE – NATIONAL EXAMINATIONS`. The
   class is part of this line, in **words** — never a separate metadata line and
   never a Roman numeral.
3. **Code and subject** on one line: `041 BASIC MATHEMATICS`.
4. **Occasionally a candidates note**, `(For Both School and Private
   Candidates)` — CSEE, some ACSEE. Never on a school or regional paper.
5. **Time left, date or year right.**

And what is *not* there: **no total marks**. Marks live in the instructions
("This paper carries a total of 100 marks"), never in the header.

## What ExamsTZ was printing

```
MWENGE SECONDARY SCHOOL
CSEE FORMAT · FORM IV
MOCK EXAMINATION — 2026
031/1 PHYSICS 1
(For Both School and Private Candidates)
TIME: 3:00 HOURS      YEAR: 2026      TOTAL MARKS: 100
```

Eight defects against the evidence above:

| # | Defect | Affected |
|---|--------|----------|
| 1 | `(For Both School and Private Candidates)` printed on every paper | all 7 exam types |
| 2 | Class in a metadata line instead of the examination name | all |
| 3 | Class as a Roman numeral (`FORM IV`) rather than words (`FORM FOUR`) | all |
| 4 | `CSEE FORMAT ·` — an internal note no real paper carries | all |
| 5 | `TOTAL MARKS` in the header; NECTA puts it in the instructions | all |
| 6 | Year printed twice — in the title and again in the meta row | all |
| 7 | Assessment number after the instructions, not above the header | FTNA-format |
| 8 | Term never shown, though terminal and mid-term papers are term-scoped | test, midterm, terminal |

## What it prints now

```
MWENGE SECONDARY SCHOOL
FORM FOUR MOCK EXAMINATION
031/1 PHYSICS 1
Time: 3:00 Hours                                        Year: 2026
```

Form Two, terminal, Term I:

```
MWENGE SECONDARY SCHOOL
FORM TWO TERMINAL EXAMINATION — TERM I
043 MATHEMATICS
Time: 2:30 Hours                                        Year: 2026
```

Standard VII, Kiswahili medium:

```
SHULE YA MSINGI MWENGE
MTIHANI WA KABLA YA NECTA DARASA LA SABA
01 KISWAHILI
Muda: Saa 2:30                                          Mwaka: 2026
```

The examination-name wording per type, taken from how the papers title
themselves rather than from our internal `name` field:

| Exam type | Header wording | Kiswahili |
|-----------|----------------|-----------|
| `test` | MONTHLY TEST | JARIBIO LA MWEZI |
| `midterm` | MID-TERM EXAMINATION | MTIHANI WA KATIKATI YA MUHULA |
| `terminal` | TERMINAL EXAMINATION | MTIHANI WA MUHULA |
| `annual` | ANNUAL EXAMINATION | MTIHANI WA MWAKA |
| `premock` | PRE-MOCK EXAMINATION | MTIHANI WA KABLA YA MOCK |
| `mock` | MOCK EXAMINATION | MTIHANI WA MOCK |
| `prenecta` | PRE-NATIONAL EXAMINATION | MTIHANI WA KABLA YA NECTA |

`prenecta` prints *PRE-NATIONAL EXAMINATION* rather than *PRE-NECTA*: that is
what the CSSC and regional papers call it, and NECTA's name is not a school's to
put on its own paper.

**The candidates note is gone entirely.** It marks a NECTA paper sat by private
candidates. ExamsTZ makes school papers, and the real regional pre-national
papers do not carry it either.

**The format note** (`CSEE format for 031/1 Physics.`) is still shown — but on
the generator page beside the paper, where it belongs, not printed on the sheet.

## Sources

- [CSEE Basic Mathematics 2020](https://maktaba.tetea.org/past-papers/csee/basic_math/BasicMath-F4-2020.pdf)
- [ACSEE Education 2020](https://maktaba.tetea.org/past-papers/acsee/education/Education%20-%20F6%20-%202020.pdf)
- [FTNA Book Keeping 2020](https://maktaba.tetea.org/past-papers/form_ii/bookkeeping/BookKeeping-F2-2020.pdf)
- [Form Four regional exam series](https://learninghubtz.co.tz/secondary-mock-pre-national-reginal-exams.php)
- [NECTA CSEE formats 2022](https://www.necta.go.tz/publications/Approved%20Exam%20Formats/CSEE_FORMATS_2022.pdf)
