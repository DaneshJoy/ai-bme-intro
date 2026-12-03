// Assert-based self-check for the lesson-HTML sanitizer and the lesson fragment
// contract. Exits 1 with the first failed assertion; prints a pass line otherwise.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseFragment, defaultTreeAdapter } from 'parse5'
import { sanitizeHtml } from './sanitize-html.mjs'

const malicious = [
  '<p>متن سالم</p>',
  '<script>alert("x")<',
  '/script>',
  '<style>.x{color:red}</style>',
  '<iframe srcdoc="&lt;script&gt;alert(1)&lt;/script&gt;"></iframe>',
  '<form action="javascript:alert(1)"><input onfocus=alert(1)><button onclick=alert(1)>b</button></form>',
  '<img src="data:image/svg+xml;base64,AAAA" onerror="alert(1)">',
  '<a href="javascript:alert(1)" xlink:href="javascript:alert(1)">link</a>',
  '<a href="jav&#x09;ascript:alert(1)">tab</a>',
  '<a href=" jAvaScript:alert(1) ">case</a>',
  '<a href="vbscript:msgbox(1)">v</a>',
  '<svg><circle onload="alert(1)"/></svg>',
  '<math><mi>x</mi></math>',
  '<template><script>1</script></template>',
  '<noscript><img src=x onerror=1></noscript>',
  '<object data="x"></object><embed src="y">',
  '<link rel=stylesheet href="http://evil.example/x.css"><meta charset=utf-8><base href="/">',
  '<img src="https://evil.example/x.png">',
  '<img src="//evil.example/x.png">',
  '<custom-el onclick="1">kept text</custom-el>',
  '<a href="https://example.com" target="_blank">ext</a>',
  '<a href="page.html">rel</a>',
  '<span data-x="1" title="t">attr</span>'
].join('\n')

const out = sanitizeHtml(malicious)
for (const forbidden of ['script', 'iframe', 'srcdoc', 'onerror', 'javascript:', 'xlink', 'data:']) {
  assert.ok(!out.includes(forbidden), `output must not contain ${forbidden}\n---\n${out}`)
}
assert.ok(out.includes('متن سالم'), 'safe text must survive')
assert.ok(out.includes('kept text'), 'unwrapped element text must survive')
assert.ok(out.includes('href="https://example.com"'), 'https href kept')
assert.ok(out.includes('rel="noopener noreferrer"'), '_blank gets safe rel')
assert.ok(out.includes('href="page.html"'), 'relative href kept')
assert.ok(out.includes('data-x="1"'), 'data-* kept')
assert.ok(!out.includes('<custom'), 'unknown element unwrapped')
assert.ok(!out.includes('href="javascript'), 'no javascript href')

// Contract: every lesson fragment sanitizes to exactly one top-level element
// carrying the l-lesson class.
const dir = fileURLToPath(new URL('../docs/lessons/html/', import.meta.url))
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.html')) : []
for (const file of files) {
  const clean = sanitizeHtml(readFileSync(dir + file, 'utf8'))
  const top = parseFragment(clean).childNodes.filter((n) => !defaultTreeAdapter.isTextNode(n) || n.value.trim())
  assert.equal(top.length, 1, `${file}: expected exactly one top-level node, got ${top.length}`)
  const el = top[0]
  assert.equal(defaultTreeAdapter.getTagName(el), 'div', `${file}: top-level element must be div`)
  const cls = el.attrs.find((a) => a.name === 'class')?.value || ''
  assert.ok(cls.split(/\s+/).includes('l-lesson'), `${file}: top-level element must carry l-lesson class`)
}

console.log('PASS: sanitizer fixtures clean and all lesson fragments match the l-lesson contract.')
