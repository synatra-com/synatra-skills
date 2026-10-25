type NativeStyle = Record<string, unknown>;

type NativeNode = {
  id?: unknown;
  kind?: unknown;
  name?: unknown;
  parentId?: unknown;
  children?: unknown;
  slots?: unknown;
  tagName?: unknown;
  classNames?: unknown;
  attrs?: unknown;
  props?: unknown;
  classRefs?: unknown;
  styles?: unknown;
};

type NativeStyleClass = {
  id?: unknown;
  name?: unknown;
  styles?: unknown;
  states?: unknown;
};

type NativeStyleToken = {
  id?: unknown;
  name?: unknown;
  type?: unknown;
  value?: unknown;
};

type NativeTree = {
  schemaVersion?: unknown;
  rootId?: unknown;
  nodes?: unknown;
};

type NativeStyleGraph = {
  schemaVersion?: unknown;
  tokens?: unknown;
  classes?: unknown;
  breakpoints?: unknown;
};

type RenderableNativeNode = {
  id: string;
  kind: string;
  tagName?: string;
  classNames: string[];
  attrs: Record<string, string>;
  children: string[];
  props: Record<string, unknown>;
  classRefs: string[];
  styles: {
    base?: NativeStyle;
    tablet?: NativeStyle;
    mobile?: NativeStyle;
  };
};

type RenderableNativeTree = {
  rootId: string;
  nodes: Record<string, RenderableNativeNode>;
};

type RenderableNativeStyleGraph = {
  tokens: Record<string, { value: string }>;
  classes: Record<
    string,
    {
      styles: {
        base?: NativeStyle;
        tablet?: NativeStyle;
        mobile?: NativeStyle;
      };
    }
  >;
  tabletMax: string;
  mobileMax: string;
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

const MAX_NODES = 1200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

function stringRecord(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, rawValue] of Object.entries(value)) {
    if (typeof rawValue === "string") result[key] = rawValue;
  }
  return result;
}

function responsiveStyle(value: unknown): RenderableNativeNode["styles"] {
  if (!isRecord(value)) return {};
  return {
    base: isRecord(value.base) ? value.base : undefined,
    tablet: isRecord(value.tablet) ? value.tablet : undefined,
    mobile: isRecord(value.mobile) ? value.mobile : undefined,
  };
}

function sanitizeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120) || "node";
}

function cssString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function isSafeStyleValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    value.length <= 220 &&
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
      if (!cssProp || rawValue === undefined || rawValue === null) return [];
      const value =
        typeof rawValue === "number" ? String(rawValue) : stringValue(rawValue);
      if (!value || !isSafeStyleValue(value)) return [];
      return [`${cssProp}:${value}`];
    })
    .join(";");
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

function propString(
  props: Record<string, unknown>,
  key: string,
  fallback = "",
): string {
  const value = props[key];
  return typeof value === "string" ? value : fallback;
}

function safeHref(value: unknown): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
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

function safeEmbedSrc(value: unknown): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!/^https?:\/\//i.test(trimmed)) return "";
  return trimmed;
}

const SAFE_SOURCE_TAGS = new Set([
  "a",
  "article",
  "aside",
  "button",
  "div",
  "em",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "iframe",
  "img",
  "input",
  "label",
  "li",
  "main",
  "nav",
  "ol",
  "option",
  "p",
  "path",
  "picture",
  "circle",
  "rect",
  "g",
  "defs",
  "use",
  "line",
  "polyline",
  "polygon",
  "select",
  "section",
  "small",
  "source",
  "span",
  "strong",
  "svg",
  "textarea",
  "ul",
  "video",
]);

const BLOCKED_SOURCE_ATTRS = new Set([
  "class",
  "style",
  "src",
  "srcset",
  "href",
  "alt",
  "poster",
]);

function safeTagName(value: unknown): string | undefined {
  const tag = stringValue(value).trim().toLowerCase();
  return SAFE_SOURCE_TAGS.has(tag) ? tag : undefined;
}

function isSafeSourceAttrName(name: string): boolean {
  const lower = name.toLowerCase();
  if (!/^[a-z_:][a-z0-9_:.-]*$/i.test(name)) return false;
  if (lower.startsWith("on")) return false;
  if (BLOCKED_SOURCE_ATTRS.has(lower)) return false;
  return (
    lower.startsWith("data-") ||
    lower.startsWith("aria-") ||
    lower === "id" ||
    lower === "role" ||
    lower === "title" ||
    lower === "target" ||
    lower === "rel" ||
    lower === "type" ||
    lower === "name" ||
    lower === "value" ||
    lower === "placeholder" ||
    lower === "loading" ||
    lower === "decoding" ||
    lower === "sizes" ||
    lower === "width" ||
    lower === "height" ||
    lower === "viewbox" ||
    lower === "xmlns" ||
    lower === "fill" ||
    lower === "stroke" ||
    lower === "stroke-width" ||
    lower === "stroke-linecap" ||
    lower === "stroke-linejoin" ||
    lower === "stroke-opacity" ||
    lower === "d" ||
    lower === "cx" ||
    lower === "cy" ||
    lower === "r" ||
    lower === "x" ||
    lower === "y" ||
    lower === "points" ||
    lower === "autoplay" ||
    lower === "loop" ||
    lower === "muted" ||
    lower === "playsinline" ||
    lower === "controls"
  );
}

function safeSourceAttrs(attrs: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(stringRecord(attrs))) {
    if (!isSafeSourceAttrName(name)) continue;
    const trimmed = value.length > 12000 ? value.slice(0, 12000) : value;
    if (/javascript:|vbscript:/i.test(trimmed)) continue;
    result[name] = trimmed;
  }
  return result;
}

function parseNativeNode(node: unknown): RenderableNativeNode | null {
  if (!isRecord(node)) return null;
  const id = stringValue(node.id);
  const kind = stringValue(node.kind);
  if (!id || !kind || "locked" in node || "runtime" in node) return null;
  return {
    id,
    kind,
    tagName: safeTagName(node.tagName),
    classNames: stringList(node.classNames).filter(Boolean).slice(0, 120),
    attrs: safeSourceAttrs(node.attrs),
    children: stringList(node.children),
    props: isRecord(node.props) ? node.props : {},
    classRefs: stringList(node.classRefs),
    styles: responsiveStyle(node.styles),
  };
}

export function parseNativeTree(data: Record<string, any>): RenderableNativeTree | null {
  const tree: NativeTree = isRecord(data.nativeTree) ? data.nativeTree : {};
  const rootId = stringValue(tree.rootId);
  const rawNodes = isRecord(tree.nodes) ? tree.nodes : {};
  if (!rootId || !rawNodes[rootId]) return null;
  const nodes: Record<string, RenderableNativeNode> = {};
  for (const [nodeId, rawNode] of Object.entries(rawNodes).slice(0, MAX_NODES)) {
    const parsed = parseNativeNode(rawNode);
    if (!parsed || parsed.id !== nodeId) continue;
    nodes[nodeId] = parsed;
  }
  if (!nodes[rootId]) return null;
  return { rootId, nodes };
}

function parseStyleClass(value: unknown): RenderableNativeStyleGraph["classes"][string] | null {
  const styleClass: NativeStyleClass = isRecord(value) ? value : {};
  if (!stringValue(styleClass.id)) return null;
  return { styles: responsiveStyle(styleClass.styles) };
}

function parseStyleToken(value: unknown): { value: string } | null {
  const token: NativeStyleToken = isRecord(value) ? value : {};
  const id = stringValue(token.id);
  const tokenValue = stringValue(token.value);
  if (!id || !tokenValue || !isSafeStyleValue(tokenValue)) return null;
  return { value: tokenValue };
}

function safeBreakpointLength(value: unknown, fallback: string): string {
  const text = stringValue(value).trim();
  return /^\d+(?:\.\d+)?(?:px|rem|em)$/.test(text) ? text : fallback;
}

export function parseNativeStyleGraph(
  data: Record<string, any>,
): RenderableNativeStyleGraph {
  const graph: NativeStyleGraph = isRecord(data.styleGraph) ? data.styleGraph : {};
  const rawTokens = isRecord(graph.tokens) ? graph.tokens : {};
  const rawClasses = isRecord(graph.classes) ? graph.classes : {};
  const breakpoints = isRecord(graph.breakpoints) ? graph.breakpoints : {};
  const tokens: RenderableNativeStyleGraph["tokens"] = {};
  const classes: RenderableNativeStyleGraph["classes"] = {};

  for (const [tokenId, token] of Object.entries(rawTokens)) {
    const parsed = parseStyleToken(token);
    if (parsed) tokens[tokenId] = parsed;
  }
  for (const [classId, styleClass] of Object.entries(rawClasses)) {
    const parsed = parseStyleClass(styleClass);
    if (parsed) classes[classId] = parsed;
  }

  return {
    tokens,
    classes,
    tabletMax: safeBreakpointLength(breakpoints.tabletMax, "900px"),
    mobileMax: safeBreakpointLength(breakpoints.mobileMax, "640px"),
  };
}

export function nativeNodeClass(node: RenderableNativeNode): string {
  return Array.from(new Set([
    ...node.classNames,
    "sn-native-node",
    `sn-native-node--${node.kind}`,
    `sn-native-node-${sanitizeId(node.id)}`,
    ...node.classRefs.map((classId) => `sn-native-class-${sanitizeId(classId)}`),
  ])).join(" ");
}

function nativeNodeBaseStyle(node: RenderableNativeNode): string {
  const defaults: Record<string, string> = {};
  if (node.kind === "Stack") {
    defaults.display = "flex";
    defaults.flexDirection = "column";
  }
  if (node.kind === "Grid" || node.kind === "CardList") {
    defaults.display = "grid";
  }
  const sourceStyle = propString(node.props, "sourceStyle");
  const safeSourceStyle =
    sourceStyle &&
    sourceStyle.length <= 4000 &&
    !/expression\(|javascript:|vbscript:|[<>]/i.test(sourceStyle)
      ? sourceStyle.replace(/\s+/g, " ").trim().replace(/;+$/g, "")
      : "";
  return [safeSourceStyle, styleToString({ ...defaults, ...(node.styles.base ?? {}) })]
    .filter(Boolean)
    .join(";");
}

function nativeNodeAttrs(node: RenderableNativeNode): string {
  const sourceAttrs = Object.entries(node.attrs)
    .map(([name, value]) => attr(name, value))
    .join("");
  return [
    sourceAttrs,
    attr("class", nativeNodeClass(node)),
    attr("style", nativeNodeBaseStyle(node)),
    attr("data-cms-visual-node", node.id),
    attr("data-cms-visual-kind", node.kind),
    attr("data-synatra-native-component", node.kind),
  ].join("");
}

function visualFieldAttrs(field: string, kind: "text" | "multiline"): string {
  return [
    attr("data-cms-visual-field", field),
    attr("data-cms-visual-field-kind", kind),
  ].join("");
}

function tagForTextNode(node: RenderableNativeNode): string {
  if (
    (node.tagName && /^h[1-6]$/.test(node.tagName)) ||
    (node.tagName && ["p", "span", "small", "strong", "em"].includes(node.tagName))
  ) {
    return node.tagName;
  }
  const tag = propString(node.props, "tag", "p").toLowerCase();
  return /^h[1-6]$/.test(tag) || ["p", "span", "small", "strong"].includes(tag)
    ? tag
    : "p";
}

function containerTag(node: RenderableNativeNode): string {
  if (node.tagName && SAFE_SOURCE_TAGS.has(node.tagName)) return node.tagName;
  if (node.kind === "Page") return "main";
  if (node.kind === "Section") return "section";
  if (node.kind === "Nav") return "nav";
  if (node.kind === "Footer") return "footer";
  if (node.kind === "Form") return "form";
  return "div";
}

function renderNativeNodeHtml(
  nodeId: string,
  tree: RenderableNativeTree,
  depth = 0,
): string {
  if (depth > 80) return "";
  const node = tree.nodes[nodeId];
  if (!node) return "";
  const childHtml = node.children
    .map((childId) => renderNativeNodeHtml(childId, tree, depth + 1))
    .join("");

  if (node.kind === "Text") {
    const tag = tagForTextNode(node);
    return `<${tag}${nativeNodeAttrs(node)}${visualFieldAttrs("text", "multiline")}>${escapeHtml(propString(node.props, "text"))}</${tag}>`;
  }

  if (node.kind === "RichText") {
    const text = propString(node.props, "text");
    return `<div${nativeNodeAttrs(node)}${visualFieldAttrs("text", "multiline")}>${escapeHtml(text)}</div>`;
  }

  if (node.kind === "Button" || node.kind === "Link") {
    const label = propString(node.props, "label", node.kind);
    const tag = node.tagName === "button" ? "button" : "a";
    const href = tag === "a" ? ` href="${escapeAttr(safeHref(node.props.href))}"` : "";
    return `<${tag}${nativeNodeAttrs(node)}${href}><span${visualFieldAttrs("label", "text")}>${escapeHtml(label)}</span>${childHtml}</${tag}>`;
  }

  if (node.kind === "Image") {
    const src = propString(node.props, "assetUrl") || propString(node.props, "src");
    const alt = propString(node.props, "alt");
    if (node.tagName === "img") {
      return src
        ? `<img${nativeNodeAttrs(node)} src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" />`
        : `<div${nativeNodeAttrs(node)}><div class="sn-native-placeholder">No image selected.</div></div>`;
    }
    const content = src
      ? `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy" />`
      : `<div class="sn-native-placeholder">No image selected.</div>`;
    return `<figure${nativeNodeAttrs(node)}>${content}</figure>`;
  }

  if (node.kind === "Video") {
    const src = propString(node.props, "src") || propString(node.props, "assetUrl");
    const poster = propString(node.props, "posterUrl");
    const label = propString(node.props, "label", "Video");
    if (node.tagName === "video") {
      const controls = node.attrs.controls !== undefined ? "" : " controls";
      return src
        ? `<video${nativeNodeAttrs(node)}${controls}${attr("poster", poster)}><source src="${escapeAttr(src)}" /></video>`
        : `<div${nativeNodeAttrs(node)}><div class="sn-native-placeholder">${escapeHtml(label)}</div>${childHtml}</div>`;
    }
    if (node.tagName === "source") {
      return src
        ? `<source${nativeNodeAttrs(node)} src="${escapeAttr(src)}" />`
        : `<source${nativeNodeAttrs(node)} />`;
    }
    const content = src
      ? `<video controls${attr("poster", poster)}><source src="${escapeAttr(src)}" /></video>`
      : `<div class="sn-native-placeholder">${escapeHtml(label)}</div>`;
    return `<figure${nativeNodeAttrs(node)}>${content}</figure>`;
  }

  if (node.kind === "Embed") {
    const label = propString(node.props, "label", "Custom embed");
    const src = safeEmbedSrc(node.props.src);
    if (node.tagName === "iframe" && src) {
      return `<iframe${nativeNodeAttrs(node)} src="${escapeAttr(src)}" title="${escapeAttr(label)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts"></iframe>`;
    }
    if (src) {
      return `<div${nativeNodeAttrs(node)}><iframe src="${escapeAttr(src)}" title="${escapeAttr(label)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts"></iframe></div>`;
    }
    if (node.tagName && node.tagName !== "iframe") {
      return `<${node.tagName}${nativeNodeAttrs(node)}>${childHtml}</${node.tagName}>`;
    }
    return `<div${nativeNodeAttrs(node)}><div class="sn-native-placeholder">${escapeHtml(label)}</div></div>`;
  }

  const tag = containerTag(node);
  return `<${tag}${nativeNodeAttrs(node)}>${childHtml}</${tag}>`;
}

export function nativeTreeHtml(tree: RenderableNativeTree | null): string {
  return tree ? renderNativeNodeHtml(tree.rootId, tree) : "";
}

function scopedSelector(selector: string, blockId?: string): string {
  return blockId ? `[data-cms-block-id="${cssString(blockId)}"] ${selector}` : selector;
}

function responsiveRules(
  baseSelector: string,
  styles: RenderableNativeNode["styles"],
  blockId?: string,
): { base: string; tablet: string; mobile: string } {
  const selector = scopedSelector(baseSelector, blockId);
  return {
    base: styleToString(styles.base) ? `${selector}{${styleToString(styles.base)}}` : "",
    tablet: styleToString(styles.tablet)
      ? `${selector}{${styleToString(styles.tablet)}}`
      : "",
    mobile: styleToString(styles.mobile)
      ? `${selector}{${styleToString(styles.mobile)}}`
      : "",
  };
}

export function nativeTreeMediaCss(
  tree: RenderableNativeTree | null,
  blockId?: string,
  graph: RenderableNativeStyleGraph = parseNativeStyleGraph({}),
): string {
  if (!tree) return "";
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  for (const node of Object.values(tree.nodes)) {
    const nodeSelector = `.sn-native-node-${sanitizeId(node.id)}`;
    const rules = responsiveRules(nodeSelector, node.styles, blockId);
    if (rules.tablet) tabletRules.push(rules.tablet);
    if (rules.mobile) mobileRules.push(rules.mobile);
  }
  return [
    tabletRules.length
      ? `@media (max-width: ${graph.tabletMax}){${tabletRules.join("")}}`
      : "",
    mobileRules.length
      ? `@media (max-width: ${graph.mobileMax}){${mobileRules.join("")}}`
      : "",
  ].join("");
}

export function nativeStyleGraphCss(
  graph: RenderableNativeStyleGraph,
  blockId?: string,
): string {
  const rootSelector = blockId
    ? `[data-cms-block-id="${cssString(blockId)}"]`
    : ":root";
  const tokenRules = Object.entries(graph.tokens)
    .map(([tokenId, token]) => `--sn-token-${sanitizeId(tokenId)}:${token.value}`)
    .join(";");
  const baseRules: string[] = tokenRules ? [`${rootSelector}{${tokenRules}}`] : [];
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];

  for (const [classId, styleClass] of Object.entries(graph.classes)) {
    const selector = `.sn-native-class-${sanitizeId(classId)}`;
    const rules = responsiveRules(selector, styleClass.styles, blockId);
    if (rules.base) baseRules.push(rules.base);
    if (rules.tablet) tabletRules.push(rules.tablet);
    if (rules.mobile) mobileRules.push(rules.mobile);
  }

  return [
    baseRules.join(""),
    tabletRules.length
      ? `@media (max-width: ${graph.tabletMax}){${tabletRules.join("")}}`
      : "",
    mobileRules.length
      ? `@media (max-width: ${graph.mobileMax}){${mobileRules.join("")}}`
      : "",
  ].join("");
}
