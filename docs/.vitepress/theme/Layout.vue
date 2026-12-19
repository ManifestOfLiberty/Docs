<template>
  <div class="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] selection:bg-white/20 selection:text-white">
    <ShaderBackdrop :mode="isHome ? 'home' : 'doc'" />

    <TopNav
      :is-home="isHome"
      @open-search="searchOpen = true"
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
    />

    <HomeView v-if="isHome" />

    <div v-else-if="page.isNotFound" class="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p class="font-mono text-[0.75rem] uppercase tracking-[0.12em] text-[#8f8f9b]">404</p>
      <h1 class="mt-2 text-[1.75rem] font-medium tracking-tight text-[#f4f4f5]">Page not found</h1>
      <a :href="withBase('/')" class="pill-btn pill-glass mt-6">Back to docs</a>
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
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import ShaderBackdrop from './components/ShaderBackdrop.vue'
import TopNav from './components/TopNav.vue'
import HomeView from './components/HomeView.vue'
import DocView from './components/DocView.vue'
import CommandSearch from './components/CommandSearch.vue'

const { frontmatter, page } = useData()

const searchOpen = ref(false)
const sidebarOpen = ref(false)
const isHome = computed(() => frontmatter.value.layout === 'home')

function onGlobalKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    searchOpen.value = false
    sidebarOpen.value = false
    return
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
    return
  }
  if (e.key !== '/' || searchOpen.value) return
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
    e.preventDefault()
    searchOpen.value = true
  }
}

const copyTimers = new WeakMap<HTMLElement, number>()

async function onDocClick(e: MouseEvent) {
  const btn = (e.target as HTMLElement | null)?.closest('.vp-doc button.copy') as HTMLElement | null
  const code = btn?.parentElement?.querySelector('pre code')?.textContent
  if (!btn || !code) return

  await navigator.clipboard.writeText(code).catch(() => {})
  btn.classList.add('copied')
  const prev = copyTimers.get(btn)
  if (prev) window.clearTimeout(prev)
  copyTimers.set(btn, window.setTimeout(() => btn.classList.remove('copied'), 1600))
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKey)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKey)
  document.removeEventListener('click', onDocClick)
})
</script>
