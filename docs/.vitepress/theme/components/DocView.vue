<template>
  <div class="relative z-10 flex min-h-screen flex-col pt-16">
    <div class="mx-auto flex w-full max-w-[1360px] flex-1 px-5 sm:px-8">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        @click="emit('close-sidebar')"
      />

      <aside
        :class="[
          'sidebar-scroll fixed inset-y-0 left-0 z-50 w-[260px] overflow-y-auto bg-[#070709]/95 px-5 pb-10 pt-20 backdrop-blur-2xl transition-transform duration-200 lg:sticky lg:top-16 lg:z-10 lg:block lg:h-[calc(100vh-64px)] lg:w-[236px] lg:shrink-0 lg:translate-x-0 lg:bg-transparent lg:px-0 lg:pr-6 lg:pt-9 lg:backdrop-blur-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ]"
      >
        <nav aria-label="Documentation" class="space-y-6">
          <div v-for="group in sidebarGroups" :key="group.text">
            <div class="mb-2 px-3 text-[0.8125rem] font-medium text-[#f4f4f5]">
              {{ group.text }}
            </div>
            <ul class="m-0 list-none space-y-0.5 p-0">
              <li v-for="item in group.items" :key="item.link">
                <a
                  :href="withBase(item.link)"
                  :class="[
                    'block rounded-lg px-3 py-1.5 text-[0.875rem] no-underline transition-colors',
                    isActiveLink(route.path, item.link)
                      ? 'bg-white/[0.08] font-medium text-white'
                      : 'text-[#8f8f9b] hover:bg-white/[0.04] hover:text-[#f4f4f5]',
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
        <div class="mx-auto max-w-[720px]">
          <div v-if="currentSection" class="mb-2 text-[0.8125rem] text-[#8f8f9b]">
            {{ currentSection }}
          </div>

          <article ref="docRef" class="vp-doc">
            <Content />
          </article>

          <div class="mt-14 flex flex-wrap items-center justify-between gap-4 pt-6 text-[0.8125rem] text-[#8f8f9b]">
            <a
              v-if="editHref"
              :href="editHref"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-[#b1b1bb] no-underline transition-colors hover:text-white"
            >
              <span>{{ theme.editLink?.text || 'Edit this page' }}</span>
            </a>

            <span v-if="lastUpdatedText">
              {{ theme.lastUpdated?.text || 'Updated' }} {{ lastUpdatedText }}
            </span>
          </div>

          <div
            v-if="pager.prev || pager.next"
            class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <a
              v-if="pager.prev"
              :href="withBase(pager.prev.link)"
              class="flex flex-col gap-0.5 rounded-xl bg-white/[0.04] px-4 py-3.5 no-underline transition-colors hover:bg-white/[0.08]"
            >
              <span class="text-[0.78125rem] text-[#8f8f9b]">
                {{ theme.docFooter?.prev || 'Previous' }}
              </span>
              <span class="text-[0.9375rem] font-medium text-[#f4f4f5]">
                {{ pager.prev.text }}
              </span>
            </a>
            <div v-else />

            <a
              v-if="pager.next"
              :href="withBase(pager.next.link)"
              class="flex flex-col items-end gap-0.5 rounded-xl bg-white/[0.04] px-4 py-3.5 text-right no-underline transition-colors hover:bg-white/[0.08]"
            >
              <span class="text-[0.78125rem] text-[#8f8f9b]">
                {{ theme.docFooter?.next || 'Next' }}
              </span>
              <span class="text-[0.9375rem] font-medium text-[#f4f4f5]">
                {{ pager.next.text }}
              </span>
            </a>
          </div>
        </div>
      </main>

      <aside class="hidden w-[212px] shrink-0 py-11 pl-4 xl:block">
        <div v-if="headings.length" class="sticky top-24">
          <div class="mb-3 text-[0.8125rem] font-medium text-[#f4f4f5]">
            On this page
          </div>
          <ul class="m-0 list-none space-y-1.5 p-0">
            <li v-for="h in headings" :key="h.id">
              <a
                :href="`#${h.id}`"
                :class="[
                  'block py-0.5 text-[0.8125rem] leading-[1.45] no-underline transition-colors',
                  h.level === 3 ? 'pl-3' : '',
                  activeHeadingId === h.id
                    ? 'font-medium text-white'
                    : 'text-[#8f8f9b] hover:text-[#f4f4f5]',
                ]"
              >
                {{ h.text }}
              </a>
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <footer v-if="theme.footer" class="py-8 text-center text-[0.8125rem] text-[#8f8f9b]">
      <div class="mx-auto max-w-[1360px] space-y-1 px-5 sm:px-8">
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

defineProps<{ sidebarOpen: boolean }>()
const emit = defineEmits<{ (e: 'close-sidebar'): void }>()

interface OutlineHeading {
  id: string
  text: string
  level: 2 | 3
}

interface SidebarGroup {
  text: string
  items: { text: string; link: string }[]
}

const { page, theme } = useData()
const route = useRoute()

const docRef = ref<HTMLElement | null>(null)
const headings = ref<OutlineHeading[]>([])
const activeHeadingId = ref('')

const sidebarGroups = computed<SidebarGroup[]>(() => theme.value.sidebar ?? [])

const flatItems = computed(() =>
  sidebarGroups.value.flatMap((group) =>
    group.items.map((item) => ({ section: group.text, text: item.text, link: item.link }))
  )
)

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

function updateActiveHeading() {
  if (!headings.value.length) {
    activeHeadingId.value = ''
    return
  }
  let current = headings.value[0].id
  for (const h of headings.value) {
    const el = document.getElementById(h.id)
    if (el && el.getBoundingClientRect().top <= 116) current = h.id
  }
  activeHeadingId.value = current
}

function scanHeadings() {
  const root = docRef.value
  if (!root) return
  headings.value = Array.from(root.querySelectorAll('h2[id], h3[id]')).map((el) => ({
    id: el.id,
    text: (el.textContent ?? '').replace(/\u200b/g, '').trim(),
    level: el.tagName === 'H2' ? 2 : 3,
  }))
  updateActiveHeading()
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
