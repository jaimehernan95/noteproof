const { splitSentences, tokenize } = require("./notes");

const STOP = new Set([
  "the", "and", "for", "that", "with", "from", "this", "into", "when", "which",
  "are", "was", "were", "have", "has", "had", "not", "but", "they", "their",
  "them", "then", "than", "also", "because", "about", "over", "after", "before",
  "during", "while", "where", "what", "who", "how", "its", "it's", "a", "an",
  "of", "to", "in", "on", "at", "by", "or", "as", "is", "be", "can", "use",
  "uses", "used", "make", "makes", "made", "happens", "process", "reaction",
  "reactions", "lecture", "notes", "enough", "fewer", "mainly", "parts",
  "molecules", "organelles", "chemical", "energy", "overall", "plants", "plant",
  "dioxide", "glucose", "water", "light", "green", "spectrum", "cycle", "carbon",
  "later", "usable", "other", "colors", "surface", "layer", "rest",
]);

const ALLOWED_COUNTS = new Set([5, 10, 20]);

function normalizeCount(value) {
  const count = Number(value);
  return ALLOWED_COUNTS.has(count) ? count : 5;
}

function fingerprint(question) {
  return `${question.citation}::${question.answer}::${question.prompt}`.toLowerCase();
}

function pickTerms(sentence) {
  const terms = [];
  if (/\bCalvin cycle\b/i.test(sentence)) terms.push("Calvin cycle");
  if (/\bthylakoid membrane\b/i.test(sentence)) terms.push("thylakoid membrane");
  const words = sentence
    .replace(/[^A-Za-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 5 && !STOP.has(word.toLowerCase()));
  words.sort((a, b) => {
    const aCap = /^[A-Z]/.test(a) ? 1 : 0;
    const bCap = /^[A-Z]/.test(b) ? 1 : 0;
    if (aCap !== bCap) return bCap - aCap;
    return b.length - a.length;
  });
  for (const word of words) {
    if (!terms.some((term) => term.toLowerCase() === word.toLowerCase())) {
      terms.push(word);
    }
  }
  return terms;
}

function uniqueTerms(sentences) {
  const terms = [];
  for (const sentence of sentences) {
    for (const term of pickTerms(sentence)) {
      if (!terms.some((item) => item.toLowerCase() === term.toLowerCase())) {
        terms.push(term);
      }
    }
  }
  return terms;
}

function shuffle(items, seed) {
  const copy = items.slice();
  let value = seed || 17;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    value = (value * 1664525 + 1013904223) % 4294967296;
    const j = value % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeBlankQuestion(sentence, index, answer, terms, seed) {
  const blanked = sentence.replace(new RegExp(`\\b${answer}\\b`), "______");
  if (blanked === sentence) return null;
  const distractors = terms.filter((term) => term.toLowerCase() !== answer.toLowerCase());
  const choices = shuffle([answer, ...shuffle(distractors, seed).slice(0, 3)], seed + 3);
  if (choices.length < 2) return null;
  return {
    prompt: `Fill the blank from the notes: ${blanked}`,
    choices,
    answer,
    citation: sentence,
    citationIndex: index,
  };
}

function buildCandidates(notes) {
  const sentences = splitSentences(notes);
  if (sentences.length < 3) {
    throw new Error("Add at least three full sentences so NoteProof can cite the answers.");
  }
  const terms = uniqueTerms(sentences);
  const candidates = [];
  sentences.forEach((sentence, index) => {
    const sentenceTerms = pickTerms(sentence).slice(0, 2);
    sentenceTerms.forEach((answer, termIndex) => {
      const question = makeBlankQuestion(sentence, index, answer, terms, index * 11 + termIndex + 5);
      if (question) candidates.push(question);
    });
    candidates.push({
      prompt: `True or false, according to the notes: ${sentence}`,
      choices: ["True", "False"],
      answer: "True",
      citation: sentence,
      citationIndex: index,
    });
  });
  return { sentences, candidates };
}

function applyFeedback(pool, feedback) {
  const text = String(feedback || "").toLowerCase();
  if (!text) return shuffle(pool, Date.now() % 100000);
  let next = pool;
  if (/(true\s*\/\s*false|true or false|skip true)/.test(text)) {
    const blanks = pool.filter((question) => !question.prompt.startsWith("True or false"));
    if (blanks.length >= 3) next = blanks;
  }
  const words = text.split(/[^a-z0-9]+/).filter((word) => word.length >= 5);
  const preferred = [];
  const rest = [];
  next.forEach((question) => {
    const haystack = `${question.prompt} ${question.citation}`.toLowerCase();
    if (words.some((word) => haystack.includes(word))) preferred.push(question);
    else rest.push(question);
  });
  return [...shuffle(preferred, Date.now() % 100000), ...shuffle(rest, Date.now() % 99991)];
}

function buildCitationQuiz(notes, options = {}) {
  const count = normalizeCount(options.count);
  const avoid = new Set((options.avoid || []).map((item) => String(item).toLowerCase()));
  const { sentences, candidates } = buildCandidates(notes);
  const unused = candidates.filter((question) => !avoid.has(fingerprint(question)));
  const pool = unused.length >= Math.min(3, count) ? unused : candidates;
  const selected = applyFeedback(pool, options.feedback).slice(0, Math.min(count, pool.length));

  if (selected.length < 3) {
    throw new Error("These notes do not have enough distinct facts for a cited quiz.");
  }

  const questions = selected.map((question, index) => ({
    id: `q${index + 1}`,
    ...question,
    fingerprint: fingerprint(question),
  }));

  return {
    engine: "citation-engine",
    requestedCount: count,
    reusedQuestions: unused.length < Math.min(3, count),
    questions,
    sentences,
  };
}

function gradeQuiz(quiz, answers) {
  const results = quiz.questions.map((question) => {
    const given = typeof answers?.[question.id] === "string" ? answers[question.id].trim() : "";
    const correct = given.toLowerCase() === question.answer.toLowerCase();
    return {
      id: question.id,
      prompt: question.prompt,
      given,
      answer: question.answer,
      correct,
      citation: question.citation,
      citationIndex: question.citationIndex,
    };
  });
  const score = results.filter((item) => item.correct).length;
  return { score, total: results.length, results };
}

module.exports = {
  ALLOWED_COUNTS,
  normalizeCount,
  fingerprint,
  buildCitationQuiz,
  gradeQuiz,
};
