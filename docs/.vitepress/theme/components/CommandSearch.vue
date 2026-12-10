<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[80] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      @mousedown.self="emit('close')"
    >
      <div class="w-full max-w-[560px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0e0e11]/96 shadow-[0_28px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
        <div class="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-4 h-4 text-[#9e9ea9] shrink-0">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m16.5 16.5 4 4" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="Search documentation..."
            class="w-full bg-transparent text-[15px] text-[#f4f4f5] placeholder-[#686873] outline-none"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.enter.prevent="selectCurrent"
            @keydown.esc.prevent="emit('close')"
          />
          <button
            type="button"
            class="text-[13px] text-[#8e8e9b] hover:text-white cursor-pointer"
            @click="emit('close')"
          >
            Close
          </button>
        </div>

        <div class="max-h-[400px] overflow-y-auto p-2">
          <div v-if="!results.length" class="py-10 text-center text-[14px] text-[#71717a]">
            No matching pages for "{{ query }}"
          </div>

          <a
            v-for="(item, idx) in results"
            :key="item.url"
            :href="withBase(item.url)"
            :class="[
              'flex items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 no-underline transition-colors',
              idx === activeIdx ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]',
            ]"
            @mouseenter="activeIdx = idx"
            @click.prevent="navigate(item.url)"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2 text-[12.5px] text-[#71717a]">
                <span>{{ item.section }}</span>
                <span v-if="item.matchedHeading" class="truncate">/ {{ item.matchedHeading }}</span>
              </div>
              <div class="mt-0.5 text-[15px] font-medium text-[#f4f4f5] truncate">
                {{ item.title }}
              </div>
              <div v-if="item.description" class="text-[13px] text-[#9e9ea9] truncate">
                {{ item.description }}
              </div>
            </div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-4 h-4 shrink-0 text-[#686873]">
              <path stroke-linecap="round" stroke-linejoin="round" d="m9 6 6 6-6 6" />
            </svg>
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

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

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

  const scored: { entry: SearchResult; score: number }[] = []
  for (const page of pages) {
    const heading = page.headings.find((h) => h.toLowerCase().includes(q))
    let score = 0
    if (page.title.toLowerCase().startsWith(q)) score += 120
    else if (page.title.toLowerCase().includes(q)) score += 80
    if (heading) score += 50
    if (page.section.toLowerCase().includes(q)) score += 30
    if (page.description.toLowerCase().includes(q)) score += 20
    if (page.content.toLowerCase().includes(q)) score += 10

    if (score > 0) scored.push({ entry: { ...page, matchedHeading: heading }, score })
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((item) => item.entry)
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      query.value = ''
      activeIdx.value = 0
      nextTick(() => inputRef.value?.focus())
    }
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
