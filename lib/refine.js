const { buildCitationQuiz, fingerprint } = require("./citation-engine");
const { groundedQuestions } = require("./model-engine");

function collectFeedback(sessionLike = {}) {
  const notes = Object.values(sessionLike.flagNotes || {}).filter(Boolean);
  return [sessionLike.feedback, ...notes].filter(Boolean).join(". ");
}

async function callGeminiRefine(notes, questions, feedback) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Return only JSON with a questions array. Rewrite the quiz using the student feedback. Each item needs prompt, choices, answer, and citation. citation must be copied exactly from the notes. answer must appear in that citation.\n\nNOTES:\n" +
                notes +
                "\n\nCURRENT QUESTIONS:\n" +
                JSON.stringify(questions) +
                "\n\nFEEDBACK:\n" +
                feedback,
            },
          ],
        },
      ],
      generationConfig: { temperature: 0.2 },
    }),
  });
  if (!response.ok) {
    throw new Error(`Gemini refine failed with status ${response.status}.`);
  }
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  const payload = JSON.parse(text.slice(start, end + 1));
  payload.engine = "gemini";
  return groundedQuestions(notes, payload, questions.length || 5);
}

async function refineQuiz({ notes, questions = [], avoid = [], feedback = "", count = 5 }) {
  try {
    const modelQuiz = await callGeminiRefine(notes, questions, feedback);
    if (modelQuiz && modelQuiz.questions.length >= 3) {
      return {
        ...modelQuiz,
        questions: modelQuiz.questions.map((question, index) => ({
          ...question,
          id: `q${index + 1}`,
          fingerprint: fingerprint(question),
        })),
      };
    }
  } catch (error) {
    console.error("Model refine failed; using citation engine.", error.message);
  }
  return buildCitationQuiz(notes, { count, avoid, feedback });
}

module.exports = {
  collectFeedback,
  refineQuiz,
};
