const { splitSentences } = require("./notes");

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Model did not return JSON.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

function groundedQuestions(notes, payload, count = 5) {
  const sentences = splitSentences(notes);
  const questions = [];
  for (const item of payload.questions || []) {
    const citation = typeof item.citation === "string" ? item.citation.trim() : "";
    const answer = typeof item.answer === "string" ? item.answer.trim() : "";
    const prompt = typeof item.prompt === "string" ? item.prompt.trim() : "";
    const choices = Array.isArray(item.choices) ? item.choices.map(String) : [];
    if (!citation || !answer || !prompt) continue;
    if (!notes.includes(citation)) continue;
    if (!citation.toLowerCase().includes(answer.toLowerCase())) continue;
    if (!choices.some((choice) => choice.toLowerCase() === answer.toLowerCase())) {
      choices.unshift(answer);
    }
    questions.push({
      id: `q${questions.length + 1}`,
      prompt,
      choices: choices.slice(0, 4),
      answer,
      citation,
      citationIndex: Math.max(0, sentences.findIndex((sentence) => sentence === citation)),
    });
    if (questions.length === count) break;
  }
  if (questions.length < 3) {
    throw new Error("Model questions were not grounded in the notes.");
  }
  return { engine: payload.engine || "model", questions, sentences };
}

async function callAdaption(notes) {
  const key = process.env.ADAPTION_API_KEY;
  if (!key) return null;
  const model = process.env.ADAPTION_MODEL || "qwen3.5-397b";
  const response = await fetch("https://api.prod.adaptionlabs.ai/api/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      instructions:
        "Return only JSON. Build a 5-question multiple-choice quiz from the notes. Each question needs prompt, choices, answer, and citation. citation must be copied exactly from the notes. answer must appear in that citation.",
      input: notes,
      max_output_tokens: 1200,
      temperature: 0.2,
    }),
  });
  if (!response.ok) {
    throw new Error("Adaption request failed.");
  }
  const data = await response.json();
  const text = data.output_text || "";
  const payload = extractJson(text);
  payload.engine = "adaption";
  return groundedQuestions(notes, payload);
}

async function callOpenAI(notes, count = 5) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Return only JSON with a questions array. Each item needs prompt, choices, answer, and citation. citation must be copied exactly from the notes.",
        },
        { role: "user", content: notes },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error("OpenAI request failed.");
  }
  const data = await response.json();
  const payload = extractJson(data.choices?.[0]?.message?.content || "");
  payload.engine = "openai";
  return groundedQuestions(notes, payload, count);
}

async function callGemini(notes, count = 5) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
  const request = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Return only JSON with a questions array. Each item needs prompt, choices, answer, and citation. citation must be copied exactly from the notes. answer must appear in that citation.\n\n" +
                notes,
            },
          ],
        },
      ],
      generationConfig: { temperature: 0.2 },
    }),
  };
  let response = await fetch(url, { ...request, signal: AbortSignal.timeout(8000) });
  if (response.status === 503) {
    response = await fetch(url, { ...request, signal: AbortSignal.timeout(8000) });
  }
  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}.`);
  }
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
  const payload = extractJson(text);
  payload.engine = "gemini";
  return groundedQuestions(notes, payload, count);
}

async function buildModelQuiz(notes, count = 5) {
  let quiz = null;
  if (process.env.ADAPTION_API_KEY) {
    quiz = await callAdaption(notes);
  } else if (process.env.GEMINI_API_KEY) {
    quiz = await callGemini(notes, count);
  } else if (process.env.OPENAI_API_KEY) {
    quiz = await callOpenAI(notes, count);
  }
  if (quiz && quiz.questions.length < Math.min(count, 5)) {
    throw new Error("Model quiz was shorter than requested.");
  }
  return quiz;
}

async function describeImage(buffer, mime) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Describe only what is visible in this picture. Write 6 to 10 factual sentences a student could quiz on. Each sentence should name a visible label, part, diagram title, or relationship. Mention damage only when a machine part or object is clearly damaged. Do not say that nothing is damaged. Do not comment on spacing, fonts, borders, image style, or what is absent. Do not mention notes or the writing task. Do not use bullets, headings, or numbered lists. Do not invent measurements or hidden causes. Return plain text only.",
            },
            {
              inline_data: {
                mime_type: mime,
                data: buffer.toString("base64"),
              },
            },
          ],
        },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`Gemini image request failed with status ${response.status}.`);
  }
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || null;
}

module.exports = {
  buildModelQuiz,
  groundedQuestions,
  describeImage,
};
