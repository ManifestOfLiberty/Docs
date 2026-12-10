import { createContentLoader } from 'vitepress'

export interface SearchEntry {
  title: string
  description: string
  url: string
  section: string
  headings: string[]
  content: string
}

declare const data: SearchEntry[]
export { data }

const SECTION_LABELS: Record<string, string> = {
  intro: 'Introduction',
  core: 'Core Concepts',
  auth: 'Authentication',
  download: 'Downloading',
  output: 'Output',
  reference: 'Reference',
}

function stripMarkdown(src: string): string {
  return src
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/:::\s*\w+[^\n]*/g, '')
    .replace(/:::/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_|~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export default createContentLoader(['**/*.md', '!index.md'], {
  includeSrc: true,
  transform(rawData): SearchEntry[] {
    return rawData
      .map((page) => {
        const src = page.src ?? ''
        const fm = page.frontmatter ?? {}
        const seg = page.url.replace(/^\/+/, '').split('/')[0] ?? ''
        const headingMatches = [...src.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) =>
          m[1].replace(/`([^`]+)`/g, '$1').trim()
        )
        const fallbackTitle = src.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? page.url
        return {
          title: (fm.title as string) || fallbackTitle,
          description: (fm.description as string) || '',
          url: page.url,
          section: SECTION_LABELS[seg] ?? 'Docs',
          headings: headingMatches,
          content: stripMarkdown(src).slice(0, 1400),
        }
      })
      .sort((a, b) => a.title.localeCompare(b.title))
  },
})
