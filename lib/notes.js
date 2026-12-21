const MAX_NOTES = 8000;

function normalizeNotes(raw) {
  if (typeof raw !== "string") {
    throw new Error("Notes must be text.");
  }
  const notes = raw.replace(/\r\n/g, "\n").trim();
  if (!notes) {
    throw new Error("Paste lecture notes before making a quiz.");
  }
  if (notes.length > MAX_NOTES) {
    throw new Error("Notes are too long. Keep them under 8,000 characters.");
  }
  return notes;
}

function splitSentences(notes) {
  return notes
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 40 && /[A-Za-z]/.test(sentence));
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

module.exports = {
  MAX_NOTES,
  normalizeNotes,
  splitSentences,
  tokenize,
};
