<template>
  <header
    ref="headerRef"
    :class="[
      'fixed inset-x-0 top-0 z-50 h-16 transition-colors duration-200',
      scrolled || !isHome ? 'bg-[#070709]/72 backdrop-blur-xl' : 'bg-transparent',
    ]"
  >
    <div class="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
      <div class="flex min-w-0 items-center gap-6">
        <button
          v-if="!isHome"
          type="button"
          aria-label="Toggle sidebar"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-[#f4f4f5] transition-colors hover:bg-white/[0.12] cursor-pointer lg:hidden"
          @click="emit('toggle-sidebar')"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <path stroke-linecap="round" d="M4 7h16M4 12h12M4 17h16" />
          </svg>
        </button>

        <a
          :href="withBase('/')"
          class="flex shrink-0 items-center gap-1.5 text-[#f4f4f5] no-underline transition-opacity hover:opacity-85"
          @click="closeMenus"
        >
          <img
            v-if="theme.logo"
            :src="withBase(theme.logo)"
            alt=""
            class="h-[22px] w-[22px] object-contain"
          />
          <span class="text-[1rem] font-medium tracking-[-0.015em]">{{ theme.siteTitle || 'Contract' }}</span>
        </a>

        <nav aria-label="Primary" class="hidden items-center gap-1 md:flex">
          <template v-for="item in theme.nav" :key="item.text">
            <div v-if="item.items" class="relative">
              <button
                type="button"
                :aria-expanded="dropdownOpen === item.text"
                aria-haspopup="true"
                :class="[
                  'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.875rem] font-medium transition-colors cursor-pointer',
                  dropdownOpen === item.text || isGroupActive(item.items)
                    ? 'bg-white/[0.1] text-white'
                    : 'text-[#b1b1bb] hover:bg-white/[0.06] hover:text-white',
                ]"
                @click="dropdownOpen = dropdownOpen === item.text ? null : item.text"
              >
                <span>{{ item.text }}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                  :class="['h-3.5 w-3.5 transition-transform duration-150', dropdownOpen === item.text ? 'rotate-180' : '']"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </button>

              <div
                v-if="dropdownOpen === item.text"
                class="absolute left-0 top-full mt-2 w-[200px] rounded-2xl bg-[#111114]/94 p-1.5 backdrop-blur-2xl"
              >
                <a
                  v-for="sub in item.items"
                  :key="sub.link"
                  :href="withBase(sub.link)"
                  :class="[
                    'block rounded-xl px-3 py-2 text-[0.875rem] font-medium no-underline transition-colors',
                    isActiveLink(route.path, sub.link)
                      ? 'bg-white/[0.09] text-white'
                      : 'text-[#b1b1bb] hover:bg-white/[0.06] hover:text-white',
                  ]"
                  @click="closeMenus"
                >
                  {{ sub.text }}
                </a>
              </div>
            </div>

            <a
              v-else
              :href="withBase(item.link)"
              :class="[
                'rounded-full px-3.5 py-1.5 text-[0.875rem] font-medium no-underline transition-colors',
                isActiveLink(route.path, item.link)
                  ? 'bg-white/[0.1] text-white'
                  : 'text-[#b1b1bb] hover:bg-white/[0.06] hover:text-white',
              ]"
              @click="closeMenus"
            >
              {{ item.text }}
            </a>
          </template>
        </nav>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <button
          type="button"
          class="flex h-9 items-center gap-2 rounded-full bg-white/[0.07] px-3.5 text-[0.875rem] text-[#b1b1bb] backdrop-blur-md transition-colors hover:bg-white/[0.12] hover:text-white cursor-pointer"
          @click="emit('open-search')"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m16.5 16.5 4 4" />
          </svg>
          <span class="hidden sm:inline">Search</span>
        </button>

        <a
          v-if="githubLink"
          :href="githubLink"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-[#b1b1bb] backdrop-blur-md transition-colors hover:bg-white/[0.12] hover:text-white"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
          </svg>
        </a>

        <button
          v-if="isHome"
          type="button"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle navigation"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-[#f4f4f5] cursor-pointer md:hidden"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <path stroke-linecap="round" d="M4 8h16M4 16h16" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <path stroke-linecap="round" d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>

    <div
      v-if="isHome && mobileMenuOpen"
      class="mx-4 mt-1 max-h-[calc(100dvh-80px)] overflow-y-auto overscroll-contain rounded-2xl bg-[#111114]/96 p-1.5 backdrop-blur-2xl md:hidden"
    >
      <a
        v-for="item in flatNavItems"
        :key="item.link"
        :href="withBase(item.link)"
        class="block rounded-xl px-3.5 py-2.5 text-[0.9375rem] font-medium text-[#b1b1bb] no-underline hover:bg-white/[0.06] hover:text-white"
        @click="closeMenus"
      >
        {{ item.text }}
      </a>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { isActiveLink } from '../nav'

defineProps<{ isHome: boolean }>()
const emit = defineEmits<{
  (e: 'open-search'): void
  (e: 'toggle-sidebar'): void
}>()

const { theme } = useData()
const route = useRoute()

const scrolled = ref(false)
const dropdownOpen = ref<string | null>(null)
const mobileMenuOpen = ref(false)
const headerRef = ref<HTMLElement | null>(null)

const githubLink = computed(() => theme.value.socialLinks?.[0]?.link ?? '')

const flatNavItems = computed(() =>
  (theme.value.nav ?? []).flatMap((item: { text: string; link?: string; items?: { text: string; link: string }[] }) =>
    item.items ? item.items : item.link ? [{ text: item.text, link: item.link }] : []
  )
)

function isGroupActive(items: { link: string }[]): boolean {
  return items.some((sub) => isActiveLink(route.path, sub.link))
}

function closeMenus() {
  dropdownOpen.value = null
  mobileMenuOpen.value = false
}

function onScroll() {
  scrolled.value = window.scrollY > 12
}

function onOutside(e: MouseEvent) {
  if (headerRef.value && !headerRef.value.contains(e.target as Node)) closeMenus()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMenus()
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('mousedown', onOutside)
  document.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('mousedown', onOutside)
  document.removeEventListener('keydown', onKey)
})
</script>
