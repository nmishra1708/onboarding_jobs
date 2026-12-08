import Groq from "groq-sdk";

export async function interpretWithGroq(prompt: string): Promise<string | null> {
  if (!process.env.GROQ_API_KEY) return null;
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0,
    messages: [{ role: "system", content: "Use only supplied synthetic case facts. Do not invent evidence." }, { role: "user", content: prompt }]
  });
  return completion.choices[0]?.message?.content || null;
}
