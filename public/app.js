const STORAGE_KEY = "noteproof-session-v1";
const STUDY_KEY = "noteproof-study-v1";
const MAX_RETRIES = 3;
const LIVE_URL = "https://noteproof-93sg.onrender.com/";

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
const retryBtn = document.getElementById("retry-quiz");
const reviewBtn = document.getElementById("review-quiz");
const newQuizBtn = document.getElementById("new-quiz");
const clearBtn = document.getElementById("clear-all");
const toTopBtn = document.getElementById("to-top");
const reviewEl = document.getElementById("review");
const attemptEl = document.getElementById("attempt");
const noteToolsEl = document.getElementById("note-tools");
const pasteBtn = document.getElementById("paste-notes");
const photoBtn = document.getElementById("photo-notes");
const dictateBtn = document.getElementById("dictate-notes");
const fileBtn = document.getElementById("file-notes");
const linkBtn = document.getElementById("link-notes");
const linkRowEl = document.getElementById("link-row");
const linkInput = document.getElementById("notes-link");
const loadLinkBtn = document.getElementById("load-link");
const photoInput = document.getElementById("photo-input");
const fileInput = document.getElementById("file-input");
const dictateLabel = dictateBtn.querySelector(".tool-label");
const humanReviewEl = document.getElementById("human-review");
const questionFlagsEl = document.getElementById("question-flags");
const feedbackEl = document.getElementById("quiz-feedback");
const improveBtn = document.getElementById("improve-quiz");
const studyMemoryEl = document.getElementById("study-memory");
const studyLogEl = document.getElementById("study-log");
const forgetStudyBtn = document.getElementById("forget-study");
let recognition = null;

let session = emptySession();

function emptySession() {
  return {
    notes: "",
    count: 5,
    quizId: null,
    engine: "",
    sentences: [],
    questions: [],
    answers: {},
    results: null,
    asked: [],
    retriesUsed: 0,
    finished: false,
    reviewOpen: false,
    flags: {},
    flagNotes: {},
    feedback: "",
  };
}

function loadStudy() {
  try {
    return JSON.parse(localStorage.getItem(STUDY_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

function saveStudy(entry) {
  const log = [entry, ...loadStudy()].slice(0, 8);
  localStorage.setItem(STUDY_KEY, JSON.stringify(log));
  renderStudyMemory();
}

function renderStudyMemory() {
  const log = loadStudy();
  studyMemoryEl.hidden = log.length === 0;
  studyLogEl.replaceChildren();
  log.forEach((item) => {
    const row = document.createElement("article");
    row.className = "study-item";
    const title = document.createElement("p");
    title.textContent = `${item.score} / ${item.total} · ${item.when}`;
    const detail = document.createElement("p");
    const missed = (item.missed || []).slice(0, 2).join(" ");
    detail.textContent = [
      missed ? `Missed: ${missed}` : "No misses saved.",
      item.feedback ? `Feedback: ${item.feedback}` : "",
    ].filter(Boolean).join(" ");
    row.append(title, detail);
    studyLogEl.append(row);
  });
}

function renderHumanReview() {
  if (!session.questions.length) {
    humanReviewEl.hidden = true;
    return;
  }
  humanReviewEl.hidden = false;
  feedbackEl.value = session.feedback || "";
  questionFlagsEl.replaceChildren();
  session.questions.forEach((question, index) => {
    const row = document.createElement("article");
    row.className = "flag-row";
    const title = document.createElement("p");
    title.textContent = `${index + 1}. ${question.prompt}`;
    const proof = document.createElement("p");
    proof.textContent = `Proof: ${question.citation}`;
    const actions = document.createElement("div");
    actions.className = "flag-actions";
    [["ok", "Looks right"], ["improve", "Needs improvement"]].forEach(([value, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ghost";
      button.textContent = label;
      button.setAttribute("aria-pressed", session.flags[question.id] === value ? "true" : "false");
      button.addEventListener("click", () => {
        session.flags[question.id] = value;
        saveSession();
        renderHumanReview();
      });
      actions.append(button);
    });
    row.append(title, proof, actions);
    if (session.flags[question.id] === "improve") {
      const box = document.createElement("div");
      box.className = "improve-box";
      const note = document.createElement("input");
      note.className = "improve-note";
      note.type = "text";
      note.placeholder = "What should change? Type or use voice, then press Enter.";
      note.value = session.flagNotes[question.id] || "";
      const tools = document.createElement("div");
      tools.className = "improve-actions";
      const voice = document.createElement("button");
      voice.type = "button";
      voice.className = "ghost";
      voice.textContent = "Speak";
      const refine = document.createElement("button");
      refine.type = "button";
      refine.className = "ghost";
      refine.textContent = "Refine questions";
      const submitNote = () => {
        session.flagNotes[question.id] = note.value.trim();
        session.flags[question.id] = "improve";
        saveSession();
        refineQuiz();
      };
      note.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          submitNote();
        }
      });
      voice.addEventListener("click", () => listenInto(note));
      refine.addEventListener("click", submitNote);
      tools.append(voice, refine);
      box.append(note, tools);
      row.append(box);
    }
    questionFlagsEl.append(row);
  });
}

function setStatus(message) {
  statusEl.textContent = message;
}

function selectedCount() {
  const checked = document.querySelector('input[name="count"]:checked');
  return Number(checked?.value || 5);
}

function saveSession() {
  session.notes = notesEl.value;
  session.count = selectedCount();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return { ...emptySession(), ...JSON.parse(raw) };
  } catch (error) {
    return null;
  }
}

function renderProof(results = []) {
  proofEl.hidden = false;
  notesEl.classList.add("hidden");
  noteToolsEl.hidden = true;
  linkRowEl.hidden = true;
  proofEl.replaceChildren();
  session.sentences.forEach((sentence, index) => {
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

function showNotesEditor() {
  notesEl.classList.remove("hidden");
  proofEl.hidden = true;
  noteToolsEl.hidden = false;
}

function applyNotes(text, message) {
  notesEl.value = text;
  session.notes = text;
  showNotesEditor();
  saveSession();
  setStatus(message);
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

async function sendNotesFile(file, endpoint) {
  if (!file) return;
  setStatus(endpoint === "/api/ocr" ? "Reading the photo..." : "Reading the file...");
  const data = await readFileAsBase64(file);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: file.name,
      mime: file.type,
      data,
    }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Could not read those notes.");
  applyNotes(payload.notes, payload.message);
}

function renderQuestions(questions, answers = {}, locked = false) {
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
      input.checked = answers[question.id] === choice;
      input.disabled = locked;
      input.addEventListener("change", () => {
        session.answers[question.id] = choice;
        saveSession();
      });
      const text = document.createElement("span");
      text.textContent = choice;
      label.append(input, text);
      card.append(label);
    });
    questionsEl.append(card);
  });
}

function renderResults(results) {
  results.forEach((result) => {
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
}

function renderReview(results) {
  reviewEl.hidden = false;
  reviewEl.replaceChildren();
  results.forEach((result, index) => {
    const item = document.createElement("article");
    const title = document.createElement("p");
    title.textContent = `${index + 1}. ${result.prompt}`;
    const detail = document.createElement("p");
    detail.textContent = `${result.correct ? "Correct" : "Missed"}. Your answer: ${result.given || "none"}. Correct answer: ${result.answer}. Proof: ${result.citation}`;
    item.append(title, detail);
    reviewEl.append(item);
  });
}

function updateAttemptLabel() {
  if (!session.questions.length) {
    attemptEl.hidden = true;
    return;
  }
  attemptEl.hidden = false;
  const left = Math.max(0, MAX_RETRIES - session.retriesUsed);
  attemptEl.textContent = session.finished
    ? `Retries left for this quiz: ${left}`
    : `Attempt ${session.retriesUsed + 1} of ${MAX_RETRIES + 1}`;
}

function showFinishedActions() {
  const canRetry = session.finished && session.retriesUsed < MAX_RETRIES;
  retryBtn.hidden = !canRetry;
  reviewBtn.hidden = !session.finished;
  newQuizBtn.hidden = !session.finished;
  checkBtn.hidden = session.finished;
  checkBtn.disabled = session.finished;
}

async function loadSample() {
  const response = await fetch("/api/sample");
  const data = await response.json();
  notesEl.value = data.notes;
  session.notes = data.notes;
  showNotesEditor();
  saveSession();
  setStatus("Sample notes are ready. Make a quiz when you want to start.");
}

function restoreSession() {
  const saved = loadSession();
  if (!saved) return false;
  session = saved;
  notesEl.value = session.notes || "";
  const countInput = document.querySelector(`input[name="count"][value="${session.count || 5}"]`);
  if (countInput) countInput.checked = true;
  if (session.questions.length) {
    renderQuestions(session.questions, session.answers, session.finished);
    renderProof(session.results?.results || []);
    engineEl.textContent = session.engine === "citation-engine" ? "Quiz built from the notes" : `Quiz built with ${session.engine || "saved quiz"}`;
    if (session.results) {
      scoreEl.hidden = false;
      scoreEl.textContent = `${session.results.score} / ${session.results.total}`;
      renderResults(session.results.results);
      nextStepEl.hidden = session.results.score === session.results.total;
      if (session.reviewOpen) renderReview(session.results.results);
    }
    updateAttemptLabel();
    showFinishedActions();
    renderHumanReview();
    renderStudyMemory();
    setStatus(session.finished ? "Your last quiz is still here. Review, retry, or start a new one." : "Your quiz was restored after refresh.");
    return true;
  }
  return Boolean(session.notes);
}

async function makeQuiz({ reuse = false } = {}) {
  makeQuizBtn.disabled = true;
  checkBtn.disabled = true;
  scoreEl.hidden = true;
  nextStepEl.hidden = true;
  reviewEl.hidden = true;
  humanReviewEl.hidden = true;
  setStatus(reuse ? "Restarting the same quiz..." : "Building a quiz from the notes...");
  try {
    if (!reuse) {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: notesEl.value,
          count: selectedCount(),
          avoid: session.asked,
          feedback: session.feedback,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not make a quiz.");
      session.quizId = data.quizId;
      session.engine = data.engine;
      session.sentences = data.sentences || [];
      session.questions = data.questions || [];
      session.asked = [...new Set([...(session.asked || []), ...session.questions.map((question) => question.fingerprint).filter(Boolean)])];
      session.retriesUsed = 0;
      if (data.questions.length < selectedCount()) {
        setStatus(`These notes only support ${data.questions.length} cited questions right now.`);
      } else if (data.reusedQuestions) {
        setStatus("You have seen most questions from these notes, so some items may repeat.");
      }
    } else {
      session.retriesUsed += 1;
    }
    session.answers = {};
    session.results = null;
    session.finished = false;
    session.reviewOpen = false;
    session.flags = {};
    renderQuestions(session.questions);
    renderProof();
    renderHumanReview();
    engineEl.textContent = session.engine === "citation-engine" ? "Quiz built from the notes" : `Quiz built with ${session.engine}`;
    checkBtn.hidden = false;
    checkBtn.disabled = false;
    retryBtn.hidden = true;
    reviewBtn.hidden = true;
    newQuizBtn.hidden = true;
    updateAttemptLabel();
    saveSession();
    if (!statusEl.textContent.startsWith("These notes") && !statusEl.textContent.startsWith("You have seen")) {
      setStatus("Review the questions and proof, then answer or improve the quiz.");
    }
  } catch (error) {
    setStatus(error.message);
  } finally {
    makeQuizBtn.disabled = false;
  }
}

makeQuizBtn.addEventListener("click", () => {
  makeQuiz();
});

newQuizBtn.addEventListener("click", () => {
  makeQuiz();
});

async function refineQuiz() {
  session.feedback = feedbackEl.value.trim();
  const flagged = session.questions
    .filter((question) => session.flags[question.id] === "improve")
    .map((question) => question.fingerprint)
    .filter(Boolean);
  session.asked = [...new Set([...(session.asked || []), ...flagged])];
  const combined = [session.feedback, ...Object.values(session.flagNotes || {})].filter(Boolean).join(". ");
  if (combined) {
    saveStudy({
      when: new Date().toLocaleString(),
      score: session.results?.score ?? "-",
      total: session.results?.total ?? session.questions.length,
      missed: [],
      feedback: combined,
    });
  }
  saveSession();
  makeQuizBtn.disabled = true;
  setStatus("Reviewing your feedback and refining the questions...");
  try {
    const response = await fetch("/api/refine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notes: notesEl.value,
        count: selectedCount(),
        questions: session.questions,
        avoid: session.asked,
        feedback: session.feedback,
        flagNotes: session.flagNotes,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not refine the quiz.");
    session.quizId = data.quizId;
    session.engine = data.engine;
    session.sentences = data.sentences || [];
    session.questions = data.questions || [];
    session.asked = [...new Set([...(session.asked || []), ...session.questions.map((question) => question.fingerprint).filter(Boolean)])];
    session.answers = {};
    session.results = null;
    session.finished = false;
    session.flags = {};
    session.flagNotes = {};
    renderQuestions(session.questions);
    renderProof();
    renderHumanReview();
    engineEl.textContent = session.engine === "citation-engine" ? "Quiz built from the notes" : `Quiz refined with ${session.engine}`;
    checkBtn.hidden = false;
    checkBtn.disabled = false;
    retryBtn.hidden = true;
    reviewBtn.hidden = true;
    newQuizBtn.hidden = true;
    updateAttemptLabel();
    saveSession();
    setStatus("The questions were refined. Review them again, then answer.");
  } catch (error) {
    setStatus(error.message);
  } finally {
    makeQuizBtn.disabled = false;
  }
}

function listenInto(input) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus("This browser cannot dictate. Type the improvement instead.");
    return;
  }
  const recognitionOnce = new SpeechRecognition();
  recognitionOnce.lang = "en-US";
  recognitionOnce.onresult = (event) => {
    input.value = event.results[0][0].transcript.trim();
    input.focus();
  };
  recognitionOnce.onerror = () => setStatus("Voice input stopped. Type the improvement instead.");
  recognitionOnce.start();
  setStatus("Listening for what needs to be improved...");
}

improveBtn.addEventListener("click", () => {
  refineQuiz();
});

feedbackEl.addEventListener("input", () => {
  session.feedback = feedbackEl.value;
  saveSession();
});

forgetStudyBtn.addEventListener("click", () => {
  localStorage.removeItem(STUDY_KEY);
  renderStudyMemory();
  setStatus("Study history was cleared from this browser.");
});

retryBtn.addEventListener("click", () => {
  if (session.retriesUsed >= MAX_RETRIES) {
    setStatus("You already retried this quiz 3 times. Make a new quiz to continue.");
    return;
  }
  makeQuiz({ reuse: true });
});

reviewBtn.addEventListener("click", () => {
  if (session.results) {
    session.reviewOpen = true;
    renderReview(session.results.results);
    saveSession();
  }
});

quizForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!session.questions.length) return;
  const answers = {};
  new FormData(quizForm).forEach((value, key) => {
    answers[key] = String(value);
  });
  session.answers = answers;
  setStatus("Checking answers against the notes...");
  try {
    const response = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizId: session.quizId,
        answers,
        questions: session.questions,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not grade the quiz.");
    session.results = data;
    session.finished = true;
    session.reviewOpen = false;
    scoreEl.hidden = false;
    scoreEl.textContent = `${data.score} / ${data.total}`;
    renderQuestions(session.questions, session.answers, true);
    renderResults(data.results);
    renderProof(data.results);
    nextStepEl.hidden = data.score === data.total;
    updateAttemptLabel();
    showFinishedActions();
    saveSession();
    saveStudy({
      when: new Date().toLocaleString(),
      score: data.score,
      total: data.total,
      missed: data.results.filter((item) => !item.correct).map((item) => item.citation),
      feedback: session.feedback || "",
    });
    setStatus(
      data.score === data.total
        ? "All answers match the notes. You can review or make a new quiz."
        : "Review the highlighted sentences, then retry or make a new quiz."
    );
  } catch (error) {
    setStatus(error.message);
  }
});

loadSampleBtn.addEventListener("click", () => {
  loadSample().catch((error) => setStatus(error.message));
});

pasteBtn.addEventListener("click", async () => {
  showNotesEditor();
  notesEl.focus();
  try {
    const text = await navigator.clipboard.readText();
    if (text.trim()) {
      applyNotes(text, "Pasted notes from the clipboard. Make a quiz when you are ready.");
      return;
    }
  } catch (error) {
    // Clipboard access can be blocked; focusing the box still lets the student paste.
  }
  setStatus("Paste your notes into the box. You can copy them from Notes, Docs, or a PDF.");
});

photoBtn.addEventListener("click", () => photoInput.click());
fileBtn.addEventListener("click", () => fileInput.click());
linkBtn.addEventListener("click", () => {
  showNotesEditor();
  linkRowEl.hidden = false;
  linkInput.focus();
});

async function loadLink() {
  setStatus("Opening the cloud link...");
  const response = await fetch("/api/link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: linkInput.value }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Could not open that link.");
  applyNotes(payload.notes, payload.message);
}

loadLinkBtn.addEventListener("click", () => {
  loadLink().catch((error) => setStatus(error.message));
});
linkInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    loadLink().catch((error) => setStatus(error.message));
  }
});

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  photoInput.value = "";
  sendNotesFile(file, "/api/ocr").catch((error) => setStatus(error.message));
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  sendNotesFile(file, "/api/extract").catch((error) => setStatus(error.message));
});

dictateBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus("This browser cannot dictate. Paste the notes or use Chrome.");
    return;
  }
  if (recognition) {
    recognition.stop();
    recognition = null;
    dictateBtn.setAttribute("aria-pressed", "false");
    dictateLabel.textContent = "Dictate";
    setStatus("Stopped dictation. Edit the notes if needed, then make a quiz.");
    return;
  }
  showNotesEditor();
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const pieces = [];
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      if (event.results[i].isFinal) pieces.push(event.results[i][0].transcript.trim());
    }
    if (!pieces.length) return;
    const next = [notesEl.value.trim(), pieces.join(" ")].filter(Boolean).join("\n");
    applyNotes(next, "Listening... speak your notes, then tap Dictate again to stop.");
  };
  recognition.onerror = () => {
    setStatus("Dictation stopped. You can try again or paste the notes.");
  };
  recognition.onend = () => {
    recognition = null;
    dictateBtn.setAttribute("aria-pressed", "false");
    dictateLabel.textContent = "Dictate";
  };
  recognition.start();
  dictateBtn.setAttribute("aria-pressed", "true");
  dictateLabel.textContent = "Stop dictation";
  setStatus("Listening... speak your notes, then tap Dictate again to stop.");
});

clearBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  session = emptySession();
  notesEl.value = "";
  showNotesEditor();
  questionsEl.replaceChildren();
  const empty = document.createElement("p");
  empty.className = "empty";
  empty.textContent = "Questions appear here after you make a quiz.";
  questionsEl.append(empty);
  reviewEl.hidden = true;
  reviewEl.replaceChildren();
  scoreEl.hidden = true;
  nextStepEl.hidden = true;
  retryBtn.hidden = true;
  reviewBtn.hidden = true;
  newQuizBtn.hidden = true;
  checkBtn.hidden = false;
  checkBtn.disabled = true;
  attemptEl.hidden = true;
  humanReviewEl.hidden = true;
  linkRowEl.hidden = true;
  feedbackEl.value = "";
  renderStudyMemory();
  engineEl.textContent = "Ready for a cited quiz";
  setStatus("Cleared. Paste, photograph, dictate, or upload notes, then start again.");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function updateToTop() {
  toTopBtn.hidden = window.scrollY < 240;
}

toTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", updateToTop, { passive: true });
updateToTop();

notesEl.addEventListener("input", saveSession);
document.querySelectorAll('input[name="count"]').forEach((input) => {
  input.addEventListener("change", saveSession);
});

function shareUrl() {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return LIVE_URL;
  return `${window.location.origin}/`;
}

function renderShareCard() {
  const url = shareUrl();
  const shareUrlEl = document.getElementById("share-url");
  const shareQrEl = document.getElementById("share-qr");
  const copyShareBtn = document.getElementById("copy-share");
  const nativeShareBtn = document.getElementById("native-share");
  const text = "Turn lecture notes into a quiz that cites every answer.";
  shareUrlEl.value = url;
  if (typeof qrcode === "function") {
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();
    shareQrEl.src = qr.createDataURL(6, 2);
  }
  document.getElementById("share-x").href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  document.getElementById("share-linkedin").href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  document.getElementById("share-whatsapp").href = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  document.getElementById("share-facebook").href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  copyShareBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Live link copied. You can paste it anywhere.");
    } catch (error) {
      shareUrlEl.select();
      setStatus("Copy the selected link, then paste it anywhere.");
    }
  });
  if (navigator.share) {
    nativeShareBtn.hidden = false;
    nativeShareBtn.addEventListener("click", () => {
      navigator.share({ title: "NoteProof", text, url }).catch(() => {});
    });
  }
}

renderStudyMemory();
renderShareCard();
if (!restoreSession()) {
  loadSample().catch(() => {
    setStatus("Paste lecture notes, then make a quiz.");
  });
}
