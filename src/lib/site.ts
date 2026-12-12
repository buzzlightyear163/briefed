/** Central brand config. Change these to rebrand the whole site. */
export const SITE = {
  name: 'BRIEFED',
  wordmark: 'briefed',
  ticker: '$BRIEFED',
  domain: 'briefed-orpin.vercel.app',
  xHandle: '@UseBriefedAi',
  xUrl: (import.meta.env.VITE_X_URL || 'https://x.com/UseBriefedAi').trim() as string,
  githubUrl: 'https://github.com/buzzlightyear163/briefed',
  tagline: 'Your AI, briefed on the trenches.',
  /** Mint address (CA) on pump.fun. VITE_CA overrides it. */
  ca: (import.meta.env.VITE_CA || '6BBarm2nsFW77aa6pc2cFvqJ6QUGb6J8ufVr24UDpump').trim() as string,
  platform: 'pump.fun',
}

/** The MCP URL people paste into Claude. Same origin as the site. */
export const mcpUrl = () => {
  const fixed = (import.meta.env.VITE_MCP_URL || '').trim()
  if (fixed) return fixed
  return typeof window !== 'undefined' && !/localhost|127\.0\.0\.1/.test(window.location.host)
    ? `${window.location.origin}/mcp`
    : `https://${SITE.domain}/mcp`
}

/** Where the /tools playground and live widgets call the tools. */
export const API_BASE = (import.meta.env.VITE_API_BASE || '').trim() as string

export const SOURCES = ['DexScreener', 'Jupiter', 'Helius', 'GeckoTerminal']

export const STORAGE = {
  announceClosed: 'briefed.announce.closed',
  accessEmail: 'briefed.access.email',
  handoff: 'briefed.handoff.v1',
  chats: 'briefed.chats.v1',
  credit: 'briefed.credit.v1',
  wallet: 'briefed.wallet.v1',
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const uid = () => Math.random().toString(36).slice(2, 10)

export const shortAddress = (a: string) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a)
