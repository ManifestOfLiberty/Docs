<template>
  <Teleport to="body">
    <div
      v-if="open"
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
      class="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
      @mousedown.self="emit('close')"
    >
      <div class="w-full max-w-[540px] overflow-hidden rounded-2xl bg-[#111114]/95 backdrop-blur-2xl">
        <div class="flex items-center gap-3 px-4 py-3.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4 shrink-0 text-[#8f8f9b]" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m16.5 16.5 4 4" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            aria-label="Search docs"
            placeholder="Search docs…"
            class="w-full bg-transparent text-[0.9375rem] text-[#f4f4f5] placeholder-[#8f8f9b] outline-none"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.enter.prevent="selectCurrent"
            @keydown.esc.prevent="emit('close')"
          />
          <button
            type="button"
            class="text-[0.8125rem] text-[#8f8f9b] transition-colors hover:text-white cursor-pointer"
            @click="emit('close')"
          >
            Close
          </button>
        </div>

        <div class="max-h-[380px] overflow-y-auto overscroll-contain p-2 pt-0">
          <div v-if="!results.length" class="py-10 text-center text-[0.875rem] text-[#8f8f9b]">
            No matches for “{{ query }}”
          </div>

          <a
            v-for="(item, idx) in results"
            :key="item.url"
            :href="withBase(item.url)"
            :class="[
              'flex items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 no-underline transition-colors',
              idx === activeIdx ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]',
            ]"
            @mouseenter="activeIdx = idx"
            @click.prevent="navigate(item.url)"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 text-[0.75rem] text-[#8f8f9b]">
                <span>{{ item.section }}</span>
                <span v-if="item.matchedHeading" class="truncate">/ {{ item.matchedHeading }}</span>
              </div>
              <div class="mt-0.5 truncate text-[0.9375rem] font-medium text-[#f4f4f5]">
                {{ item.title }}
              </div>
              <div v-if="item.description" class="truncate text-[0.8125rem] text-[#b1b1bb]">
                {{ item.description }}
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data as pages, type SearchEntry } from '../docs.data'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const router = useRouter()
const inputRef = ref<HTMLInputElement | null>(null)
const query = ref('')
const activeIdx = ref(0)

interface SearchResult extends SearchEntry {
  matchedHeading?: string
}

const results = computed<SearchResult[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return pages.slice(0, 10)

  return pages
    .map((page) => {
      const matchedHeading = page.headings.find((h) => h.toLowerCase().includes(q))
      const titleLower = page.title.toLowerCase()
      const score =
        (titleLower.startsWith(q) ? 120 : titleLower.includes(q) ? 80 : 0) +
        (matchedHeading ? 50 : 0) +
        (page.section.toLowerCase().includes(q) ? 30 : 0) +
        (page.description.toLowerCase().includes(q) ? 20 : 0) +
        (page.content.toLowerCase().includes(q) ? 10 : 0)
      return { entry: { ...page, matchedHeading }, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((item) => item.entry)
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    query.value = ''
    activeIdx.value = 0
    nextTick(() => inputRef.value?.focus())
  }
)

watch(query, () => {
  activeIdx.value = 0
})

function move(delta: number) {
  const len = results.value.length
  if (!len) return
  activeIdx.value = (activeIdx.value + delta + len) % len
}

function navigate(url: string) {
  emit('close')
  router.go(withBase(url))
}

function selectCurrent() {
  const hit = results.value[activeIdx.value]
  if (hit) navigate(hit.url)
}
</script>
