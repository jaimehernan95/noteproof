const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { buildCitationQuiz, gradeQuiz } = require("../lib/citation-engine");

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

console.log("quiz tests passed");
