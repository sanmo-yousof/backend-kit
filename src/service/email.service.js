
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Project root directory
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

const templatePath = path.resolve(
  currentDir,
  "../templates/password-reset.html"
);

// Escape HTML special characters
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

// Read HTML and replace placeholders
export async function getPasswordResetTemplate({ name, code }) {
  let html = await readFile(templatePath, "utf8");

  html = html
    .replaceAll("{{name}}", escapeHtml(name))
    .replaceAll("{{code}}", escapeHtml(code));

  return html;
}