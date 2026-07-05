export async function summarizeText(apiKey, text) {
  if (!apiKey) {
    throw new Error("Missing Groq API key. Add it in Settings first.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content:
            "You summarize short highlighted excerpts from webpages into 1-2 concise sentences. Be direct, no preamble.",
        },
        {
          role: "user",
          content: `Summarize this excerpt:\n\n"""${text}"""`,
        },
      ],
      temperature: 0.4,
      max_tokens: 120,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const message = errBody?.error?.message || `Groq request failed (${response.status})`;
    throw new Error(message);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || "No summary returned.";
}
