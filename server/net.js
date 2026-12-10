// Small fetch helpers shared by every tool. All sources are free and keyless, except Helius,
// which is used only when HELIUS_API_KEY is set on the server.

const UA = { 'user-agent': 'briefed-mcp/1.0 (+https://briefed.fun)' }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function getJson(url, { timeout = 9000, headers = {}, tries = 2 } = {}) {
  let last
  for (let i = 0; i < tries; i++) {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), timeout)
    try {
      const r = await fetch(url, { headers: { accept: 'application/json', ...UA, ...headers }, signal: ctl.signal })
      if (r.status === 429) { last = new Error(`rate limited by ${new URL(url).host}`); await sleep(900 * (i + 1)); continue }
      if (!r.ok) { last = new Error(`${new URL(url).host} answered ${r.status}`); if (r.status >= 500) { await sleep(500); continue } break }
      return await r.json()
    } catch (e) {
      last = e.name === 'AbortError' ? new Error(`${new URL(url).host} timed out`) : e
    } finally {
      clearTimeout(t)
    }
  }
  throw last
}

// ---------- DexScreener
const DS = 'https://api.dexscreener.com'
// Every pool of a token (token-pairs), falling back to the one-pair-per-token endpoint.
export const dexToken = async (ca) => {
  let j = await getJson(`${DS}/token-pairs/v1/solana/${ca}`).catch(() => null)
  if (!Array.isArray(j) || !j.length) j = await getJson(`${DS}/tokens/v1/solana/${ca}`)
  return (Array.isArray(j) ? j : []).filter((p) => p.chainId === 'solana')
}
export const dexSearch = async (q) => {
  const j = await getJson(`${DS}/latest/dex/search?q=${encodeURIComponent(q)}`)
  return (j.pairs || []).filter((p) => p.chainId === 'solana')
}

// ---------- Jupiter (token search, used to find tokenized stocks)
export const jupSearch = async (q) => {
  const j = await getJson(`https://lite-api.jup.ag/tokens/v2/search?query=${encodeURIComponent(q)}`)
  return Array.isArray(j) ? j : []
}

// ---------- GeckoTerminal (15-minute candles, about ten days)
export async function geckoCandles(pool, token) {
  const url = `https://api.geckoterminal.com/api/v2/networks/solana/pools/${pool}/ohlcv/minute?aggregate=15&limit=1000&currency=usd${token ? '&token=' + token : ''}`
  const j = await getJson(url, { headers: { accept: 'application/json;version=20230302' }, tries: 3, timeout: 10000 })
  return ((j.data && j.data.attributes && j.data.attributes.ohlcv_list) || [])
    .map((c) => [c[0], +c[4]])
    .filter((c) => c[0] > 0 && c[1] > 0)
    .sort((a, b) => a[0] - b[0])
}

// Token info incl. holder count and top-10 share (no key).
export async function geckoTokenInfo(mint) {
  const j = await getJson(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mint}/info`, {
    headers: { accept: 'application/json;version=20230302' },
    tries: 3,
  })
  return j?.data?.attributes || null
}

// ---------- Solana RPC. Helius first when a key is set, then two public endpoints.
const heliusKey = () => (process.env.HELIUS_API_KEY || '').trim()
const rpcUrls = () => {
  const list = []
  if (process.env.SOLANA_RPC) list.push(process.env.SOLANA_RPC)
  if (heliusKey()) list.push(`https://mainnet.helius-rpc.com/?api-key=${heliusKey()}`)
  list.push('https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com', 'https://solana.drpc.org')
  return list
}
export const hasHelius = () => !!heliusKey()

export async function rpc(method, params, { timeout = 9000 } = {}) {
  let last
  const tried = []
  for (const url of rpcUrls()) {
    for (let i = 0; i < 2; i++) {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), timeout)
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json', ...UA },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
          signal: ctl.signal,
        })
        const host = new URL(url).host
        if (r.status === 429) { last = new Error('Solana RPC rate limit'); tried.push(`${host} 429`); await sleep(700 * (i + 1)); continue }
        if (!r.ok) { last = new Error(`Solana RPC answered ${r.status}`); tried.push(`${host} ${r.status} ${(await r.text().catch(() => '')).slice(0, 80)}`); break }
        const j = await r.json()
        if (j.error) { last = new Error(j.error.message || 'Solana RPC error'); tried.push(`${host} ${j.error.code}: ${j.error.message}`); break }
        return j.result
      } catch (e) {
        last = e.name === 'AbortError' ? new Error('Solana RPC timed out') : e
        tried.push(`${new URL(url).host} ${last.message}`)
      } finally {
        clearTimeout(t)
      }
    }
  }
  console.warn('rpc failed', method, tried.join(' | '))
  last.tried = tried
  throw last
}

// Helius enhanced transactions (parsed transfers). Only with a key.
export async function heliusHistory(address, pages = 3) {
  const key = heliusKey()
  const out = []
  let before = ''
  for (let p = 0; p < pages; p++) {
    const url = `https://api.helius.xyz/v0/addresses/${address}/transactions?api-key=${key}&limit=100${before ? '&before=' + before : ''}`
    const j = await getJson(url, { timeout: 12000 })
    if (!Array.isArray(j) || !j.length) break
    out.push(...j)
    before = j[j.length - 1].signature
    if (j.length < 100) break
  }
  return out
}

// Run async jobs with a small concurrency cap.
export async function pool(items, n, fn) {
  const out = new Array(items.length)
  let i = 0
  const worker = async () => {
    while (i < items.length) {
      const k = i++
      try { out[k] = await fn(items[k], k) } catch (e) { out[k] = { error: e } }
    }
  }
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker))
  return out
}
