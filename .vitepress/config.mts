import { defineConfig } from 'vitepress'
import { katex } from '@mdit/plugin-katex'
import postcssRtlcss from 'postcss-rtlcss'
import { readFileSync } from 'node:fs'
import { sanitizeHtml } from '../scripts/sanitize-html.mjs'
import course from '../course.json'

const base = `/courses/${course.id}/`

const faNum = (n: number) =>
  String(n).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

const lessonItems = (locale: 'fa' | 'en') => course.lessons.map((l, index) => ({
  text: (locale === 'fa' ? `${faNum(index + 1)}. ${l.title.fa}` : `${index + 1}. ${l.title.en}`),
  link: (locale === 'fa' ? '/' : '/en/') + l.file.replace(/\.md$/, '.html')
}))

const labItems = (locale: 'fa' | 'en') => (course.labs?.length
  ? course.labs.map((l) => ({
      text: locale === 'fa' ? l.title.fa : l.title.en,
      link: (locale === 'fa' ? '/' : '/en/') + l.file,
      // The lab is a standalone HTML file, not a VitePress page. The SPA
      // router skips links that carry target, so the browser loads it directly.
      target: '_self'
    }))
  : [])

const sidebar = (locale: 'fa' | 'en') => [
  {
    text: locale === 'fa' ? 'جلسه‌ها' : 'Lessons',
    items: lessonItems(locale)
  },
  ...(labItems(locale).length
    ? [{ text: locale === 'fa' ? 'آزمایشگاه' : 'Lab', items: labItems(locale) }]
    : [])
]

// Redirect before first paint when the language chosen on the portal or a
// course page (localStorage "lang", same key as portal.js/course.js) differs
// from the locale of the page being opened.
const langRedirect = `(function(){try{var base=${JSON.stringify(base)};var p=location.pathname;var isEn=p.indexOf(base+'en/')===0;var want=new URLSearchParams(location.search).get('lang')||localStorage.getItem('lang');if(want!=='fa'&&want!=='en')return;if((want==='en')===isEn)return;var u=new URL(location.href);u.searchParams.delete('lang');u.pathname=isEn?p.replace(base+'en/',base):p.replace(base,base+'en/');location.replace(u.toString())}catch(e){}})()`

export default defineConfig({
  lang: 'fa-IR',
  dir: 'rtl',
  title: course.title.fa,
  description: course.summary.fa,
  base,
  srcDir: 'docs',
  cleanUrls: false,
  appearance: false,
  // The grid lab is a standalone full HTML document copied as a static asset, so
  // VitePress cannot resolve it in the page graph and would report it as dead.
  ignoreDeadLinks: [
    /^\.\/labs\/search_lab(\.html)?$/,
    /^\.\/en\/labs\/search_lab(\.html)?$/,
    /^\.\/labs\/gradient-descent-lab(\/index\.html)?$/,
    /^\.\/en\/labs\/gradient-descent-lab(\/index\.html)?$/
  ],
  // Apply the stored theme and sidebar state before first paint.
  head: [
    ['script', {}, "try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var r=document.documentElement;r.dataset.theme=t;if(t==='dark')r.classList.add('dark')}catch(e){}"],
    ['script', {}, "try{if(localStorage.getItem('vp-sidebar-collapsed')==='1')document.documentElement.classList.add('sidebar-collapsed')}catch(e){}"],
    ['script', {}, langRedirect],
    // The course root is the static card landing (outside VitePress), so the nav
    // title must do a full navigation instead of routing to the VitePress index.
    ['script', {}, "document.addEventListener('click',function(e){if(e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;var a=e.target instanceof Element&&e.target.closest('.VPNavBarTitle a');if(!a||new URL(a.href,location.href).origin!==location.origin)return;e.preventDefault();location.assign(a.href)},true)"]
  ],
  markdown: {
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    codeCopyButtonTitle: 'کپی',
    config(md) {
      // "all" keeps $...$/$$...$$ and adds the \(...\)/\[...\] form used by
      // imported lesson sources.
      md.use(katex, { throwOnError: true, delimiters: 'all' })
      // @mdit/plugin-katex catches KaTeX ParseError and emits .katex-error, so
      // throwOnError alone never fails the build; turn bad formulas into errors.
      const failOnKatexError = (name) => {
        const rule = md.renderer.rules[name]
        md.renderer.rules[name] = (tokens, idx, options, env, self) => {
          const result = rule(tokens, idx, options, env, self)
          if (result.includes('katex-error')) {
            throw new Error('KaTeX parse error: ' + tokens[idx].content)
          }
          return result
        }
      }
      failOnKatexError('math_inline')
      failOnKatexError('math_block')
      const defaultFence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token.info.trim().split(/\s+/)[0] === 'mermaid') {
          return `<Mermaid source="${encodeURIComponent(token.content)}" />`
        }
        return defaultFence(tokens, idx, options, env, self)
      }
    }
  },
  vite: {
    plugins: [
      {
        // Allowlist-sanitize lesson HTML fragments at build time so the ?raw
        // string HtmlLesson renders is identical on SSR and client, and parse5
        // stays out of the client bundle. Must run before Vite's own ?raw loader.
        name: 'sanitize-lesson-html-raw',
        enforce: 'pre',
        load(id) {
          if (id.endsWith('.html?raw') && id.replace(/\\/g, '/').includes('/docs/lessons/html/')) {
            const source = readFileSync(id.slice(0, -'raw'.length - 1), 'utf8')
            return `export default ${JSON.stringify(sanitizeHtml(source))}`
          }
        }
      },
      {
        // KaTeX CSS is positionally exact (absolute/relative margins); rtlcss mirroring
        // shifts math internals, so keep it byte-identical to upstream via the same
        // ignore directive postcss-rtlcss supports elsewhere. enforce:pre is required:
        // normal-enforce plugins run after Vite's core css plugin.
        name: 'rtlcss-ignore-katex-css',
        enforce: 'pre',
        transform(code, id) {
          if (id.includes('katex.min.css')) {
            return `/*rtl:begin:ignore*/\n${code}\n/*rtl:end:ignore*/\n`
          }
        }
      }
    ],
    css: {
      postcss: {
        plugins: [
          postcssRtlcss({
            ltrPrefix: ':where([dir="ltr"])',
            rtlPrefix: ':where([dir="rtl"])'
          })
        ]
      }
    }
  },
  locales: {
    root: {
      label: 'فارسی',
      lang: 'fa-IR',
      dir: 'rtl',
      title: course.title.fa,
      description: course.summary.fa,
      themeConfig: {
        sidebar: sidebar('fa'),
        outline: { label: 'در این صفحه', level: [2, 3] },
        docFooter: { prev: 'قبلی', next: 'بعدی' },
        darkModeSwitchLabel: 'تم',
        sidebarMenuLabel: 'فهرست',
        returnToTopLabel: 'بازگشت به بالا',
        lastUpdatedText: 'آخرین به‌روزرسانی',
        langMenuLabel: 'تغییر زبان'
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      dir: 'ltr',
      title: course.title.en,
      description: course.summary.en,
      themeConfig: {
        sidebar: sidebar('en'),
        outline: { label: 'On this page', level: [2, 3] },
        docFooter: { prev: 'Previous', next: 'Next' },
        darkModeSwitchLabel: 'Theme',
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Return to top',
        lastUpdatedText: 'Last updated',
        langMenuLabel: 'Change language'
      }
    }
  }
})
