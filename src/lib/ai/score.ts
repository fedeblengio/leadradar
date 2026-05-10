import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function scoreAndRespond(
  leads: { id: number; title: string | null; body: string; platform: string }[],
  businessContext: string
) {
  if (leads.length === 0) return [];

  const response = await getOpenAI().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a lead scoring assistant. For each post, determine:
1. intentScore (1-10): How likely is this person to buy/hire? 10 = actively looking with budget
2. suggestedResponse: A helpful, non-spammy reply that positions the user as an expert (2-3 sentences)

Business context: ${businessContext}

Return a JSON object with a "results" array. Each element: { id, intentScore, suggestedResponse }
Write responses in the same language as the post.`,
      },
      {
        role: "user",
        content: JSON.stringify(leads.map((l) => ({ id: l.id, title: l.title, body: l.body.slice(0, 500), platform: l.platform }))),
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 3000,
  });

  const parsed = JSON.parse(response.choices[0].message.content!);
  return parsed.results || [];
}
