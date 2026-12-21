const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { buildCitationQuiz, gradeQuiz } = require("../lib/citation-engine");
const { extractNotesFromFile, extractPdfText, extractCsvText } = require("../lib/extract");
const { resolvePublicUrl, isAllowedFinalHost } = require("../lib/link-import");

const notes = fs.readFileSync(path.join(__dirname, "..", "data", "sample-notes.txt"), "utf8");
const quiz = buildCitationQuiz(notes, { count: 10 });

assert.ok(quiz.questions.length >= 10, "expected a 10-question quiz from the sample notes");
for (const question of quiz.questions) {
  assert.ok(notes.includes(question.citation), "citation must come from the notes");
  assert.ok(question.choices.includes(question.answer), "choices must include the answer");
}

const firstPrints = quiz.questions.map((question) => question.fingerprint);
const nextQuiz = buildCitationQuiz(notes, { count: 5, avoid: firstPrints });
const overlap = nextQuiz.questions.filter((question) => firstPrints.includes(question.fingerprint));
assert.ok(overlap.length < nextQuiz.questions.length, "a new quiz should prefer unused questions");

const answers = Object.fromEntries(quiz.questions.map((question) => [question.id, question.answer]));
const graded = gradeQuiz(quiz, answers);
assert.strictEqual(graded.score, graded.total);

const csvNotes = extractCsvText("term,meaning\nChlorophyll,green pigment that absorbs light");
assert.ok(csvNotes.includes("Chlorophyll"), "csv notes should keep the cell text");

const pdf = Buffer.from(`%PDF-1.1
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 68 >> stream
BT /F1 12 Tf 20 100 Td (Photosynthesis uses light energy.) Tj ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
trailer << /Root 1 0 R >>
%%EOF`);
assert.ok(extractPdfText(pdf).includes("Photosynthesis uses light energy."));

const improved = buildCitationQuiz(notes, {
  count: 5,
  feedback: "skip true/false and ask more about the Calvin cycle",
});
assert.ok(improved.questions.every((question) => !question.prompt.startsWith("True or false")));
assert.ok(improved.questions.some((question) => /calvin/i.test(`${question.prompt} ${question.citation}`)));

const txt = extractNotesFromFile({
  name: "notes.txt",
  mime: "text/plain",
  data: Buffer.from(notes),
});
assert.ok(txt.includes("Chlorophyll"));

assert.strictEqual(
  resolvePublicUrl("https://docs.google.com/document/d/abc123/edit"),
  "https://docs.google.com/document/d/abc123/export?format=txt"
);
assert.throws(() => resolvePublicUrl("https://example.com/notes"), /Google Drive/);
assert.ok(isAllowedFinalHost("doc-10-2k-docstext.googleusercontent.com"));
assert.ok(isAllowedFinalHost("uc123.dl.dropboxusercontent.com"));
assert.ok(!isAllowedFinalHost("example.com"));

console.log("quiz tests passed");
