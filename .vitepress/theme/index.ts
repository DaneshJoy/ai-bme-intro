import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import 'katex/dist/katex.min.css'
import './styles/custom.css'
import Mermaid from './components/Mermaid.vue'
import ChartJs from './components/ChartJs.vue'
import Video from './components/Video.vue'
import Quiz from './components/Quiz.vue'
import Ltr from './components/Ltr.vue'
import HtmlLesson from './components/HtmlLesson.vue'
import SidebarToggle from './components/SidebarToggle.vue'
import LangToggle from './components/LangToggle.vue'
import ThemeToggle from './components/ThemeToggle.vue'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'sidebar-nav-before': () => h(SidebarToggle, { mode: 'inside' }),
    'layout-bottom': () => h(SidebarToggle, { mode: 'edge' }),
    'nav-bar-content-after': () => h('div', { class: 'nav-toggles' }, [
      h(LangToggle),
      h(ThemeToggle)
    ])
  }),
  enhanceApp({ app }) {
    app.component('Mermaid', Mermaid)
    app.component('ChartJs', ChartJs)
    app.component('Video', Video)
    app.component('Quiz', Quiz)
    app.component('Ltr', Ltr)
    app.component('HtmlLesson', HtmlLesson)
  }
} satisfies Theme
