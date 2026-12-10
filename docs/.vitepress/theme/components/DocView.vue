<template>
  <div class="relative z-10 pt-[58px] min-h-screen flex flex-col">
    <div class="mx-auto flex w-full max-w-[1400px] flex-1 px-5 sm:px-8">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        @click="emit('close-sidebar')"
      />

      <aside
        :class="[
          'fixed inset-y-0 left-0 z-50 w-[264px] border-r border-white/[0.06] bg-[#080809]/96 px-5 pb-10 pt-[76px] overflow-y-auto backdrop-blur-2xl transition-transform duration-200 lg:sticky lg:top-[58px] lg:z-10 lg:block lg:h-[calc(100vh-58px)] lg:w-[248px] lg:shrink-0 lg:translate-x-0 lg:bg-transparent lg:px-0 lg:pr-6 lg:pt-9 lg:backdrop-blur-none sidebar-scroll',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ]"
      >
        <nav class="space-y-6">
          <div v-for="group in sidebarGroups" :key="group.text">
            <div class="mb-2 px-3 text-[13.5px] font-medium text-[#f4f4f5]">
              {{ group.text }}
            </div>
            <ul class="space-y-0.5 list-none p-0 m-0">
              <li v-for="item in group.items" :key="item.link">
                <a
                  :href="withBase(item.link)"
                  :class="[
                    'block rounded-lg px-3 py-1.5 text-[14px] no-underline transition-colors',
                    isActiveLink(route.path, item.link)
                      ? 'bg-white/[0.08] font-medium text-white'
                      : 'text-[#9e9ea9] hover:bg-white/[0.04] hover:text-[#f4f4f5]',
                  ]"
                  @click="emit('close-sidebar')"
                >
                  {{ item.text }}
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      <main class="min-w-0 flex-1 py-9 lg:px-10 xl:px-14 lg:py-11">
        <div class="mx-auto max-w-[740px]">
          <div v-if="currentSection" class="mb-2 text-[14px] text-[#8e8e9b]">
            {{ currentSection }}
          </div>

          <article ref="docRef" class="vp-doc">
            <Content />
          </article>

          <div class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5 text-[13.5px] text-[#71717a]">
            <a
              v-if="editHref"
              :href="editHref"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-[#9e9ea9] no-underline hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-3.5 h-3.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <span>{{ theme.editLink?.text || 'Edit this page' }}</span>
            </a>

            <span v-if="lastUpdatedText">
              {{ theme.lastUpdated?.text || 'Last updated' }}: {{ lastUpdatedText }}
            </span>
          </div>

          <div
            v-if="pager.prev || pager.next"
            class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <a
              v-if="pager.prev"
              :href="withBase(pager.prev.link)"
              class="group flex flex-col gap-1 rounded-xl border border-white/[0.07] bg-[#0c0c0f]/80 px-4 py-3.5 no-underline transition-colors hover:border-white/[0.16] hover:bg-[#121216]"
            >
              <span class="text-[13px] text-[#71717a]">
                {{ theme.docFooter?.prev || 'Previous' }}
              </span>
              <span class="text-[15px] font-medium text-[#f4f4f5] group-hover:text-white">
                {{ pager.prev.text }}
              </span>
            </a>
            <div v-else />

            <a
              v-if="pager.next"
              :href="withBase(pager.next.link)"
              class="group flex flex-col items-end gap-1 rounded-xl border border-white/[0.07] bg-[#0c0c0f]/80 px-4 py-3.5 text-right no-underline transition-colors hover:border-white/[0.16] hover:bg-[#121216]"
            >
              <span class="text-[13px] text-[#71717a]">
                {{ theme.docFooter?.next || 'Next' }}
              </span>
              <span class="text-[15px] font-medium text-[#f4f4f5] group-hover:text-white">
                {{ pager.next.text }}
              </span>
            </a>
          </div>
        </div>
      </main>

      <aside class="hidden xl:block w-[220px] shrink-0 py-11 pl-4">
        <div v-if="headings.length" class="sticky top-[92px]">
          <div class="mb-3 text-[13.5px] font-medium text-[#f4f4f5]">
            On this page
          </div>
          <ul class="space-y-1.5 border-l border-white/[0.07] list-none p-0 m-0">
            <li v-for="h in headings" :key="h.id">
              <a
                :href="`#${h.id}`"
                :class="[
                  'block border-l-2 -ml-[1px] py-0.5 text-[13.5px] leading-[1.45] no-underline transition-colors',
                  h.level === 3 ? 'pl-5' : 'pl-3',
                  activeHeadingId === h.id
                    ? 'border-white text-white font-medium'
                    : 'border-transparent text-[#8e8e9b] hover:text-[#f4f4f5]',
                ]"
              >
                {{ h.text }}
              </a>
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <footer
      v-if="theme.footer"
      class="border-t border-white/[0.06] py-7 text-center text-[13px] text-[#71717a]"
    >
      <div class="mx-auto max-w-[1400px] px-5 sm:px-8 space-y-1">
        <p v-if="theme.footer.message" class="m-0">{{ theme.footer.message }}</p>
        <p v-if="theme.footer.copyright" class="m-0">{{ theme.footer.copyright }}</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { isActiveLink } from '../nav'

defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close-sidebar'): void
}>()

interface OutlineHeading {
  id: string
  text: string
  level: 2 | 3
}

interface SidebarItem {
  text: string
  link: string
}

interface SidebarGroup {
  text: string
  items: SidebarItem[]
}

const { page, theme } = useData()
const route = useRoute()

const docRef = ref<HTMLElement | null>(null)
const headings = ref<OutlineHeading[]>([])
const activeHeadingId = ref('')

const sidebarGroups = computed<SidebarGroup[]>(() => theme.value.sidebar ?? [])

const flatItems = computed(() => {
  const list: { section: string; text: string; link: string }[] = []
  for (const g of sidebarGroups.value) {
    for (const item of g.items) {
      list.push({ section: g.text, text: item.text, link: item.link })
    }
  }
  return list
})

const currentIndex = computed(() =>
  flatItems.value.findIndex((item) => isActiveLink(route.path, item.link))
)

const currentSection = computed(() =>
  currentIndex.value >= 0 ? flatItems.value[currentIndex.value].section : ''
)

const pager = computed(() => {
  const idx = currentIndex.value
  if (idx < 0) return { prev: null, next: null }
  return {
    prev: idx > 0 ? flatItems.value[idx - 1] : null,
    next: idx + 1 < flatItems.value.length ? flatItems.value[idx + 1] : null,
  }
})

const editHref = computed(() => {
  const pattern = theme.value.editLink?.pattern
  if (!pattern || !page.value.filePath) return ''
  return pattern.replace(':path', page.value.filePath)
})

const lastUpdatedText = computed(() => {
  if (!page.value.lastUpdated) return ''
  return new Date(page.value.lastUpdated).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
})

function scanHeadings() {
  const root = docRef.value
  if (!root) return
  const nodes = root.querySelectorAll('h2[id], h3[id]')
  headings.value = Array.from(nodes).map((el) => ({
    id: el.id,
    text: (el.textContent ?? '').replace(/\u200b/g, '').trim(),
    level: el.tagName === 'H2' ? 2 : 3,
  }))
  updateActiveHeading()
}

function updateActiveHeading() {
  if (!headings.value.length) {
    activeHeadingId.value = ''
    return
  }
  let current = headings.value[0].id
  for (const h of headings.value) {
    const el = document.getElementById(h.id)
    if (el && el.getBoundingClientRect().top <= 116) {
      current = h.id
    }
  }
  activeHeadingId.value = current
}

onMounted(() => {
  nextTick(scanHeadings)
  window.addEventListener('scroll', updateActiveHeading, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveHeading)
})

watch(
  () => route.path,
  () => {
    emit('close-sidebar')
    nextTick(scanHeadings)
  }
)
</script>

<style scoped>
.sidebar-scroll {
  scrollbar-width: none;
}

.sidebar-scroll::-webkit-scrollbar {
  width: 0;
}
</style>
