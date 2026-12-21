const zlib = require("zlib");

function decodePdfString(value) {
  return value
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function textFromPdfContent(content) {
  const parts = [];
  const token = /\((?:\\.|[^\\)])*\)\s*Tj|\[(.*?)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj/g;
  let match;
  while ((match = token.exec(content))) {
    if (match[0].includes("Tj") && match[0].startsWith("(")) {
      const inner = match[0].slice(1, match[0].lastIndexOf(")"));
      parts.push(decodePdfString(inner));
    } else if (match[1] != null) {
      const pieces = match[1].match(/\((?:\\.|[^\\)])*\)/g) || [];
      parts.push(pieces.map((piece) => decodePdfString(piece.slice(1, -1))).join(""));
    } else if (match[2]) {
      parts.push(Buffer.from(match[2], "hex").toString("utf8"));
    }
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function extractPdfText(buffer) {
  const raw = buffer.toString("latin1");
  const chunks = [];
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  while ((match = streamRe.exec(raw))) {
    const start = Math.max(0, match.index - 180);
    const header = raw.slice(start, match.index);
    let data = Buffer.from(match[1], "latin1");
    if (/\/FlateDecode/.test(header)) {
      try {
        data = zlib.inflateSync(data);
      } catch (error) {
        continue;
      }
    }
    const text = textFromPdfContent(data.toString("latin1"));
    if (text) chunks.push(text);
  }
  const notes = chunks.join("\n").trim();
  if (!notes) {
    throw new Error("This PDF has no selectable text. Take a photo of the page instead.");
  }
  return notes;
}

function extractCsvText(text) {
  const rows = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
        .map((cell) => cell.replace(/^"|"$/g, "").trim())
        .filter(Boolean)
        .join(". ")
    );
  const notes = rows.join("\n").trim();
  if (!notes) throw new Error("That spreadsheet file is empty.");
  return notes;
}

function findEndOfCentralDirectory(buffer) {
  for (let i = buffer.length - 22; i >= 0; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) return i;
  }
  throw new Error("Could not read that Excel file.");
}

function unzipEntries(buffer) {
  const eocd = findEndOfCentralDirectory(buffer);
  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(offset + 10);
    const compressed = buffer.readUInt32LE(offset + 20);
    const nameLen = buffer.readUInt16LE(offset + 28);
    const extraLen = buffer.readUInt16LE(offset + 30);
    const commentLen = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.slice(offset + 46, offset + 46 + nameLen).toString("utf8");
    const localNameLen = buffer.readUInt16LE(localOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const data = buffer.slice(dataStart, dataStart + compressed);
    files[name] = method === 0 ? data : zlib.inflateRawSync(data);
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

function xmlText(xml) {
  return xml
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractXlsxText(buffer) {
  const files = unzipEntries(buffer);
  const shared = files["xl/sharedStrings.xml"] ? xmlText(files["xl/sharedStrings.xml"].toString("utf8")) : "";
  const sheetName = Object.keys(files).find((name) => /^xl\/worksheets\/sheet1\.xml$/i.test(name));
  const sheet = sheetName ? xmlText(files[sheetName].toString("utf8")) : "";
  const notes = [shared, sheet].filter(Boolean).join("\n").trim();
  if (!notes) {
    throw new Error("Could not read text from that Excel file. Save it as CSV or copy the cells.");
  }
  return notes;
}

function extractNotesFromFile({ name = "", mime = "", data }) {
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  const lower = name.toLowerCase();
  if (mime.startsWith("text/") || /\.(txt|md|csv)$/.test(lower)) {
    const text = buffer.toString("utf8");
    return lower.endsWith(".csv") || mime.includes("csv") ? extractCsvText(text) : text;
  }
  if (mime === "application/pdf" || lower.endsWith(".pdf")) {
    return extractPdfText(buffer);
  }
  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    lower.endsWith(".xlsx")
  ) {
    return extractXlsxText(buffer);
  }
  if (lower.endsWith(".xls")) {
    throw new Error("Old .xls files are not supported. Save the sheet as .xlsx or CSV, or copy the cells.");
  }
  throw new Error("Use a TXT, PDF, CSV, Excel, or photo file, or paste the notes.");
}

module.exports = {
  extractPdfText,
  extractCsvText,
  extractXlsxText,
  extractNotesFromFile,
};
