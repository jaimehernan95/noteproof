const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { randomUUID } = require("crypto");

const ALLOWED = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function ocrImage(buffer, mime) {
  const ext = ALLOWED[mime];
  if (!ext) {
    throw new Error("Use a PNG, JPEG, or WebP photo of the notes.");
  }
  const filePath = path.join(os.tmpdir(), `noteproof-${randomUUID()}${ext}`);
  fs.writeFileSync(filePath, buffer);
  try {
    const result = spawnSync("tesseract", [filePath, "stdout", "-l", "eng"], {
      encoding: "utf8",
      timeout: 20000,
    });
    if (result.error || result.status !== 0) {
      throw new Error("Could not read that photo. Try a clearer picture or paste the notes.");
    }
    const text = String(result.stdout || "").replace(/\s+\n/g, "\n").trim();
    if (!text) {
      throw new Error("No text was found in that photo. Try a closer, brighter picture.");
    }
    return text;
  } finally {
    fs.unlink(filePath, () => {});
  }
}

module.exports = { ocrImage, ALLOWED };
