import { withBase } from 'vitepress'

export function normalizePath(path: string): string {
  const clean = path
    .split('#')[0]
    .split('?')[0]
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '')
  return clean || '/'
}

export function isActiveLink(routePath: string, link: string): boolean {
  return normalizePath(routePath) === normalizePath(withBase(link))
}
