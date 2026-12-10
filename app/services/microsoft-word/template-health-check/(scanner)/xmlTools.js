// app/services/microsoft-word/template-health-check/(scanner)/xmlTools.js
// Small helpers for reading WordprocessingML with the browser's DOMParser.
// Lookups go by namespace rather than prefix, so files written by other apps
// (which may use different prefixes) still parse correctly.

// Namespaces used across Word files
export const NS = {
  w: "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  wStrict: "http://purl.oclc.org/ooxml/wordprocessingml/main",
  r: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  mc: "http://schemas.openxmlformats.org/markup-compatibility/2006",
  wp: "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
  a: "http://schemas.openxmlformats.org/drawingml/2006/main",
  pic: "http://schemas.openxmlformats.org/drawingml/2006/picture",
  wps: "http://schemas.microsoft.com/office/word/2010/wordprocessingShape",
  v: "urn:schemas-microsoft-com:vml",
  rel: "http://schemas.openxmlformats.org/package/2006/relationships",
};

// Parses an XML string. Returns null when the text is missing or malformed.
export const parseXml = (text) => {
  if (!text) return null;
  const doc = new DOMParser().parseFromString(text, "application/xml");
  return doc.getElementsByTagName("parsererror").length ? null : doc;
};

// Removes mc:Fallback branches. Word stores some drawings twice (a modern
// version plus a legacy VML fallback), which would double-count text boxes,
// images and the paragraphs inside them.
export const dropFallbacks = (doc) => {
  if (!doc) return;
  for (const node of Array.from(doc.getElementsByTagNameNS(NS.mc, "Fallback"))) node.remove();
};

// Returns helpers bound to the Word namespace a part actually uses
// (transitional, or the rare "strict" flavour)
export const wordTools = (doc) => {
  const rootNs = doc?.documentElement?.namespaceURI;
  const W = rootNs === NS.wStrict ? NS.wStrict : NS.w;

  // All descendants with a Word local name, as a real array
  const all = (node, local) => (node ? Array.from(node.getElementsByTagNameNS(W, local)) : []);

  // Direct child with a Word local name
  const child = (node, local) => {
    if (!node) return null;
    for (let c = node.firstElementChild; c; c = c.nextElementSibling) {
      if (c.localName === local && c.namespaceURI === W) return c;
    }
    return null;
  };

  // Walks a path of direct children, eg path(p, "pPr", "pStyle")
  const path = (node, ...locals) => locals.reduce((n, local) => child(n, local), node);

  // Word attribute such as w:val (falls back to an unprefixed attribute)
  const attr = (el, local) => {
    if (!el) return null;
    return el.getAttributeNS(W, local) ?? el.getAttribute(local) ?? null;
  };

  // Value of a child element's w:val, eg val(rPr, "sz")
  const val = (node, local) => attr(child(node, local), "val");

  // On/off properties such as <w:b/> or <w:b w:val="false"/>
  const isOn = (node, local) => {
    const el = child(node, local);
    if (!el) return false;
    const v = attr(el, "val");
    return v === null || !["0", "false", "off", "none"].includes(v);
  };

  // True when the element is a Word element with this local name
  const is = (el, local) => el?.namespaceURI === W && el.localName === local;

  return { W, all, child, path, attr, val, isOn, is };
};

// Reads a .rels part into a Map of Id → { type, target, external }
export const readRels = (doc) => {
  const rels = new Map();
  if (!doc) return rels;
  for (const el of Array.from(doc.getElementsByTagNameNS(NS.rel, "Relationship"))) {
    rels.set(el.getAttribute("Id"), {
      type: el.getAttribute("Type") || "",
      target: el.getAttribute("Target") || "",
      external: el.getAttribute("TargetMode") === "External",
    });
  }
  return rels;
};

// Resolves a relationship target against the folder of the part that owns it
// eg ("word/document.xml", "styles.xml") → "word/styles.xml"
export const resolvePart = (ownerPart, target) => {
  if (target.startsWith("/")) return target.slice(1);
  const parts = ownerPart.split("/").slice(0, -1);
  for (const segment of target.split("/")) {
    if (segment === "..") parts.pop();
    else if (segment && segment !== ".") parts.push(segment);
  }
  return parts.join("/");
};

// The .rels part that belongs to a part, eg word/_rels/document.xml.rels
export const relsPathFor = (part) => {
  const slash = part.lastIndexOf("/");
  return `${part.slice(0, slash + 1)}_rels/${part.slice(slash + 1)}.rels`;
};

// First element anywhere with this local name, in any namespace
export const anyNs = (node, local) => node?.getElementsByTagNameNS("*", local)?.[0] ?? null;

// Text content of the first element with this local name, in any namespace
export const anyNsText = (node, local) => anyNs(node, local)?.textContent?.trim() || "";
