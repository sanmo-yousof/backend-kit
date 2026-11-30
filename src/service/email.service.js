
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

const verifyEmailTemplatePath = path.resolve(
  currentDir,
  "../templates/verify-email.html"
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
export async function getPasswordResetTemplate({ name, code, expired }) {
  let html = await readFile(templatePath, "utf8");

  html = html
    .replaceAll("{{name}}", escapeHtml(name))
    .replaceAll("{{code}}", escapeHtml(code))
    .replaceAll("{{expired}}",escapeHtml(expired));

  return html;
}

export async function getVerifyEmailTemplate({name,code,expired}) {
  let html  = await readFile(verifyEmailTemplatePath, "utf8")

  html = html
  .replaceAll("{{name}}",escapeHtml(name))
  .replaceAll("{{code}}",escapeHtml(code))
  .replaceAll("{{expired}}",escapeHtml(expired));

  return html

}