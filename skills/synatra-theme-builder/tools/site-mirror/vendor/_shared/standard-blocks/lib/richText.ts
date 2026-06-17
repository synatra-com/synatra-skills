interface RichTextNode {
  type?: string;
  text?: unknown;
  content?: RichTextNode[];
  attrs?: Record<string, unknown>;
  marks?: { type?: string; attrs?: Record<string, unknown> }[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SAFE_LINK_SCHEMES = new Set(["http", "https", "mailto", "tel"]);

export function sanitizeRichTextHref(rawHref: unknown): string {
  if (typeof rawHref !== "string") return "#";
  const trimmed = rawHref.trim();
  if (trimmed.length === 0) return "#";
  // Relative URLs, same-document fragments, and same-page query strings are
  // safe — no scheme involved.
  if (trimmed.startsWith("/") || trimmed.startsWith("#") || trimmed.startsWith("?")) {
    return trimmed;
  }
  const schemeMatch = trimmed.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!schemeMatch) {
    return trimmed;
  }
  // Reject any scheme outside the safe-for-anchor whitelist so user-authored
  // rich-text can't smuggle `javascript:` / `data:` / `vbscript:` payloads
  // through.
  return SAFE_LINK_SCHEMES.has(schemeMatch[1]!.toLowerCase()) ? trimmed : "#";
}

function applyMarks(text: string, marks: RichTextNode["marks"]): string {
  if (!marks || marks.length === 0) return text;
  let out = text;
  for (const mark of marks) {
    switch (mark.type) {
      case "bold":
      case "strong":
        out = `<strong>${out}</strong>`;
        break;
      case "italic":
      case "em":
        out = `<em>${out}</em>`;
        break;
      case "code":
        out = `<code>${out}</code>`;
        break;
      case "link": {
        const href = sanitizeRichTextHref(mark.attrs?.["href"]);
        out = `<a href="${escapeHtml(href)}">${out}</a>`;
        break;
      }
      default:
        break;
    }
  }
  return out;
}

function renderRichTextNode(node: RichTextNode): string {
  if (!node || typeof node !== "object") return "";
  if (node.type === "text") {
    return applyMarks(escapeHtml(String(node.text ?? "")), node.marks);
  }

  const children = Array.isArray(node.content) ? node.content.map(renderRichTextNode).join("") : "";

  switch (node.type) {
    case "doc":
      return children;
    case "paragraph":
      return `<p>${children}</p>`;
    case "heading": {
      const lvl = Math.min(Math.max(Number(node.attrs?.["level"] ?? 2), 1), 6);
      return `<h${lvl}>${children}</h${lvl}>`;
    }
    case "bulletList":
      return `<ul>${children}</ul>`;
    case "orderedList":
      return `<ol>${children}</ol>`;
    case "listItem":
      return `<li>${children}</li>`;
    case "blockquote":
      return `<blockquote>${children}</blockquote>`;
    case "hardBreak":
      return "<br />";
    default:
      return children;
  }
}

export function renderRichTextSnapshot(snapshot: unknown): string {
  if (!snapshot) return "";
  const parsed =
    typeof snapshot === "string"
      ? (() => {
          try {
            return JSON.parse(snapshot);
          } catch {
            return null;
          }
        })()
      : snapshot;
  return parsed ? renderRichTextNode(parsed as RichTextNode) : "";
}
