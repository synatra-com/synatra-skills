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
const SAFE_MEDIA_SCHEMES = new Set(["http", "https"]);
const SAFE_TEXT_ALIGN = new Set(["left", "center", "right", "justify"]);
const BLOCK_COLOR_STYLES: Record<string, string> = {
  gray: "background-color:#f4f4f5",
  brown: "background-color:#f5f0eb",
  orange: "background-color:#fff7ed",
  yellow: "background-color:#fefce8",
  green: "background-color:#f0fdf4",
  blue: "background-color:#eff6ff",
  purple: "background-color:#faf5ff",
  pink: "background-color:#fdf2f8",
  red: "background-color:#fef2f2",
};

export function sanitizeRichTextHref(rawHref: unknown): string {
  return sanitizeUrl(rawHref, SAFE_LINK_SCHEMES);
}

function sanitizeMediaSrc(rawSrc: unknown): string | null {
  if (typeof rawSrc !== "string") return null;
  const trimmed = rawSrc.trim();
  if (trimmed.startsWith("#") || trimmed.startsWith("?")) return null;
  const sanitized = sanitizeUrl(trimmed, SAFE_MEDIA_SCHEMES);
  return sanitized === "#" ? null : sanitized;
}

function sanitizeUrl(rawUrl: unknown, safeSchemes: Set<string>): string {
  if (typeof rawUrl !== "string") return "#";
  const trimmed = rawUrl.trim();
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
  return safeSchemes.has(schemeMatch[1]!.toLowerCase()) ? trimmed : "#";
}

function attr(name: string, value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const text = String(value).trim();
  return text.length > 0 ? ` ${name}="${escapeHtml(text)}"` : "";
}

function styleAttr(styles: Array<string | null | undefined>): string {
  const value = styles.filter(Boolean).join(";");
  return value ? attr("style", value) : "";
}

function classAttr(...classes: Array<string | false | null | undefined>): string {
  const value = classes.filter(Boolean).join(" ");
  return value ? attr("class", value) : "";
}

function sanitizeImageWidth(rawWidth: unknown): string | null {
  if (typeof rawWidth !== "string" && typeof rawWidth !== "number") return null;
  const value = String(rawWidth).trim();
  return /^(?:\d{1,4}(?:\.\d{1,2})?(?:px|%)|100%)$/.test(value) ? value : null;
}

function sanitizeCssColor(rawColor: unknown): string | null {
  if (typeof rawColor !== "string") return null;
  const value = rawColor.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(value) ? value : null;
}

function sanitizeAlign(rawAlign: unknown): string | null {
  if (typeof rawAlign !== "string") return null;
  const value = rawAlign.trim().toLowerCase();
  return SAFE_TEXT_ALIGN.has(value) ? value : null;
}

function blockAttrs(node: RichTextNode): string {
  const align = sanitizeAlign(node.attrs?.["textAlign"]);
  const rawBlockColor = node.attrs?.["blockColor"];
  const blockColor =
    typeof rawBlockColor === "string"
      ? BLOCK_COLOR_STYLES[rawBlockColor]
      : null;
  return styleAttr([
    align ? `text-align:${align}` : null,
    blockColor,
  ]);
}

function cellAttrs(node: RichTextNode): string {
  const rawCellColor = node.attrs?.["cellBackgroundColor"];
  const cellColor =
    typeof rawCellColor === "string"
      ? BLOCK_COLOR_STYLES[rawCellColor]
      : null;
  return styleAttr([cellColor]);
}

function labelText(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function renderChildren(node: RichTextNode): string {
  return Array.isArray(node.content) ? node.content.map(renderRichTextNode).join("") : "";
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
      case "strike":
        out = `<s>${out}</s>`;
        break;
      case "underline":
        out = `<u>${out}</u>`;
        break;
      case "subscript":
        out = `<sub>${out}</sub>`;
        break;
      case "superscript":
        out = `<sup>${out}</sup>`;
        break;
      case "textStyle": {
        const color = sanitizeCssColor(mark.attrs?.["color"]);
        if (color) out = `<span style="color:${escapeHtml(color)}">${out}</span>`;
        break;
      }
      case "highlight": {
        const color = sanitizeCssColor(mark.attrs?.["color"]);
        out = color
          ? `<mark style="background-color:${escapeHtml(color)}">${out}</mark>`
          : `<mark>${out}</mark>`;
        break;
      }
      case "link": {
        const href = sanitizeRichTextHref(mark.attrs?.["href"]);
        out = `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${out}</a>`;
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

  const children = renderChildren(node);

  switch (node.type) {
    case "doc":
      return children;
    case "paragraph":
      return `<p${blockAttrs(node)}>${children}</p>`;
    case "heading": {
      const lvl = Math.min(Math.max(Number(node.attrs?.["level"] ?? 2), 1), 6);
      return `<h${lvl}${blockAttrs(node)}>${children}</h${lvl}>`;
    }
    case "bulletList":
      return `<ul${blockAttrs(node)}>${children}</ul>`;
    case "orderedList":
      return `<ol${blockAttrs(node)}>${children}</ol>`;
    case "listItem":
      return `<li>${children}</li>`;
    case "taskList":
      return `<ul class="rich-text-task-list"${blockAttrs(node)}>${children}</ul>`;
    case "taskItem": {
      const checked = node.attrs?.["checked"] === true;
      return `<li class="rich-text-task-item"><input type="checkbox" disabled${checked ? " checked" : ""} />${children}</li>`;
    }
    case "blockquote":
      return `<blockquote${blockAttrs(node)}>${children}</blockquote>`;
    case "codeBlock":
      return `<pre${blockAttrs(node)}><code>${escapeHtml(node.content?.map((child) => String(child.text ?? "")).join("") ?? "")}</code></pre>`;
    case "horizontalRule":
      return "<hr />";
    case "table":
      return `<table>${children}</table>`;
    case "tableRow":
      return `<tr>${children}</tr>`;
    case "tableHeader":
      return `<th${cellAttrs(node)}>${children}</th>`;
    case "tableCell":
      return `<td${cellAttrs(node)}>${children}</td>`;
    case "callout":
      return `<aside class="rich-text-callout"${blockAttrs(node)}>${children}</aside>`;
    case "details": {
      const summary = node.content?.find((child) => child.type === "detailsSummary");
      const body = node.content?.filter((child) => child.type !== "detailsSummary") ?? [];
      const summaryHtml = summary ? renderChildren(summary) : "Details";
      return `<details class="rich-text-toggle"${blockAttrs(node)}><summary>${summaryHtml}</summary>${body.map(renderRichTextNode).join("")}</details>`;
    }
    case "detailsSummary":
      return children;
    case "detailsContent":
      return children;
    case "image": {
      const assetId =
        typeof node.attrs?.["assetId"] === "string" && node.attrs.assetId.length > 0
          ? node.attrs.assetId
          : null;
      const src = sanitizeMediaSrc(
        node.attrs?.["src"] ?? node.attrs?.["assetUrl"] ?? (assetId ? `/assets/${assetId}` : null),
      );
      if (!src) return "";
      const align = typeof node.attrs?.["align"] === "string" ? node.attrs.align : null;
      const alignClass =
        align === "center" || align === "right" || align === "full"
          ? `rich-text-image--${align}`
          : null;
      const width = sanitizeImageWidth(node.attrs?.["width"]);
      return `<figure${classAttr("rich-text-image", alignClass)}${styleAttr([width ? `max-width:${String(width)}` : null])}><img src="${escapeHtml(src)}"${attr("alt", node.attrs?.["alt"])}${attr("title", node.attrs?.["title"])} /></figure>`;
    }
    case "youtubeEmbed": {
      const videoId = typeof node.attrs?.["videoId"] === "string" ? node.attrs.videoId : "";
      if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return "";
      return `<iframe class="rich-text-youtube" src="https://www.youtube-nocookie.com/embed/${escapeHtml(videoId)}" title="YouTube video" loading="lazy" allowfullscreen></iframe>`;
    }
    case "hardBreak":
      return "<br />";
    case "columns": {
      const count = Math.min(Math.max(Number(node.attrs?.["columnCount"] ?? node.content?.length ?? 2), 2), 5);
      return `<div class="rich-text-columns rich-text-columns--${count}">${children}</div>`;
    }
    case "column":
      return `<div class="rich-text-column">${children}</div>`;
    case "linkPreview": {
      const href = sanitizeRichTextHref(node.attrs?.["url"]);
      if (href === "#") return "";
      const title = labelText(node.attrs?.["title"], href);
      const description = labelText(node.attrs?.["description"], "");
      const image = sanitizeMediaSrc(node.attrs?.["image"]);
      const favicon = sanitizeMediaSrc(node.attrs?.["favicon"]);
      return `<a class="rich-text-link-preview" href="${escapeHtml(href)}" rel="noopener noreferrer">${favicon ? `<img class="rich-text-link-preview__favicon" src="${escapeHtml(favicon)}" alt="" />` : ""}<span class="rich-text-link-preview__content"><strong>${escapeHtml(title)}</strong>${description ? `<span>${escapeHtml(description)}</span>` : ""}</span>${image ? `<img class="rich-text-link-preview__image" src="${escapeHtml(image)}"${attr("alt", title)} />` : ""}</a>`;
    }
    case "savedAssetCard": {
      const assetId =
        typeof node.attrs?.["assetId"] === "string" && node.attrs.assetId.length > 0
          ? node.attrs.assetId
          : null;
      const href = sanitizeMediaSrc(node.attrs?.["assetUrl"] ?? (assetId ? `/assets/${assetId}` : null));
      const title = labelText(node.attrs?.["title"], "Attached file");
      const mimeType = labelText(node.attrs?.["mimeType"], "File");
      const content = `<span class="rich-text-asset-card__title">${escapeHtml(title)}</span><span class="rich-text-asset-card__meta">${escapeHtml(mimeType)}</span>`;
      return href
        ? `<a class="rich-text-asset-card" href="${escapeHtml(href)}" rel="noopener noreferrer">${content}</a>`
        : `<div class="rich-text-asset-card">${content}</div>`;
    }
    case "mention":
      return escapeHtml(`@${labelText(node.attrs?.["label"], "Unknown")}`);
    case "wikilink":
      return escapeHtml(labelText(node.attrs?.["label"], "Untitled"));
    case "databaseView":
      return "";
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
