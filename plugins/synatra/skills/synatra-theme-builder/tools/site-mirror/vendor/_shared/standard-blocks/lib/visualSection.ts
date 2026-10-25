type VisualStyle = Record<string, unknown>;

type VisualNode = {
  id?: unknown;
  kind?: unknown;
  name?: unknown;
  parentId?: unknown;
  children?: unknown;
  styles?: unknown;
  text?: unknown;
  href?: unknown;
  assetUrl?: unknown;
  externalUrl?: unknown;
  alt?: unknown;
};

type VisualTree = {
  rootId?: unknown;
  nodes?: unknown;
};

type RenderableVisualNode = {
  id: string;
  kind: string;
  children: string[];
  styles: {
    base?: VisualStyle;
    tablet?: VisualStyle;
    mobile?: VisualStyle;
  };
  text: string;
  href: string;
  src: string;
  alt: string;
};

const STYLE_PROP_MAP: Record<string, string> = {
  display: "display",
  flexDirection: "flex-direction",
  alignItems: "align-items",
  justifyContent: "justify-content",
  gridTemplateColumns: "grid-template-columns",
  gap: "gap",
  padding: "padding",
  paddingTop: "padding-top",
  paddingRight: "padding-right",
  paddingBottom: "padding-bottom",
  paddingLeft: "padding-left",
  margin: "margin",
  marginTop: "margin-top",
  marginRight: "margin-right",
  marginBottom: "margin-bottom",
  marginLeft: "margin-left",
  width: "width",
  maxWidth: "max-width",
  minHeight: "min-height",
  background: "background",
  color: "color",
  fontFamily: "font-family",
  fontSize: "font-size",
  fontWeight: "font-weight",
  lineHeight: "line-height",
  textAlign: "text-align",
  border: "border",
  borderRadius: "border-radius",
  overflow: "overflow",
};

const MAX_NODES = 250;

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sanitizeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 80) || "node";
}

function cssString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function isSafeStyleValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    value.length <= 160 &&
    !lower.includes("url(") &&
    !lower.includes("expression(") &&
    !lower.includes("javascript:") &&
    !/[;{}<>]/.test(value)
  );
}

function styleToString(style: unknown): string {
  if (!isRecord(style)) return "";
  return Object.entries(style)
    .flatMap(([key, rawValue]) => {
      const cssProp = STYLE_PROP_MAP[key];
      if (!cssProp) return [];
      if (rawValue === undefined || rawValue === null) return [];
      const value =
        typeof rawValue === "number" ? String(rawValue) : stringValue(rawValue);
      if (!value || !isSafeStyleValue(value)) return [];
      return [`${cssProp}:${value}`];
    })
    .join(";");
}

function parseVisualNode(node: unknown): RenderableVisualNode | null {
  if (!isRecord(node)) return null;
  const id = stringValue(node.id);
  const kind = stringValue(node.kind);
  if (!id || !kind) return null;
  const styles = isRecord(node.styles) ? node.styles : {};
  return {
    id,
    kind,
    children: Array.isArray(node.children)
      ? node.children.filter((child): child is string => typeof child === "string")
      : [],
    styles: {
      base: isRecord(styles.base) ? styles.base : undefined,
      tablet: isRecord(styles.tablet) ? styles.tablet : undefined,
      mobile: isRecord(styles.mobile) ? styles.mobile : undefined,
    },
    text: stringValue(node.text),
    href: stringValue(node.href),
    src: stringValue(node.assetUrl) || stringValue(node.externalUrl),
    alt: stringValue(node.alt),
  };
}

export function parseVisualTree(data: Record<string, any>): {
  rootId: string;
  nodes: Record<string, RenderableVisualNode>;
} | null {
  const tree: VisualTree = isRecord(data.visualTree) ? data.visualTree : {};
  const rootId = stringValue(tree.rootId);
  const rawNodes = isRecord(tree.nodes) ? tree.nodes : {};
  if (!rootId || !rawNodes[rootId]) return null;
  const nodes: Record<string, RenderableVisualNode> = {};
  for (const [nodeId, rawNode] of Object.entries(rawNodes).slice(0, MAX_NODES)) {
    const parsed = parseVisualNode(rawNode);
    if (!parsed || parsed.id !== nodeId) continue;
    nodes[nodeId] = parsed;
  }
  if (!nodes[rootId]) return null;
  return { rootId, nodes };
}

export function visualNodeClass(node: RenderableVisualNode): string {
  return [
    "cms-visual-node",
    `cms-visual-node--${node.kind}`,
    `cms-visual-node-${sanitizeId(node.id)}`,
  ].join(" ");
}

export function visualNodeBaseStyle(node: RenderableVisualNode): string {
  const defaults: Record<string, string> = {};
  if (node.kind === "stack") {
    defaults.display = "flex";
    defaults.flexDirection = "column";
  }
  if (node.kind === "grid") {
    defaults.display = "grid";
  }
  return styleToString({ ...defaults, ...(node.styles.base ?? {}) });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function attr(name: string, value: string): string {
  return value ? ` ${name}="${escapeAttr(value)}"` : "";
}

function visualNodeAttrs(node: RenderableVisualNode): string {
  return [
    attr("class", visualNodeClass(node)),
    attr("style", visualNodeBaseStyle(node)),
    attr("data-cms-visual-node", node.id),
    attr("data-cms-visual-kind", node.kind),
  ].join("");
}

function visualFieldAttrs(field: string, kind: "text" | "multiline"): string {
  return [
    attr("data-cms-visual-field", field),
    attr("data-cms-visual-field-kind", kind),
  ].join("");
}

function renderVisualNodeHtml(
  nodeId: string,
  tree: { rootId: string; nodes: Record<string, RenderableVisualNode> },
  depth = 0,
): string {
  if (depth > 40) return "";
  const node = tree.nodes[nodeId];
  if (!node) return "";
  const childHtml = node.children
    .map((childId) => renderVisualNodeHtml(childId, tree, depth + 1))
    .join("");

  if (node.kind === "text") {
    return `<p${visualNodeAttrs(node)}${visualFieldAttrs("text", "multiline")}>${escapeHtml(node.text)}</p>`;
  }
  if (node.kind === "button") {
    const label = node.text || "Button";
    return `<a${visualNodeAttrs(node)} href="${escapeAttr(safeVisualHref(node.href))}"><span${visualFieldAttrs("text", "text")}>${escapeHtml(label)}</span></a>`;
  }
  if (node.kind === "image") {
    const content = node.src
      ? `<img src="${escapeAttr(node.src)}" alt="${escapeAttr(node.alt)}" loading="lazy" />`
      : `<div class="cms-visual-placeholder">No image selected.</div>`;
    return `<figure${visualNodeAttrs(node)}>${content}</figure>`;
  }

  const tag = node.kind === "section" ? "section" : "div";
  return `<${tag}${visualNodeAttrs(node)}>${childHtml}</${tag}>`;
}

export function visualTreeHtml(
  tree: { rootId: string; nodes: Record<string, RenderableVisualNode> } | null,
): string {
  return tree ? renderVisualNodeHtml(tree.rootId, tree) : "";
}

export function visualTreeMediaCss(
  tree: { nodes: Record<string, RenderableVisualNode> } | null,
  blockId?: string,
): string {
  if (!tree) return "";
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  for (const node of Object.values(tree.nodes)) {
    const tablet = styleToString(node.styles.tablet);
    const mobile = styleToString(node.styles.mobile);
    const nodeSelector = `.cms-visual-node-${sanitizeId(node.id)}`;
    const selector = blockId
      ? `[data-cms-block-id="${cssString(blockId)}"] ${nodeSelector}`
      : nodeSelector;
    if (tablet) tabletRules.push(`${selector}{${tablet}}`);
    if (mobile) mobileRules.push(`${selector}{${mobile}}`);
  }
  return [
    tabletRules.length
      ? `@media (max-width: 900px){${tabletRules.join("")}}`
      : "",
    mobileRules.length
      ? `@media (max-width: 640px){${mobileRules.join("")}}`
      : "",
  ].join("");
}

export function safeVisualHref(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "#";
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return "#";
}
