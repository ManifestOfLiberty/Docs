<template>
  <div class="relative z-10 flex min-h-screen flex-col">
    <section class="mx-auto w-full max-w-[1120px] px-5 pt-32 pb-20 text-center sm:px-10 sm:pt-40 sm:pb-28">
      <h1 class="hero-title mx-auto max-w-[15ch] text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.032em]">
        {{ hero.text }}
      </h1>

      <p
        v-if="hero.tagline"
        class="mx-auto mt-5 max-w-[52ch] text-[1.0625rem] leading-[1.6] text-[#b1b1bb]"
      >
        {{ hero.tagline }}
      </p>

      <div v-if="hero.actions?.length" class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          v-for="action in hero.actions"
          :key="action.link"
          :href="withBase(action.link)"
          :class="['pill-btn', action.theme === 'brand' ? 'pill-primary' : 'pill-glass']"
        >
          {{ action.text }}
        </a>
      </div>
    </section>

    <section class="mx-auto w-full max-w-[1120px] flex-1 px-5 pb-24 sm:px-10">
      <div class="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="group in sidebarGroups" :key="group.text" class="flex flex-col gap-3">
          <h2 class="m-0 text-[1rem] font-medium tracking-[-0.015em] text-[#f4f4f5]">
            {{ group.text }}
          </h2>
          <ul class="m-0 list-none space-y-2 p-0">
            <li v-for="item in group.items" :key="item.link">
              <a
                :href="withBase(item.link)"
                class="text-[0.90625rem] text-[#8f8f9b] no-underline transition-colors hover:text-[#f4f4f5]"
              >
                {{ item.text }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <footer v-if="theme.footer" class="py-10 text-center text-[0.8125rem] text-[#8f8f9b]">
      <div class="mx-auto max-w-[1120px] space-y-1 px-5 sm:px-10">
        <p v-if="theme.footer.message" class="m-0">{{ theme.footer.message }}</p>
        <p v-if="theme.footer.copyright" class="m-0">{{ theme.footer.copyright }}</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter, theme } = useData()

const hero = computed(() => frontmatter.value.hero ?? {})
const sidebarGroups = computed(() => theme.value.sidebar ?? [])
</script>
