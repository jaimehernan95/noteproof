const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { buildCitationQuiz, gradeQuiz } = require("../lib/citation-engine");

const notes = fs.readFileSync(path.join(__dirname, "..", "data", "sample-notes.txt"), "utf8");
const quiz = buildCitationQuiz(notes);

assert.ok(quiz.questions.length >= 3, "expected at least 3 questions");
for (const question of quiz.questions) {
  assert.ok(notes.includes(question.citation), "citation must come from the notes");
  assert.ok(question.choices.includes(question.answer), "choices must include the answer");
}

const answers = Object.fromEntries(quiz.questions.map((question) => [question.id, question.answer]));
const graded = gradeQuiz(quiz, answers);
assert.strictEqual(graded.score, graded.total);

console.log("quiz tests passed");
