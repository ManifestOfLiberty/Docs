<template>
  <div class="min-h-screen bg-[#080809] text-[#f4f4f5] selection:bg-white/20 selection:text-white">
    <ShaderBackdrop :mode="isHome ? 'home' : 'doc'" />

    <TopNav
      :is-home="isHome"
      :progress="scrollProgress"
      @open-search="searchOpen = true"
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
    />

    <HomeView v-if="isHome" />

    <div v-else-if="page.isNotFound" class="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p class="font-mono text-[12px] uppercase tracking-[0.12em] text-[#686873]">404</p>
      <h1 class="mt-2 text-[28px] font-medium tracking-tight text-[#f4f4f5]">Page not found</h1>
      <a :href="withBase('/')" class="pill-btn pill-secondary mt-6">
        Back to index
      </a>
    </div>

    <DocView
      v-else
      :sidebar-open="sidebarOpen"
      @close-sidebar="sidebarOpen = false"
    />

    <CommandSearch :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import ShaderBackdrop from './components/ShaderBackdrop.vue'
import TopNav from './components/TopNav.vue'
import HomeView from './components/HomeView.vue'
import DocView from './components/DocView.vue'
import CommandSearch from './components/CommandSearch.vue'

const { frontmatter, page } = useData()
const route = useRoute()

const searchOpen = ref(false)
const sidebarOpen = ref(false)
const scrollProgress = ref(0)

const isHome = computed(() => frontmatter.value.layout === 'home')

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = max > 0 ? window.scrollY / max : 0
}

function onGlobalKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  } else if (e.key === '/' && !searchOpen.value) {
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault()
      searchOpen.value = true
    }
  }
}

const copyTimers = new WeakMap<HTMLElement, number>()

async function onDocClick(e: MouseEvent) {
  const btn = (e.target as HTMLElement | null)?.closest('.vp-doc button.copy') as HTMLElement | null
  if (!btn) return
  const code = btn.parentElement?.querySelector('pre code')?.textContent ?? ''
  if (!code) return
  try {
    await navigator.clipboard.writeText(code)
    btn.classList.add('copied')
    const prev = copyTimers.get(btn)
    if (prev) window.clearTimeout(prev)
    copyTimers.set(
      btn,
      window.setTimeout(() => btn.classList.remove('copied'), 1600)
    )
  } catch {
  }
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('keydown', onGlobalKey)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('keydown', onGlobalKey)
  document.removeEventListener('click', onDocClick)
})

watch(
  () => route.path,
  () => {
    scrollProgress.value = 0
  }
)
</script>
