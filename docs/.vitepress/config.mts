import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Contract',
  description: "Technical reference for Steam's SteamPipe CDN network, covering depots, manifests, depot keys, MRC mirrors, download pipelines, and Lua configs.",
  lang: 'en-US',
  base: '/Docs/',
  cleanUrls: true,
  appearance: 'force-dark',
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', href: '/Docs/assets/images/logo.png' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap', rel: 'stylesheet' }],
    ['meta', { name: 'theme-color', content: '#080809' }],
    ['meta', { name: 'og:title', content: 'Contract Documentation' }],
    ['meta', { name: 'og:description', content: 'Reference for SteamPipe depots, manifests, depot keys, request codes, and Lua config output.' }],
    ['meta', { name: 'og:image', content: '/Docs/assets/images/logo.png' }],
  ],

  themeConfig: {
    logo: '/assets/images/logo.png',
    siteTitle: 'Contract',

    nav: [
      { text: 'Overview', link: '/intro/overview' },
      { text: 'Download Flow', link: '/download/download-flow' },
      { text: 'Depot Keys', link: '/auth/depot-keys' },
      {
        text: 'Reference',
        items: [
          { text: 'OpenSteamTool', link: '/reference/opensteamtool' },
          { text: 'CDNClient API', link: '/reference/cdn-client' },
          { text: 'Gotchas', link: '/reference/gotchas' },
          { text: 'Glossary', link: '/intro/glossary' },
        ],
      },
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Overview', link: '/intro/overview' },
          { text: 'Glossary', link: '/intro/glossary' },
          { text: 'CM vs CDN Architecture', link: '/intro/architecture' },
        ],
      },
      {
        text: 'Core Concepts',
        items: [
          { text: 'App Info & Product Info', link: '/core/app-info' },
          { text: 'Depots', link: '/core/depots' },
          { text: 'Manifests', link: '/core/manifests' },
          { text: 'Manifest GID', link: '/core/manifest-gid' },
          { text: 'Chunks', link: '/core/chunks' },
          { text: 'Workshop & UGC Depots', link: '/core/workshop' },
        ],
      },
      {
        text: 'Authentication',
        items: [
          { text: 'Anonymous vs Full Login', link: '/auth/login' },
          { text: 'App Access Tokens', link: '/auth/app-access-tokens' },
          { text: 'Manifest Request Code', link: '/auth/mrc' },
          { text: 'MRC Mirror Services', link: '/auth/mrc-mirrors' },
          { text: 'Depot Keys', link: '/auth/depot-keys' },
          { text: 'CDN Auth Tokens', link: '/auth/cdn-auth' },
        ],
      },
      {
        text: 'Downloading',
        items: [
          { text: 'Content Servers', link: '/download/cdn-servers' },
          { text: 'CDN URL Anatomy', link: '/download/cdn-url' },
          { text: 'Full Download Flow', link: '/download/download-flow' },
          { text: 'Decrypting Manifests', link: '/download/decrypt' },
        ],
      },
      {
        text: 'Output',
        items: [
          { text: 'Lua Config File', link: '/output/lua-config' },
          { text: 'Branches & Beta Keys', link: '/output/branches' },
          { text: 'DLC & Shared Depots', link: '/output/dlc' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'OpenSteamTool', link: '/reference/opensteamtool' },
          { text: 'CDNClient API', link: '/reference/cdn-client' },
          { text: 'Gotchas & Edge Cases', link: '/reference/gotchas' },
        ],
      },
    ],

    footer: {
      message: 'Technical reference provided for educational and research purposes only. Not affiliated with Valve Corporation.',
      copyright: `© ${new Date().getFullYear()} Contract`,
    },

    docFooter: {
      prev: 'Previous',
      next: 'Next',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ManifestOfLiberty/Docs', ariaLabel: 'GitHub Repository' },
    ],

    editLink: {
      pattern: 'https://github.com/ManifestOfLiberty/Docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },

    lastUpdated: {
      text: 'Last Updated',
    },
  },

  markdown: {
    lineNumbers: false,
    theme: 'github-dark-default',
    image: {
      lazyLoading: true,
    },
    linkify: true,
    breaks: true,
  },
})
