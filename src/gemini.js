const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export async function generateGeminiCoaching(profile, result, apiKey) {
  if (!apiKey) {
    return null;
  }

  const prompt = [
    "You are a calm civic education guide.",
    "Given the user profile and the deterministic plan, write:",
    "1. a three-sentence election guidance note",
    "2. one misinformation or confusion risk to watch for",
    "3. one encouraging line that nudges action",
    "Keep it practical, non-partisan, and grounded in official-process thinking.",
    "",
    `Profile: ${JSON.stringify(profile)}`,
    `Plan: ${JSON.stringify({
      mode: result.mode,
      summary: result.summary,
      checklist: result.checklist
    })}`
  ].join("\n");

  const response = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}.`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n").trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}
