import { formatUrlServer, stripHtml } from "@/utils/helper";

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "pre",
  "code",
  "hr",
  "span",
  "div",
  "a",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
]);

const FORBIDDEN_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "svg",
  "math",
  "meta",
  "link",
  "base",
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "title"]),
  img: new Set(["src", "alt", "title"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan"]),
};

const SAFE_HREF_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);
const SAFE_SRC_PROTOCOLS = new Set(["http:", "https:"]);

function isSafeRelativeUrl(raw: string): boolean {
  return raw.startsWith("/") && !raw.startsWith("//");
}

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("#") || isSafeRelativeUrl(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return SAFE_HREF_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function sanitizeImgSrc(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (isSafeRelativeUrl(trimmed)) {
    return formatUrlServer(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return SAFE_SRC_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function sanitizeNode(node: Node): void {
  const children = Array.from(node.childNodes);

  for (const child of children) {
    if (child.nodeType === Node.COMMENT_NODE) {
      node.removeChild(child);
      continue;
    }

    if (child.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }

    const el = child as Element;
    const tag = el.tagName.toLowerCase();

    if (FORBIDDEN_TAGS.has(tag)) {
      node.removeChild(el);
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      // Recurse first, then unwrap unknown tags while preserving safe text/children
      sanitizeNode(el);
      while (el.firstChild) {
        node.insertBefore(el.firstChild, el);
      }
      node.removeChild(el);
      continue;
    }

    const allowedForTag = ALLOWED_ATTRS[tag];
    for (const attr of Array.from(el.attributes)) {
      const attrName = attr.name.toLowerCase();
      if (!allowedForTag || !allowedForTag.has(attrName)) {
        el.removeAttribute(attr.name);
        continue;
      }

      if (tag === "a" && attrName === "href") {
        const safeHref = sanitizeHref(attr.value);
        if (!safeHref) {
          el.removeAttribute("href");
        } else {
          el.setAttribute("href", safeHref);
        }
      }

      if (tag === "img" && attrName === "src") {
        const safeSrc = sanitizeImgSrc(attr.value);
        if (!safeSrc) {
          node.removeChild(el);
          break;
        }
        el.setAttribute("src", safeSrc);
      }
    }

    if (!el.parentNode) {
      continue;
    }

    if (tag === "a") {
      const href = el.getAttribute("href");
      if (href && /^https?:/i.test(href)) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.removeAttribute("target");
        el.removeAttribute("rel");
      }
    }

    if (tag === "img") {
      el.setAttribute("loading", "lazy");
      el.setAttribute("decoding", "async");
    }

    sanitizeNode(el);
  }
}

/**
 * Sanitize untrusted HTML content using browser DOMParser with a strict tag/attribute allowlist.
 */
export function sanitizeHtml(dirtyHtml?: string | null): string {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return stripHtml(dirtyHtml);
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(dirtyHtml, "text/html");
  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}
