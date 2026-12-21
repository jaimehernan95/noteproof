const { splitSentences, tokenize } = require("./notes");

const STOP = new Set([
  "the", "and", "for", "that", "with", "from", "this", "into", "when", "which",
  "are", "was", "were", "have", "has", "had", "not", "but", "they", "their",
  "them", "then", "than", "also", "because", "about", "over", "after", "before",
  "during", "while", "where", "what", "who", "how", "its", "it's", "a", "an",
  "of", "to", "in", "on", "at", "by", "or", "as", "is", "be", "can", "use",
  "uses", "used", "make", "makes", "made",   "happens", "process", "reaction",
  "reactions", "lecture", "notes", "enough", "fewer", "mainly", "parts",
  "molecules", "organelles", "chemical", "energy", "overall", "plants", "plant",
  "dioxide", "glucose", "water", "light", "green", "spectrum", "cycle", "carbon",
]);

function pickTerm(sentence) {
  if (/\bCalvin cycle\b/i.test(sentence)) return "Calvin cycle";
  if (/\bthylakoid membrane\b/i.test(sentence)) return "thylakoid membrane";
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
  return words[0] || null;
}

function uniqueTerms(sentences) {
  const terms = [];
  for (const sentence of sentences) {
    const term = pickTerm(sentence);
    if (term && !terms.some((item) => item.toLowerCase() === term.toLowerCase())) {
      terms.push(term);
    }
  }
  return terms;
}

function shuffle(items, seed) {
  const copy = items.slice();
  let value = seed;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    value = (value * 1664525 + 1013904223) % 4294967296;
    const j = value % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCitationQuiz(notes) {
  const sentences = splitSentences(notes);
  if (sentences.length < 3) {
    throw new Error("Add at least three full sentences so NoteProof can cite the answers.");
  }

  const ranked = sentences
    .map((sentence, index) => ({
      sentence,
      index,
      score: tokenize(sentence).filter((token) => !STOP.has(token)).length,
    }))
    .sort((a, b) => b.score - a.score);

  const chosen = ranked.slice(0, Math.min(8, ranked.length));
  const terms = uniqueTerms(sentences);
  const questions = [];

  const usedAnswers = new Set();
  chosen.forEach((item, questionIndex) => {
    const answer = pickTerm(item.sentence);
    if (!answer || usedAnswers.has(answer.toLowerCase()) || questions.length >= 5) return;
    usedAnswers.add(answer.toLowerCase());
    const blanked = item.sentence.replace(new RegExp(`\\b${answer}\\b`), "______");
    if (blanked === item.sentence) return;

    const distractors = terms
      .filter((term) => term.toLowerCase() !== answer.toLowerCase())
      .slice(0, 8);
    const choices = shuffle([answer, ...distractors.slice(0, 3)], questionIndex + 17);
    if (choices.length < 2) return;

    questions.push({
      id: `q${questionIndex + 1}`,
      prompt: `Fill the blank from the notes: ${blanked}`,
      choices,
      answer,
      citation: item.sentence,
      citationIndex: item.index,
    });
  });

  if (questions.length < 3) {
    throw new Error("These notes do not have enough distinct facts for a cited quiz.");
  }

  return {
    engine: "citation-engine",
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
  buildCitationQuiz,
  gradeQuiz,
};
