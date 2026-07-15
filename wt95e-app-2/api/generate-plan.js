// Vercel serverless function.
// Deployed at /api/generate-plan. Keeps the Anthropic API key on the server,
// never exposed to the browser.
//
// Required environment variable on Vercel: ANTHROPIC_API_KEY
//
// Daily cap (optional but recommended): serverless functions don't share
// memory between requests, so a simple in-code counter can't track "how many
// today" across all visitors. Instead this uses Upstash Redis (a tiny free
// cloud counter, see README) to enforce a shared daily limit. If the two
// Upstash env vars below are not set, the cap is skipped entirely and the
// tool runs uncapped, so it still works without them.
//
// Optional environment variables:
//   UPSTASH_REDIS_REST_URL
//   UPSTASH_REDIS_REST_TOKEN
//   DAILY_PLAN_LIMIT (defaults to 150 if not set)

async function checkAndIncrementDailyCount() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const limit = parseInt(process.env.DAILY_PLAN_LIMIT || "150", 10);

  if (!url || !token) {
    // No Upstash configured, so no cap is enforced.
    return { capped: false };
  }

  const today = new Date().toISOString().slice(0, 10); // e.g. 2026-07-15
  const key = `wt95e_plans_${today}`;

  // INCR the counter for today, then read it back.
  const incrResponse = await fetch(`${url}/incr/${key}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const incrData = await incrResponse.json();
  const countSoFar = incrData.result;

  // Make sure today's key expires after 2 days so it doesn't pile up forever.
  await fetch(`${url}/expire/${key}/172800`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return { capped: countSoFar > limit, countSoFar, limit };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY" });
    return;
  }

  const { firstName, severance, outgoings, notice, worryLabel, weeksRunway } = req.body || {};

  if (!severance || !outgoings || !notice || !worryLabel) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  try {
    const usage = await checkAndIncrementDailyCount();
    if (usage.capped) {
      res.status(429).json({
        error: "daily_limit_reached",
        message: "So many people are getting their plan today that we've reached today's limit. Please come back tomorrow.",
      });
      return;
    }
  } catch (err) {
    // If the usage check itself fails, don't block real users over it.
    console.error("Usage cap check failed, continuing without cap:", err);
  }

  const prompt = `You are writing inside a faith-grounded, no-fluff brand for people who just went through redundancy, called "When the 9-to-5 Ends". Voice: warm, plain-spoken, practical, hopeful but never saccharine, never corporate. UK context (£, weeks of notice). No em-dashes anywhere. No hype words like "hustle" or "crush it".

A visitor just shared:
- First name: ${firstName || "friend"}
- Severance/redundancy payout: £${severance}
- Essential monthly outgoings: £${outgoings}
- Notice period: ${notice} weeks
- Biggest worry right now: ${worryLabel}
- Calculated financial runway: approximately ${weeksRunway} weeks

Write a short, personalised "First 30 Days" plan for them. Return ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:
{
  "greeting": "one warm sentence using their first name, naming their specific worry without being dramatic",
  "runwayLine": "one plain sentence stating their runway in weeks and what it means in practical terms",
  "steps": [
    {"day": "Days 1-7", "title": "short action title", "detail": "1-2 sentences, concrete and specific to their worry and numbers"},
    {"day": "Days 8-20", "title": "short action title", "detail": "1-2 sentences"},
    {"day": "Days 21-30", "title": "short action title", "detail": "1-2 sentences"}
  ],
  "encouragement": "one or two sentences, faith-grounded but gentle, no Bible verse citation needed, just tone"
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", errText);
      res.status(502).json({ error: "Upstream API error" });
      return;
    }

    const data = await response.json();
    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .replace(/```json|```/g, "")
      .trim();

    const parsed = JSON.parse(text);
    res.status(200).json(parsed);
  } catch (err) {
    console.error("generate-plan error:", err);
    res.status(500).json({ error: "Failed to generate plan" });
  }
}
