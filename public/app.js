const notesEl = document.getElementById("notes");
const statusEl = document.getElementById("status");
const questionsEl = document.getElementById("questions");
const quizForm = document.getElementById("quiz-form");
const makeQuizBtn = document.getElementById("make-quiz");
const checkBtn = document.getElementById("check");
const loadSampleBtn = document.getElementById("load-sample");
const engineEl = document.getElementById("engine");
const scoreEl = document.getElementById("score");
const proofEl = document.getElementById("proof");
const nextStepEl = document.getElementById("next-step");

let quizId = null;
let sentences = [];

function setStatus(message) {
  statusEl.textContent = message;
}

function renderProof(results = []) {
  proofEl.hidden = false;
  notesEl.classList.add("hidden");
  proofEl.replaceChildren();
  sentences.forEach((sentence, index) => {
    const line = document.createElement("p");
    line.textContent = sentence;
    const match = results.find((item) => item.citationIndex === index);
    if (match) {
      line.classList.add(match.correct ? "hit" : "miss");
      line.setAttribute("aria-label", match.correct ? `Correct proof: ${sentence}` : `Missed proof: ${sentence}`);
    }
    proofEl.append(line);
  });
}

async function loadSample() {
  const response = await fetch("/api/sample");
  const data = await response.json();
  notesEl.value = data.notes;
  notesEl.classList.remove("hidden");
  proofEl.hidden = true;
  nextStepEl.hidden = true;
  scoreEl.hidden = true;
  quizId = null;
  checkBtn.disabled = true;
  questionsEl.replaceChildren();
  const empty = document.createElement("p");
  empty.className = "empty";
  empty.textContent = "Questions appear here after you make a quiz.";
  questionsEl.append(empty);
  setStatus("Sample notes are ready. Make a quiz when you want to start.");
}

function renderQuestions(questions) {
  questionsEl.replaceChildren();
  questions.forEach((question, index) => {
    const card = document.createElement("article");
    card.className = "question";
    card.dataset.questionId = question.id;
    const title = document.createElement("h3");
    title.textContent = `${index + 1}. ${question.prompt}`;
    card.append(title);
    question.choices.forEach((choice) => {
      const label = document.createElement("label");
      label.className = "choice";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = question.id;
      input.value = choice;
      input.required = true;
      const text = document.createElement("span");
      text.textContent = choice;
      label.append(input, text);
      card.append(label);
    });
    questionsEl.append(card);
  });
}

makeQuizBtn.addEventListener("click", async () => {
  makeQuizBtn.disabled = true;
  checkBtn.disabled = true;
  scoreEl.hidden = true;
  nextStepEl.hidden = true;
  setStatus("Building a quiz from the notes...");
  try {
    const response = await fetch("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notesEl.value }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not make a quiz.");
    quizId = data.quizId;
    sentences = data.sentences || [];
    renderQuestions(data.questions);
    renderProof();
    engineEl.textContent = data.engine === "citation-engine"
      ? "Quiz built from the notes"
      : `Quiz built with ${data.engine}`;
    checkBtn.disabled = false;
    setStatus("Answer every question, then check the cited proof.");
  } catch (error) {
    setStatus(error.message);
  } finally {
    makeQuizBtn.disabled = false;
  }
});

quizForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!quizId) return;
  const answers = {};
  new FormData(quizForm).forEach((value, key) => {
    answers[key] = String(value);
  });
  setStatus("Checking answers against the notes...");
  try {
    const response = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quizId, answers }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not grade the quiz.");
    scoreEl.hidden = false;
    scoreEl.textContent = `${data.score} / ${data.total}`;
    data.results.forEach((result) => {
      const card = questionsEl.querySelector(`[data-question-id="${result.id}"]`);
      if (!card) return;
      let line = card.querySelector(".result");
      if (!line) {
        line = document.createElement("p");
        line.className = "result";
        card.append(line);
      }
      line.classList.toggle("ok", result.correct);
      line.classList.toggle("bad", !result.correct);
      line.textContent = result.correct
        ? `Correct. Proof: ${result.citation}`
        : `Missed. Answer: ${result.answer}. Proof: ${result.citation}`;
    });
    renderProof(data.results);
    nextStepEl.hidden = data.score === data.total;
    setStatus(
      data.score === data.total
        ? "All answers match the notes."
        : "Review the highlighted sentences, then try again."
    );
  } catch (error) {
    setStatus(error.message);
  }
});

loadSampleBtn.addEventListener("click", () => {
  loadSample().catch((error) => setStatus(error.message));
});

loadSample().catch(() => {
  setStatus("Paste lecture notes, then make a quiz.");
});
