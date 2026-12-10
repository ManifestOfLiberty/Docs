<template>
  <div class="relative z-10 min-h-screen flex flex-col">
    <section class="mx-auto w-full max-w-[1200px] px-5 pt-28 pb-16 sm:px-8 lg:pt-36 lg:pb-20">
      <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-6 flex flex-col items-start text-left">
          <div class="mb-5 inline-flex items-center gap-2 text-[15px] font-medium tracking-tight text-[#e4e4e7]">
            <img
              v-if="theme.logo"
              :src="withBase(theme.logo)"
              :alt="hero.name || 'Contract'"
              class="h-[22px] w-[22px] rounded-[5px] object-contain"
            />
            <span>{{ hero.name }}</span>
          </div>

          <h1 class="shader-text-hero text-[clamp(2.35rem,4.4vw,3.7rem)] font-medium leading-[1.06] tracking-[-0.025em]">
            {{ hero.text }}
          </h1>

          <p
            v-if="hero.tagline"
            class="mt-5 max-w-[500px] text-[16.5px] leading-[1.65] text-[#a1a1aa]"
          >
            {{ hero.tagline }}
          </p>

          <div v-if="hero.actions?.length" class="mt-8 flex flex-wrap items-center gap-3">
            <a
              v-for="action in hero.actions"
              :key="action.link"
              :href="withBase(action.link)"
              :class="['pill-btn', action.theme === 'brand' ? 'pill-primary' : 'pill-secondary']"
            >
              {{ action.text }}
            </a>
          </div>
        </div>

        <div class="lg:col-span-6">
          <div class="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0c0c0f]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
            <div class="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.025] px-4 py-2.5">
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  :class="[
                    'rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors cursor-pointer',
                    activeTab === 'py' ? 'bg-white/[0.08] text-white' : 'text-[#8e8e9b] hover:text-white',
                  ]"
                  @click="activeTab = 'py'"
                >
                  pipeline.py
                </button>
                <button
                  type="button"
                  :class="[
                    'rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors cursor-pointer',
                    activeTab === 'lua' ? 'bg-white/[0.08] text-white' : 'text-[#8e8e9b] hover:text-white',
                  ]"
                  @click="activeTab = 'lua'"
                >
                  570.lua
                </button>
              </div>

              <button
                type="button"
                aria-label="Copy snippet"
                class="flex h-7 items-center gap-1.5 rounded-md px-2 text-[12.5px] text-[#8e8e9b] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                @click="copyPreview"
              >
                <span>{{ copied ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>

            <pre v-if="activeTab === 'py'" class="m-0 overflow-x-auto p-5 text-[13px] leading-[1.68] text-[#e4e4e7]"><code><span class="text-[#8e8e9b]">from</span> steam.client <span class="text-[#8e8e9b]">import</span> SteamClient
<span class="text-[#8e8e9b]">from</span> steam.client.cdn <span class="text-[#8e8e9b]">import</span> CDNClient

client = SteamClient()
client.anonymous_login()

cdn = CDNClient(client)
cdn.depot_keys[depot_id] = bytes.fromhex(hex_key)

manifest = cdn.get_manifest(
    app_id=app_id,
    depot_id=depot_id,
    manifest_gid=gid,
    decrypt=<span class="text-white font-medium">True</span>,
    manifest_request_code=mrc,
)</code></pre>

            <pre v-else class="m-0 overflow-x-auto p-5 text-[13px] leading-[1.68] text-[#d4d4dc]"><code><span class="text-[#686873]">-- Base app ownership</span>
addappid(570)

<span class="text-[#686873]">-- Depot key + pinned manifest GID</span>
addappid(373301, 0, <span class="text-[#a1a1aa]">"a1b2c3d4e5f6..."</span>)
setManifestid(373301, <span class="text-[#a1a1aa]">"6397590570861788404"</span>)

<span class="text-[#686873]">-- Unlocked DLC entries</span>
addappid(570001)
addappid(570002)</code></pre>

            <div class="flex items-center justify-between border-t border-white/[0.06] bg-white/[0.015] px-4 py-2.5 text-[13px]">
              <span class="text-[#71717a]">CM auth to CDN manifest download</span>
              <a
                :href="withBase('/download/download-flow')"
                class="text-[#d4d4dc] no-underline hover:text-white transition-colors"
              >
                Full walkthrough
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-24 sm:px-8">
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="group in sidebarGroups"
          :key="group.text"
          class="flex flex-col rounded-2xl border border-white/[0.07] bg-[#0c0c0f]/80 p-6 transition-colors hover:border-white/[0.13]"
        >
          <h2 class="text-[16px] font-medium tracking-[-0.01em] text-[#f4f4f5] m-0 pb-3.5 border-b border-white/[0.06]">
            {{ group.text }}
          </h2>
          <ul class="mt-3.5 space-y-2 list-none p-0 m-0">
            <li v-for="item in group.items" :key="item.link">
              <a
                :href="withBase(item.link)"
                class="group flex items-center justify-between py-0.5 text-[14.5px] text-[#9e9ea9] no-underline transition-colors hover:text-white"
              >
                <span>{{ item.text }}</span>
                <span class="text-[#686873] opacity-0 transition-opacity group-hover:opacity-100">&rarr;</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <footer
      v-if="theme.footer"
      class="border-t border-white/[0.06] py-8 text-center text-[13.5px] text-[#71717a]"
    >
      <div class="mx-auto max-w-[1200px] px-5 sm:px-8 space-y-1">
        <p v-if="theme.footer.message" class="m-0">{{ theme.footer.message }}</p>
        <p v-if="theme.footer.copyright" class="m-0">{{ theme.footer.copyright }}</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter, theme } = useData()

const hero = computed(() => frontmatter.value.hero ?? {})
const sidebarGroups = computed(() => theme.value.sidebar ?? [])

const activeTab = ref<'py' | 'lua'>('py')
const copied = ref(false)

const SNIPPETS = {
  py: `from steam.client import SteamClient\nfrom steam.client.cdn import CDNClient\n\nclient = SteamClient()\nclient.anonymous_login()\n\ncdn = CDNClient(client)\ncdn.depot_keys[depot_id] = bytes.fromhex(hex_key)\n\nmanifest = cdn.get_manifest(\n    app_id=app_id,\n    depot_id=depot_id,\n    manifest_gid=gid,\n    decrypt=True,\n    manifest_request_code=mrc,\n)`,
  lua: `addappid(570)\naddappid(373301, 0, "a1b2c3d4e5f6...")\nsetManifestid(373301, "6397590570861788404")\naddappid(570001)\naddappid(570002)`,
}

async function copyPreview() {
  try {
    await navigator.clipboard.writeText(SNIPPETS[activeTab.value])
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
  }
}
</script>
