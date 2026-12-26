// The only file that talks to the AI. To switch to another model or company, change this file.
import { z } from "zod";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function askJson<T extends z.ZodType>(schema: T, system: string, prompt: string): Promise<z.infer<T>> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is missing");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const base = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com";

  const { $schema: _unused, ...jsonSchema } = z.toJSONSchema(schema) as Record<string, unknown>;
  // Google documents the first format. The second is the older one, used only if the first is refused.
  const formats = [
    { responseFormat: { text: { mimeType: "application/json", schema: jsonSchema } } },
    { responseMimeType: "application/json", responseJsonSchema: jsonSchema },
  ];

  let format = 0;
  let lastError = "no reply";
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, ...formats[format] },
      }),
      signal: AbortSignal.timeout(90_000),
    });

    if (!res.ok) {
      lastError = `${res.status} ${(await res.text()).slice(0, 300)}`;
      if (res.status === 400 && format === 0) {
        format = 1;
        continue;
      }
      if (res.status === 429 || res.status >= 500) {
        await sleep(4000 * (attempt + 1)); // free tier: wait for the per-minute limit to clear
        continue;
      }
      break;
    }

    const data = await res.json();
    const parts: { text?: string; thought?: boolean }[] = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    try {
      const parsed = schema.safeParse(JSON.parse(text));
      if (parsed.success) return parsed.data;
      lastError = `reply did not match the expected shape: ${parsed.error.issues[0]?.message}`;
    } catch {
      lastError = "reply was not valid JSON";
    }
  }
  console.error("Gemini error:", lastError);
  throw new Error(
    lastError.startsWith("429")
      ? "The AI's free limit is used up for now. Try again in a minute."
      : "The AI model could not complete this step.",
  );
}
