import { createServerFn } from "@tanstack/react-start";
import Anthropic from "@anthropic-ai/sdk";
import { existingTexts, reuseFromBank, saveToBank, type BankContext } from "@/lib/question-bank";
import { sanitiseParts } from "@/lib/ai-answers";

export interface AiSlotRequest {
  topic: string;
  kind: string;
  marks: number;
  /** Section the question sits in, e.g. "SECTION B". */
  section?: string;
  /** Items inside a single objective or matching question. */
  items?: number;
}

export interface AiQuestionPart {
  label?: string;
  text: string;
  options?: string[];
  listA?: string[];
  listB?: string[];
  /** Index into `options` of the correct choice. */
  answerIndex?: number;
  /** Matching question: the List B letter answering each List A cue. */
  answerKey?: string[];
  /** What a marker awards for, on a question with no single answer. */
  markingGuide?: string;
}

export interface AiQuestion {
  topic: string;
  parts: AiQuestionPart[];
}

interface Input {
  subject: string;
  level: string;
  className: string;
  examName: string;
  paperName: string;
  /** SFNA, PSLE, FTNA, CSEE or ACSEE — the format the paper follows. */
  nationalExam: string;
  /** "revised" for the TIE 2023 syllabi, "old" for the syllabi still examined. */
  curriculum: string;
  /** "sw" when the paper is set and answered in Kiswahili. */
  medium: string;
  slots: AiSlotRequest[];
}

export const generateAiQuestions = createServerFn({ method: "POST" })
  .validator((data: Input) => {
    if (!data || !Array.isArray(data.slots) || data.slots.length === 0) {
      throw new Error("At least one question slot is required");
    }
    if (data.slots.length > 30) throw new Error("Too many slots requested");
    return data;
  })
  .handler(
    async ({
      data,
    }): Promise<{
      questions: AiQuestion[];
      error?: string;
      /** How many slots came from the bank rather than the model. */
      reused?: number;
      generated?: number;
    }> => {
      const sw = data.medium === "sw";

      const SYSTEM = `You are a senior Tanzanian NECTA examiner setting school examination papers.
Write questions exactly in NECTA house style for the ${data.nationalExam} format:
- Use NECTA command words: State, Outline, Briefly explain, Determine, Evaluate, Find, Show that, With examples, Justify. ${
        sw
          ? "Because this paper is in Kiswahili, use: Taja, Eleza kwa ufupi, Fafanua, Onesha, Tathmini, Jadili, Thibitisha."
          : ""
      }
- Structured questions split into parts labelled "(a)", "(b)", with "(a) (i)" / "(a) (ii)" where needed.
- Part (a) is a plain skill or knowledge item; part (b) sets the same skill in a real Tanzanian context (shillings, shambas, buses, districts, local businesses).
- Multiple choice questions have exactly four plausible options, one correct.
- Matching questions give a List A of cues and a List B of responses, with two more responses in List B than in List A so the extras act as distractors.
- Practical questions describe a task the candidate performs with the apparatus, specimens, tools or materials provided, and say what is assessed.
- Never write mark allocations inside the question text; marks are printed by the paper itself.
- Write mathematics in plain Unicode (x², √2, π, ≤, ∫, θ) — never LaTeX, never $ delimiters or \\( \\).
- Never mention that the questions are AI generated, and never put the answer or an explanation into the question text — answers belong in the separate answer fields described below.
${sw ? "Write EVERY question, option and list entry in Kiswahili." : "Write every question in English."}`;

      const bankContext: BankContext = {
        subject: data.subject,
        className: data.className,
        curriculum: data.curriculum,
        nationalExam: data.nationalExam,
        medium: data.medium,
      };

      // Anything the bank already holds costs nothing. Only what is left goes to
      // the model, so a paper that overlaps an earlier one is largely free.
      const reused = await reuseFromBank(bankContext, data.slots, Math.random);
      const pending = data.slots
        .map((slot, index) => ({ slot, index }))
        .filter(({ index }) => !reused.has(index));

      const answer = (fresh: Map<number, AiQuestionPart[]>) => ({
        questions: data.slots.map((slot, i) => ({
          topic: slot.topic,
          parts: fresh.get(i) ?? reused.get(i) ?? [],
        })),
        reused: reused.size,
        generated: fresh.size,
      });

      if (!pending.length) return answer(new Map());

      if (!process.env["ANTHROPIC_API_KEY"]) {
        // Whatever the bank held is still worth returning.
        if (reused.size) return answer(new Map());
        return {
          questions: [],
          error: "AI is not configured. Set ANTHROPIC_API_KEY to enable the question writer.",
        };
      }

      // What the bank already holds for these slots. Without it the writer works
      // blind: it cannot know an earlier paper already asked its question, so a
      // slot below the reuse threshold tends to come back much the same shape
      // with the figures moved — which is not variety.
      const seen = await existingTexts(
        bankContext,
        pending.map((p) => p.slot),
      );
      const alreadySet = [...seen.entries()]
        .map(([i, texts]) => `${i + 1}. ${texts.map((t) => `"${t}"`).join(" / ")}`)
        .join("\n");

      const list = pending
        .map(({ slot: s }, i) => {
          const where = s.section ? `; section: ${s.section}` : "";
          const items = s.items ? `; items: ${s.items}` : "";
          return `${i + 1}. topic: ${s.topic}; type: ${s.kind}; marks: ${s.marks}${items}${where}`;
        })
        .join("\n");

      const syllabus =
        data.curriculum === "revised"
          ? "the revised competence-based curriculum (TIE 2023 syllabi)"
          : "the syllabi still examined by NECTA at this level";

      const prompt = `Set questions for a ${data.examName} in ${data.subject} for ${data.className} (${data.level}) in Tanzania, following ${syllabus}.
The paper is ${data.paperName}, set in the ${data.nationalExam} format.
Produce one question for each numbered slot below, in the same order:
${list}

Return JSON of the form {"questions":[{"parts":[{"label":"(a)","text":"..."},{"label":"(b)","text":"..."}]}]}.
For an objective slot with an item count, return that many parts labelled "(i)", "(ii)", "(iii)" and so on, each a separate multiple-choice item with its own "options" array of four strings; the slot lists one topic per item, separated by "; ", so set each item on its own topic. An objective slot with no item count is a single part with no label and one "options" array.
For a matching slot use a single part whose "text" is the matching instruction, with "listA" holding exactly the number of cues given by the slot's item count and "listB" holding those responses plus two extra distractors.
For a practical slot use a single part describing the task and what will be assessed.
The mark allocation must match the slot.

Every question must also carry its answer, because the paper is issued with a marking scheme:
- On each multiple-choice part add "answerIndex": the 0-based position in that part's "options" array of the correct choice. Vary which position is correct across the items.
- On a matching part add "answerKey": an array with one entry per List A cue, each the List B letter ("A", "B", …) that answers it.
- On every written part (short, structured, essay, practical) add "markingGuide": one line naming the points a marker awards for and how the marks split, in the style NECTA marking schemes use — e.g. "Any 4 of: soil exhaustion; falling prices; forced labour; poor transport. 2 marks each." Do not write a full model answer.${
        sw ? "\n- Write the markingGuide in Kiswahili." : ""
      }${
        alreadySet
          ? `\n\nThese questions have already been set for these slots in earlier papers:\n${alreadySet}\nFor those slots, assess the same objective but set something genuinely different. Changing the names, the figures or the wording is not enough — change what the candidate has to do: a different sub-skill of the topic, a different question structure, or a different situation in which to apply it.`
          : ""
      }`;

      const model = process.env["ANTHROPIC_MODEL"] ?? "claude-opus-5";
      const client = new Anthropic();

      let content = "";
      try {
        const response = await client.messages.create({
          // Override per deployment without touching code; see .env.example.
          model,
          max_tokens: 16000,
          system: SYSTEM,
          // Setting questions is bounded generation rather than hard reasoning,
          // so low effort keeps latency and cost down without hurting quality.
          thinking: { type: "adaptive" },
          output_config: { effort: "low" },
          messages: [{ role: "user", content: prompt }],
        });

        if (response.stop_reason === "refusal") {
          console.error("Question writer declined the request", response.stop_details);
          return { questions: [], error: "The question writer declined this request." };
        }

        for (const block of response.content) {
          if (block.type === "text") content += block.text;
        }
      } catch (error) {
        if (error instanceof Anthropic.RateLimitError) {
          return { questions: [], error: "Too many requests just now — try again in a moment." };
        }
        if (error instanceof Anthropic.AuthenticationError) {
          console.error("Anthropic credentials rejected", error);
          return {
            questions: [],
            error: "The question writer is not authorised. Check ANTHROPIC_API_KEY.",
          };
        }
        if (error instanceof Anthropic.APIConnectionError) {
          return { questions: [], error: "Could not reach the question writer. Please try again." };
        }
        if (error instanceof Anthropic.APIError) {
          console.error("Question writer failed", error);
          return {
            questions: [],
            error: "The question writer returned an error. Please try again.",
          };
        }
        throw error;
      }

      // The model is asked for bare JSON, but a stray sentence or code fence
      // before it should not lose the whole paper.
      const parsed = parseQuestions(content);
      if (!parsed) {
        return {
          questions: [],
          error: "The question writer returned an unreadable answer. Try again.",
        };
      }

      // The model answered the pending slots in order, so map its replies back to
      // the positions they were requested for.
      const fresh = new Map<number, AiQuestionPart[]>();
      const written: { slot: AiSlotRequest; parts: AiQuestionPart[] }[] = [];

      (parsed.questions ?? []).slice(0, pending.length).forEach((q, i) => {
        const target = pending[i];
        if (!target) return;
        const parts = sanitiseParts(q.parts);
        if (!parts.length) return;
        fresh.set(target.index, parts);
        written.push({ slot: target.slot, parts });
      });

      // Storing is best-effort: a paper must not fail because the bank is down.
      await saveToBank(bankContext, written, model);

      const questions = answer(fresh).questions;

      if (questions.length === 0)
        return { questions: [], error: "No questions were produced. Try again." };
      return { questions };
    },
  );

/** Pull the questions object out of the reply, tolerating a code fence or a preamble. */
function parseQuestions(content: string): { questions?: AiQuestion[] } | null {
  const candidates = [content.trim()];

  const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced?.[1]) candidates.push(fenced[1].trim());

  const first = content.indexOf("{");
  const last = content.lastIndexOf("}");
  if (first !== -1 && last > first) candidates.push(content.slice(first, last + 1));

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const value = JSON.parse(candidate) as { questions?: AiQuestion[] };
      if (value && typeof value === "object") return value;
    } catch {
      // try the next candidate
    }
  }
  return null;
}
