import { createServerFn } from "@tanstack/react-start";

export interface AiSlotRequest {
  topic: string;
  kind: string;
  marks: number;
}

export interface AiQuestion {
  topic: string;
  parts: { label?: string; text: string; options?: string[] }[];
}

interface Input {
  subject: string;
  level: string;
  className: string;
  examName: string;
  slots: AiSlotRequest[];
}

export const generateAiQuestions = createServerFn({ method: "POST" })
  .inputValidator((data: Input) => {
    if (!data || !Array.isArray(data.slots) || data.slots.length === 0) {
      throw new Error("At least one question slot is required");
    }
    if (data.slots.length > 30) throw new Error("Too many slots requested");
    return data;
  })
  .handler(async ({ data }): Promise<{ questions: AiQuestion[]; error?: string }> => {
    const SYSTEM = `You are a senior Tanzanian NECTA examiner setting school examination papers.
Write questions exactly in NECTA house style:
- Use NECTA command words: State, Outline, Briefly explain, Determine, Evaluate, Find, Show that, With examples, Justify.
- Structured questions split into parts labelled "(a)", "(b)", with "(a) (i)" / "(a) (ii)" where needed.
- Part (a) is a plain skill/knowledge item; part (b) sets the same skill in a real Tanzanian context (shillings, shambas, buses, districts, local businesses).
- Multiple choice questions have exactly four plausible options, one correct.
- Never write mark allocations inside the question text; marks are printed by the paper itself.
- Write mathematics in plain Unicode (x², √2, π, ≤, ∫, θ) — never LaTeX, never $ delimiters or \\( \\).
- Never mention that the questions are AI generated, never add answers or explanations.`;

    /** Strip LaTeX delimiters and any mark tags the model added to the text. */
    const clean = (text: string): string =>
      text
        .replace(/\\[()[\]]/g, "")
        .replace(/\$+/g, "")
        .replace(/\\text\{([^}]*)\}/g, "$1")
        .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
        .replace(/\\(?:left|right|displaystyle|,|;)/g, "")
        .replace(/\s*\(\s*\d+\s*marks?\s*\)/gi, "")
        .trim();

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { questions: [], error: "AI is not configured for this project." };

    const list = data.slots
      .map((s, i) => `${i + 1}. topic: ${s.topic}; type: ${s.kind}; marks: ${s.marks}`)
      .join("\n");

    const prompt = `Set questions for a ${data.examName} in ${data.subject} for ${data.className} (${data.level}) in Tanzania, following the revised competence-based curriculum.
Produce one question for each numbered slot below, in the same order:
${list}

Return JSON of the form {"questions":[{"parts":[{"label":"(a)","text":"..."},{"label":"(b)","text":"..."}]}]}.
For a multiple choice slot use a single part with no label and an "options" array of four strings.
The mark allocation must match the slot.`;

    let res: Response;
    try {
      res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Lovable-API-Key": apiKey,
          "X-Lovable-AIG-SDK": "fetch",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch {
      return { questions: [], error: "Could not reach the question writer. Please try again." };
    }

    if (!res.ok) {
      const body = await res.text();
      console.error(`AI question generation failed [${res.status}]: ${body}`);
      if (res.status === 429) return { questions: [], error: "Too many requests just now — try again in a moment." };
      if (res.status === 402)
        return { questions: [], error: "AI credits for this workspace are exhausted. Add credits to keep using AI questions." };
      return { questions: [], error: `The question writer returned an error (${res.status}).` };
    }

    const payload = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = payload.choices?.[0]?.message?.content ?? "";
    let parsed: { questions?: AiQuestion[] };
    try {
      parsed = JSON.parse(content) as { questions?: AiQuestion[] };
    } catch {
      return { questions: [], error: "The question writer returned an unreadable answer. Try again." };
    }

    const questions = (parsed.questions ?? []).slice(0, data.slots.length).map((q, i) => ({
      topic: data.slots[i]?.topic ?? "",
      parts: (q.parts ?? [])
        .filter((part) => typeof part?.text === "string" && part.text.trim().length > 0)
        .map((part) => ({ ...part, text: clean(part.text) })),
    }));

    if (questions.length === 0) return { questions: [], error: "No questions were produced. Try again." };
    return { questions };
  });
