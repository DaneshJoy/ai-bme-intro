// Allowlist HTML sanitizer for lesson fragments, built on parse5.
// Runs at build time (see .vitepress/config.mts); parse5 never ships to the client.
import { parseFragment, serialize, defaultTreeAdapter } from 'parse5'

const KEEP = new Set([
  'div', 'span', 'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  'blockquote', 'pre', 'code', 'strong', 'em', 'b', 'i', 'u', 's', 'small', 'sub', 'sup',
  'var', 'kbd', 'samp', 'br', 'hr', 'figure', 'figcaption', 'img', 'a', 'aside', 'bdi',
  'time', 'mark'
])

// Dropped together with all their content, never unwrapped.
const DROP_WITH_CONTENT = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'form', 'input',
  'button', 'textarea', 'select', 'option', 'svg', 'math', 'template', 'noscript',
  'base', 'title'
])

const KEEP_ATTRS = new Set([
  'class', 'id', 'dir', 'lang', 'title', 'href', 'src', 'alt', 'width', 'height',
  'loading', 'decoding', 'colspan', 'rowspan', 'scope', 'rel', 'target'
])

// Browsers strip tab/newline/CR/FF/NUL anywhere in a URL and trim C0/space at the
// ends before scheme resolution, so mirror that before testing the scheme.
function normalizedUrl(value) {
  return String(value).replace(/[\t\n\r\f\0]/g, '').trim()
}

function hasScheme(url) {
  return /^[a-z][a-z0-9+.-]*:/i.test(url)
}

function safeHref(value) {
  const url = normalizedUrl(value)
  if (!hasScheme(url)) return true // relative, #fragment, mailto-less paths
  return /^(?:https?|mailto):/i.test(url)
}

function safeSrc(value) {
  const url = normalizedUrl(value)
  if (hasScheme(url)) return false // data:, http(s):, javascript:, anything else
  return !url.startsWith('//') // no protocol-relative URLs
}

function cleanAttrs(node) {
  node.attrs = node.attrs.filter((attr) => {
    if (attr.prefix) return false // foreign namespaces: xlink:*, xml:*, xmlns:*
    const name = attr.name.toLowerCase()
    const keep = KEEP_ATTRS.has(name) || name.startsWith('data-')
    if (!keep) return false
    if (name === 'href' && !safeHref(attr.value)) return false
    if (name === 'src' && !safeSrc(attr.value)) return false
    return true
  })
  // target="_blank" always gets a safe rel, replacing whatever the author wrote.
  const target = node.attrs.find((a) => a.name === 'target')
  if (target && target.value.trim().toLowerCase() === '_blank') {
    const rel = node.attrs.find((a) => a.name === 'rel')
    if (rel) rel.value = 'noopener noreferrer'
    else node.attrs.push({ name: 'rel', namespace: undefined, prefix: undefined, value: 'noopener noreferrer' })
  }
}

// Recursively rebuilds node.childNodes: keeps allowed elements (cleaned), drops
// DROP_WITH_CONTENT subtrees, unwraps everything else (children spliced upward).
function cleanChildren(node) {
  const kept = []
  for (const child of node.childNodes) {
    if (defaultTreeAdapter.isTextNode(child)) {
      kept.push(child)
      continue
    }
    if (child.nodeName === '#comment') continue
    const tag = child.tagName?.toLowerCase()
    if (!tag) continue
    if (DROP_WITH_CONTENT.has(tag)) continue
    if (KEEP.has(tag)) {
      cleanAttrs(child)
      child.childNodes = cleanChildren(child)
      kept.push(child)
    } else {
      kept.push(...cleanChildren(child)) // unwrap
    }
  }
  return kept
}

export function sanitizeHtml(html) {
  const fragment = parseFragment(String(html))
  fragment.childNodes = cleanChildren(fragment)
  return serialize(fragment)
}
