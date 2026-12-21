const http = require("http");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const { normalizeNotes } = require("./lib/notes");
const { buildCitationQuiz, gradeQuiz, normalizeCount, fingerprint } = require("./lib/citation-engine");
const { buildModelQuiz } = require("./lib/model-engine");
const { extractNotesFromFile } = require("./lib/extract");
const { ocrImage } = require("./lib/ocr");
const { importNotesFromLink } = require("./lib/link-import");
const { refineQuiz, collectFeedback } = require("./lib/refine");
const { describeImage } = require("./lib/model-engine");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, "public");
const SAMPLE = fs.readFileSync(path.join(__dirname, "data", "sample-notes.txt"), "utf8");
const quizzes = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
};

function send(res, status, body, headers = {}) {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": typeof body === "string" ? "text/plain; charset=utf-8" : "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers,
  });
  res.end(payload);
}

function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("Request is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function serveStatic(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.normalize(path.join(PUBLIC, urlPath));
  if (!filePath.startsWith(PUBLIC)) {
    send(res, 403, "Forbidden");
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      send(res, 404, "Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
}

async function makeQuiz(notes, options) {
  try {
    const modelQuiz = await buildModelQuiz(notes, options.count);
    if (modelQuiz && modelQuiz.questions.length >= Math.min(options.count, 5)) {
      return modelQuiz;
    }
  } catch (error) {
    console.error("Model quiz failed; using citation engine.", error.message);
  }
  return buildCitationQuiz(notes, options);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/healthz") {
      send(res, 200, { status: "ok" });
      return;
    }
    if (req.method === "GET" && req.url === "/api/sample") {
      send(res, 200, { notes: SAMPLE });
      return;
    }
    if (req.method === "POST" && req.url === "/api/quiz") {
      const body = JSON.parse(await readBody(req) || "{}");
      const notes = normalizeNotes(body.notes);
      const quiz = await makeQuiz(notes, {
        count: normalizeCount(body.count),
        avoid: Array.isArray(body.avoid) ? body.avoid.slice(0, 80) : [],
        feedback: typeof body.feedback === "string" ? body.feedback.slice(0, 400) : "",
      });
      const quizId = randomUUID();
      quizzes.set(quizId, { notes, quiz });
      send(res, 200, {
        quizId,
        engine: quiz.engine,
        requestedCount: quiz.requestedCount || quiz.questions.length,
        reusedQuestions: Boolean(quiz.reusedQuestions),
        sentences: quiz.sentences,
        questions: quiz.questions.map((question) => ({
          id: question.id,
          prompt: question.prompt,
          choices: question.choices,
          answer: question.answer,
          citation: question.citation,
          citationIndex: question.citationIndex,
          fingerprint: question.fingerprint || fingerprint(question),
        })),
      });
      return;
    }
    if (req.method === "POST" && req.url === "/api/extract") {
      const body = JSON.parse((await readBody(req, 6_000_000)) || "{}");
      const buffer = Buffer.from(String(body.data || ""), "base64");
      if (!buffer.length) throw new Error("Choose a notes file first.");
      const notes = extractNotesFromFile({
        name: String(body.name || ""),
        mime: String(body.mime || ""),
        data: buffer,
      });
      send(res, 200, {
        notes,
        message: "File notes are ready. Check the text, then make a quiz.",
      });
      return;
    }
    if (req.method === "POST" && req.url === "/api/link") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const notes = normalizeNotes(await importNotesFromLink(body.url));
      send(res, 200, {
        notes,
        message: "Cloud notes are ready. Check the text, then make a quiz.",
      });
      return;
    }
    if (req.method === "POST" && req.url === "/api/refine") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const notes = normalizeNotes(body.notes);
      const feedback = collectFeedback(body);
      const quiz = await refineQuiz({
        notes,
        questions: Array.isArray(body.questions) ? body.questions : [],
        avoid: Array.isArray(body.avoid) ? body.avoid.slice(0, 80) : [],
        feedback,
        count: normalizeCount(body.count),
      });
      const quizId = randomUUID();
      quizzes.set(quizId, { notes, quiz });
      send(res, 200, {
        quizId,
        engine: quiz.engine,
        sentences: quiz.sentences,
        questions: quiz.questions.map((question) => ({
          id: question.id,
          prompt: question.prompt,
          choices: question.choices,
          answer: question.answer,
          citation: question.citation,
          citationIndex: question.citationIndex,
          fingerprint: question.fingerprint || fingerprint(question),
        })),
      });
      return;
    }
    if (req.method === "POST" && req.url === "/api/ocr") {
      const body = JSON.parse((await readBody(req, 6_000_000)) || "{}");
      const buffer = Buffer.from(String(body.data || ""), "base64");
      if (!buffer.length) throw new Error("Choose a photo of the notes first.");
      const mime = String(body.mime || "");
      const name = String(body.name || "").toLowerCase();
      const guessed =
        mime ||
        (name.endsWith(".png")
          ? "image/png"
          : name.endsWith(".webp")
            ? "image/webp"
            : name.endsWith(".gif")
              ? "image/gif"
              : "image/jpeg");
      let notes = "";
      let message = "Photo notes are ready. Fix any OCR mistakes, then make a quiz.";
      try {
        notes = (await describeImage(buffer, guessed)) || "";
        if (notes) message = "Picture notes are ready. Check the labels and details, then make a quiz.";
      } catch (error) {
        console.error("Image model failed; using OCR.", error.message);
      }
      if (!notes) notes = ocrImage(buffer, guessed);
      notes = notes
        .split(/\n+/)
        .map((line) => line.replace(/^\s*(?:[-*]|\d+[.)])\s+/, "").trim())
        .filter(Boolean)
        .join("\n")
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => !/no physical|no visual|what is absent|visual defect|missing the space|writing task|these notes|no objects or parts|nothing is damaged|no .{0,40} damaged/i.test(sentence))
        .join(" ");
      send(res, 200, { notes, message });
      return;
    }
    if (req.method === "POST" && req.url === "/api/grade") {
      const body = JSON.parse(await readBody(req) || "{}");
      const stored = quizzes.get(body.quizId);
      const quiz = stored?.quiz || (Array.isArray(body.questions) ? { questions: body.questions } : null);
      if (!quiz) {
        send(res, 400, { error: "Make a quiz before checking answers." });
        return;
      }
      send(res, 200, gradeQuiz(quiz, body.answers || {}));
      return;
    }
    if (req.method === "GET") {
      serveStatic(req, res);
      return;
    }
    send(res, 405, { error: "Method not allowed." });
  } catch (error) {
    send(res, 400, { error: error.message || "Could not complete that request." });
  }
});

server.listen(PORT, () => {
  console.log(`NoteProof running at http://127.0.0.1:${PORT}`);
});
