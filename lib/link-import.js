const { extractPdfText } = require("./extract");

const ALLOWED_HOSTS = new Set([
  "docs.google.com",
  "drive.google.com",
  "drive.usercontent.google.com",
  "www.dropbox.com",
  "dl.dropboxusercontent.com",
]);

function googleId(url) {
  const match = url.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.searchParams.get("id");
  return Array.isArray(match) ? match[1] : match;
}

function isAllowedFinalHost(hostname) {
  return (
    ALLOWED_HOSTS.has(hostname) ||
    hostname.endsWith(".google.com") ||
    hostname.endsWith(".googleusercontent.com") ||
    hostname.endsWith(".dropbox.com") ||
    hostname.endsWith(".dropboxusercontent.com")
  );
}

function resolvePublicUrl(raw) {
  let url;
  try {
    url = new URL(String(raw || "").trim());
  } catch (error) {
    throw new Error("Paste a full https link from Google Drive, Docs, or Dropbox.");
  }
  if (url.protocol !== "https:") {
    throw new Error("Use an https link.");
  }
  if (!ALLOWED_HOSTS.has(url.hostname)) {
    throw new Error("Use a public Google Drive, Google Docs, or Dropbox link.");
  }
  if (url.hostname === "docs.google.com" && url.pathname.includes("/document/")) {
    const id = googleId(url);
    if (!id) throw new Error("That Google Docs link is missing a file id.");
    return `https://docs.google.com/document/d/${id}/export?format=txt`;
  }
  if (url.hostname === "drive.google.com") {
    const id = googleId(url);
    if (!id) throw new Error("That Google Drive link is missing a file id.");
    return `https://drive.google.com/uc?export=download&id=${id}`;
  }
  if (url.hostname === "www.dropbox.com") {
    url.searchParams.set("dl", "1");
    return url.toString();
  }
  return url.toString();
}

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function importNotesFromLink(raw) {
  const target = resolvePublicUrl(raw);
  const response = await fetch(target, {
    redirect: "follow",
    signal: AbortSignal.timeout(12000),
    headers: { "User-Agent": "NoteProof/0.1" },
  });
  if (!response.ok) {
    throw new Error("Could not open that link. Share it as anyone with the link, or download the file and upload it.");
  }
  const finalHost = new URL(response.url).hostname;
  if (!isAllowedFinalHost(finalHost)) {
    throw new Error("That link redirected to a site NoteProof cannot open.");
  }
  const mime = String(response.headers.get("content-type") || "").split(";")[0];
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > 1_500_000) {
    throw new Error("That file is too large. Keep cloud notes under 1.5 MB.");
  }
  if (mime.includes("pdf") || buffer.slice(0, 4).toString() === "%PDF") {
    return extractPdfText(buffer);
  }
  const text = buffer.toString("utf8");
  if (mime.includes("html") || /<html/i.test(text)) {
    const cleaned = htmlToText(text);
    if (/sign in|request access|need permission/i.test(cleaned)) {
      throw new Error("That cloud file is private. Share it as anyone with the link, or download it and upload the file.");
    }
    return cleaned;
  }
  return text.trim();
}

module.exports = {
  ALLOWED_HOSTS,
  isAllowedFinalHost,
  resolvePublicUrl,
  importNotesFromLink,
};
