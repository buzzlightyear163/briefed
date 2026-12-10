// The five BRIEFED tools. Each returns { text, data }: `text` is what the AI reads first,
// `data` is the full structured answer. Same functions power the MCP server and the /tools playground.

import { dexToken, dexSearch, jupSearch, geckoCandles, geckoTokenInfo, rpc, hasHelius, heliusHistory, pool } from './net.js'
import { PAIRS } from './pairs.js'

export const B58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const isCa = (s) => B58.test(String(s || '').trim())
const clean = (s) => String(s || '').trim().replace(/^\$/, '')

// ---------- formatting
export const usd = (n) => {
  if (n == null || !isFinite(n)) return 'n/a'
  const a = Math.abs(n)
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  if (a >= 1) return `$${n.toFixed(2)}`
  if (a === 0) return '$0'
  return `$${n.toPrecision(3)}`
}
const pct = (n, d = 1) => (n == null || !isFinite(n) ? 'n/a' : `${n > 0 ? '+' : ''}${n.toFixed(d)}%`)
const share = (n, d = 1) => (n == null || !isFinite(n) ? 'n/a' : `${n.toFixed(d)}%`)
export const ago = (ms) => {
  if (ms == null || !isFinite(ms)) return 'n/a'
  const m = Math.max(0, ms) / 60000
  if (m < 60) return `${Math.round(m)}m`
  const h = m / 60
  if (h < 48) return `${Math.round(h)}h`
  const d = h / 24
  if (d < 60) return `${Math.round(d)}d`
  return `${Math.round(d / 30)}mo`
}
const short = (a) => (a && a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a)
const sol = (lamports) => lamports / 1e9

// Best pair for a token = most liquidity, then most volume.
const best = (pairs) =>
  pairs.slice().sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0) || (b.volume?.h24 || 0) - (a.volume?.h24 || 0))[0]

// Collapse DexScreener pairs into one row per token (base side only).
function byToken(pairs) {
  const m = new Map()
  for (const p of pairs) {
    const a = p.baseToken?.address
    if (!a) continue
    const r = m.get(a) || { address: a, name: p.baseToken.name, symbol: p.baseToken.symbol, pairs: [] }
    r.pairs.push(p)
    m.set(a, r)
  }
  return [...m.values()].map((r) => {
    const b = best(r.pairs)
    const created = Math.min(...r.pairs.map((p) => p.pairCreatedAt || Infinity))
    return {
      address: r.address,
      name: r.name,
      symbol: r.symbol,
      priceUsd: b.priceUsd ? +b.priceUsd : null,
      mcap: b.marketCap ?? b.fdv ?? null,
      liquidity: r.pairs.reduce((s, p) => s + (p.liquidity?.usd || 0), 0),
      volume24h: r.pairs.reduce((s, p) => s + (p.volume?.h24 || 0), 0),
      change24h: b.priceChange?.h24 ?? null,
      createdAt: isFinite(created) ? created : null,
      dex: b.dexId,
      pair: b.pairAddress,
      url: b.url,
      image: b.info?.imageUrl || null,
    }
  })
}

// ---------- 1. coin_snapshot
export async function coinSnapshot({ query }) {
  const q = clean(query)
  if (!q) throw new Error('Give a contract address (CA) or a ticker.')
  let pairs = isCa(q) ? await dexToken(q) : []
  let resolved = q
  if (!isCa(q)) {
    const hits = byToken(await dexSearch(q)).filter((t) => t.symbol?.toLowerCase() === q.toLowerCase() || t.name?.toLowerCase() === q.toLowerCase())
    const top = hits.sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0))[0]
    if (!top) throw new Error(`No Solana coin found for "${q}". Try the CA.`)
    resolved = top.address
    pairs = await dexToken(resolved)
  }
  pairs = pairs.filter((p) => p.baseToken?.address === resolved)
  if (!pairs.length) throw new Error(`DexScreener has no Solana pairs for ${short(resolved)} yet. If it just launched on pump.fun, give it a minute.`)
  const t = byToken(pairs)[0]
  const b = best(pairs)
  const now = Date.now()
  const tx = b.txns?.h24 || {}
  const data = {
    ca: t.address,
    name: t.name,
    symbol: t.symbol,
    priceUsd: t.priceUsd,
    marketCap: t.mcap,
    volume24h: t.volume24h,
    liquidity: t.liquidity,
    ageMs: t.createdAt ? now - t.createdAt : null,
    createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : null,
    change: { m5: b.priceChange?.m5 ?? null, h1: b.priceChange?.h1 ?? null, h6: b.priceChange?.h6 ?? null, h24: b.priceChange?.h24 ?? null },
    txns24h: { buys: tx.buys ?? null, sells: tx.sells ?? null },
    mainPool: { dex: b.dexId, pair: b.pairAddress, quote: b.quoteToken?.symbol },
    pools: pairs.length,
    onCurve: b.dexId === 'pumpfun',
    links: {
      dexscreener: b.url,
      solscan: `https://solscan.io/token/${t.address}`,
      websites: (b.info?.websites || []).map((w) => w.url),
      socials: (b.info?.socials || []).map((s) => s.url),
    },
    image: t.image,
    source: 'DexScreener',
    asOf: new Date(now).toISOString(),
  }
  const text = [
    `$${t.symbol} (${t.name}) · CA ${t.address}`,
    `Price ${usd(t.priceUsd)} · MCAP ${usd(t.mcap)} · 24h vol ${usd(t.volume24h)} · Liquidity ${usd(t.liquidity)} · Age ${ago(data.ageMs)}`,
    `Change: 5m ${pct(data.change.m5)} · 1h ${pct(data.change.h1)} · 6h ${pct(data.change.h6)} · 24h ${pct(data.change.h24)}`,
    `24h txns: ${tx.buys ?? '?'} buys / ${tx.sells ?? '?'} sells · main pool ${b.dexId}${data.onCurve ? ' (still on the pump.fun curve)' : ''} · ${pairs.length} pool(s)`,
    `Source: DexScreener, ${data.asOf}`,
  ].join('\n')
  return { text, data }
}

// ---------- 2. find_copies
export async function findCopies({ query }) {
  const q = clean(query)
  if (!q) throw new Error('Give a name, a ticker or a CA.')
  let ref = null
  let terms = [q]
  if (isCa(q)) {
    const own = (await dexToken(q)).filter((p) => p.baseToken?.address === q)
    if (!own.length) throw new Error(`DexScreener has no Solana pairs for ${short(q)}.`)
    ref = byToken(own)[0]
    terms = [ref.symbol, ref.name].filter(Boolean)
  }
  const seen = new Map()
  for (const term of [...new Set(terms.map((s) => s.trim()).filter(Boolean))]) {
    for (const p of await dexSearch(term)) seen.set(p.pairAddress, p)
  }
  const want = new Set(terms.map((s) => s.toLowerCase()))
  let list = byToken([...seen.values()]).filter((t) => want.has((t.symbol || '').toLowerCase()) || want.has((t.name || '').toLowerCase()))
  if (ref && !list.find((t) => t.address === ref.address)) list.push(ref)
  if (!list.length) throw new Error(`No Solana coins found named or ticked "${q}".`)
  list.sort((a, b) => (a.createdAt || Infinity) - (b.createdAt || Infinity))
  const original = list[0]
  const totalVol = list.reduce((s, t) => s + (t.volume24h || 0), 0)
  const now = Date.now()
  const row = (t) => ({
    ca: t.address,
    name: t.name,
    symbol: t.symbol,
    marketCap: t.mcap,
    volume24h: t.volume24h,
    liquidity: t.liquidity,
    age: ago(t.createdAt ? now - t.createdAt : null),
    createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : null,
    drainPct: totalVol > 0 ? +((100 * (t.volume24h || 0)) / totalVol).toFixed(1) : 0,
    dead: (t.volume24h || 0) < 100,
    dexscreener: t.url,
  })
  const copies = list.slice(1).map(row).sort((a, b) => b.volume24h - a.volume24h)
  const drained = totalVol > 0 ? (100 * copies.reduce((s, c) => s + (c.volume24h || 0), 0)) / totalVol : 0
  const youGaveCopy = ref && ref.address !== original.address
  const active = copies.filter((c) => !c.dead).length
  const data = {
    query: q,
    original: row(original),
    copies,
    copyCount: copies.length,
    activeCopies: active,
    drainedPct: +drained.toFixed(1),
    youGaveACopy: !!youGaveCopy,
    method:
      'Original = the first Solana pair created with this ticker or name on DexScreener. Drain % = share of the whole group\'s 24h volume that each copy takes. DexScreener search returns up to ~30 pairs per term, so very crowded tickers can have more copies than shown.',
    source: 'DexScreener search',
    asOf: new Date(now).toISOString(),
  }
  const lines = [
    `"${q}": ${copies.length} cop${copies.length === 1 ? 'y' : 'ies'} found (${active} trading today). Copies take ${share(data.drainedPct)} of today's volume; the original keeps ${share(data.original.drainPct)}.`,
    `Original: $${original.symbol} ${original.address} · created ${data.original.age} ago · MCAP ${usd(original.mcap)} · 24h vol ${usd(original.volume24h)}`,
  ]
  if (youGaveCopy) lines.push(`Note: the CA you gave (${ref.address}) is NOT the original. It came later.`)
  copies.slice(0, 8).forEach((c, i) =>
    lines.push(`${i + 1}. $${c.symbol} ${c.ca} · drain ${share(c.drainPct)}${c.dead ? ' (dead)' : ''} · 24h vol ${usd(c.volume24h)} · MCAP ${usd(c.marketCap)} · ${c.age} old`),
  )
  if (copies.length > 8) lines.push(`…and ${copies.length - 8} more in the data.`)
  lines.push(`Source: DexScreener, ${data.asOf}`)
  return { text: lines.join('\n'), data }
}

// ---------- 3. check_payouts
const DEX_PROGRAMS = new Set([
  'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4', // Jupiter v6
  '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P', // pump.fun
  'pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA', // PumpSwap
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8', // Raydium AMM v4
  'CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C', // Raydium CPMM
  'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK', // Raydium CLMM
  'LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj', // Raydium LaunchLab
  'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo', // Meteora DLMM
  'cpamdpZCGKUy5JxQXB4dcpGPiikHawvSWAd6mEn1sGG', // Meteora DAMM v2
  'dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN', // Meteora DBC
  'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc', // Orca
])

export function parsePromise(s) {
  const t = String(s || '').toLowerCase()
  let minutes = null
  const m = t.match(/every\s+(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes|h|hr|hrs|hour|hours|d|day|days)\b/)
  if (m) {
    const n = +m[1]
    const u = m[2][0]
    minutes = u === 'm' ? n : u === 'h' ? n * 60 : n * 1440
  } else if (/hourly|every hour|each hour|per hour|\/h\b/.test(t)) minutes = 60
  else if (/daily|every day|each day|per day|24h/.test(t)) minutes = 1440
  else if (/weekly|every week/.test(t)) minutes = 10080
  const p = t.match(/(\d+(?:\.\d+)?)\s*%/)
  return { minutes, percent: p ? +p[1] : null, raw: String(s || '').trim() || null }
}

// Normalised event: { sig, ts, dex, outSol, inSol, recipients:Set, tokensOut:{mint:amount} }
function fromHelius(txs, wallet) {
  return txs.map((tx) => {
    const ev = { sig: tx.signature, ts: tx.timestamp * 1000, dex: tx.type === 'SWAP' || /JUPITER|RAYDIUM|PUMP|METEORA|ORCA/.test(tx.source || ''), outSol: 0, inSol: 0, recipients: new Set(), tokensOut: {}, failed: !!tx.transactionError }
    for (const n of tx.nativeTransfers || []) {
      if (n.fromUserAccount === wallet && n.toUserAccount !== wallet) { ev.outSol += sol(n.amount); ev.recipients.add(n.toUserAccount) }
      if (n.toUserAccount === wallet && n.fromUserAccount !== wallet) ev.inSol += sol(n.amount)
    }
    for (const k of tx.tokenTransfers || []) {
      if (k.fromUserAccount === wallet && k.toUserAccount && k.toUserAccount !== wallet) {
        ev.tokensOut[k.mint] = (ev.tokensOut[k.mint] || 0) + (+k.tokenAmount || 0)
        ev.recipients.add(k.toUserAccount)
      }
    }
    return ev
  })
}

function fromRpc(tx, sig, wallet) {
  const ev = { sig, ts: (tx.blockTime || 0) * 1000, dex: false, outSol: 0, inSol: 0, recipients: new Set(), tokensOut: {}, failed: !!tx.meta?.err }
  const msg = tx.transaction?.message || {}
  const keys = (msg.accountKeys || []).map((k) => (typeof k === 'string' ? k : k.pubkey))
  const ixs = [...(msg.instructions || [])]
  for (const inner of tx.meta?.innerInstructions || []) ixs.push(...(inner.instructions || []))
  for (const ix of ixs) {
    if (ix.programId && DEX_PROGRAMS.has(ix.programId)) ev.dex = true
    const info = ix.parsed?.info
    if (!info) continue
    if (ix.program === 'system' && (ix.parsed.type === 'transfer' || ix.parsed.type === 'transferWithSeed')) {
      if (info.source === wallet && info.destination !== wallet) { ev.outSol += sol(+info.lamports || 0); ev.recipients.add(info.destination) }
      if (info.destination === wallet && info.source !== wallet) ev.inSol += sol(+info.lamports || 0)
    }
    if ((ix.program === 'spl-token' || ix.program === 'spl-token-2022') && /^transfer/.test(ix.parsed.type) && info.authority === wallet) {
      const amt = info.tokenAmount ? +info.tokenAmount.uiAmount : +info.amount
      const mint = info.mint || 'token'
      ev.tokensOut[mint] = (ev.tokensOut[mint] || 0) + (amt || 0)
      ev.recipients.add(info.destination)
    }
  }
  // SOL that reached the wallet from a program-owned vault (e.g. pump.fun creator fees) shows only as a balance change.
  const i = keys.indexOf(wallet)
  if (i >= 0 && ev.inSol === 0 && !ev.dex) {
    const d = sol((tx.meta?.postBalances?.[i] || 0) - (tx.meta?.preBalances?.[i] || 0)) + (i === 0 ? sol(tx.meta?.fee || 0) : 0)
    if (d > 0.000001 && ev.outSol === 0) ev.inSol = d
  }
  return ev
}

export async function checkPayouts({ wallet, promise }) {
  const w = String(wallet || '').trim()
  if (!isCa(w)) throw new Error('Give the fee wallet address (a Solana address).')
  const P = parsePromise(promise)
  let events = []
  let source = ''
  if (hasHelius()) {
    events = fromHelius(await heliusHistory(w, 3), w)
    source = 'Helius'
  } else {
    const sigs = ((await rpc('getSignaturesForAddress', [w, { limit: 80 }])) || []).filter((s) => !s.err)
    const txs = await pool(sigs.slice(0, 60), 4, (s) =>
      rpc('getTransaction', [s.signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]),
    )
    events = txs.map((tx, k) => (tx && !tx.error ? fromRpc(tx, sigs[k].signature, w) : null)).filter(Boolean)
    source = 'Solana RPC'
  }
  events = events.filter((e) => !e.failed && e.ts > 0).sort((a, b) => b.ts - a.ts)
  if (!events.length) throw new Error('No transactions found for that wallet.')
  const now = Date.now()
  const payouts = events.filter((e) => !e.dex && (e.outSol > 0.000001 || Object.keys(e.tokensOut).length))
  const swaps = events.filter((e) => e.dex)
  const received = events.filter((e) => !e.dex).reduce((s, e) => s + e.inSol, 0)
  const paidSol = payouts.reduce((s, e) => s + e.outSol, 0)
  const recipients = new Set()
  payouts.forEach((e) => e.recipients.forEach((r) => recipients.add(r)))
  const gaps = []
  for (let i = 1; i < payouts.length; i++) gaps.push((payouts[i - 1].ts - payouts[i].ts) / 60000)
  gaps.sort((a, b) => a - b)
  const median = gaps.length ? gaps[Math.floor(gaps.length / 2)] : null
  const lastAgeMin = payouts.length ? (now - payouts[0].ts) / 60000 : null
  const windowFrom = events[events.length - 1].ts
  const tokensPaid = {}
  payouts.forEach((e) => Object.entries(e.tokensOut).forEach(([m, a]) => (tokensPaid[m] = (tokensPaid[m] || 0) + a)))

  let verdict = 'NO PROMISE GIVEN'
  let why = 'Showing what the wallet actually paid out. Add the promise (e.g. "hourly", "50% of fees") to compare.'
  if (!payouts.length) {
    verdict = 'NOT PAYING'
    why = `No outgoing payouts in the last ${events.length} transactions (back to ${ago(now - windowFrom)} ago).`
  } else if (P.minutes) {
    const onTime = lastAgeMin <= P.minutes * 2 && (median == null || median <= P.minutes * 1.5)
    verdict = onTime ? 'PAYS AS PROMISED' : lastAgeMin > P.minutes * 2 ? 'LATE' : 'PAYS, BUT SLOWER'
    why = `Promised every ${P.minutes >= 60 ? P.minutes / 60 + 'h' : P.minutes + 'm'}. Last payout ${ago(lastAgeMin * 60000)} ago, typical gap ${median == null ? 'n/a' : ago(median * 60000)}.`
  } else if (P.percent != null) {
    verdict = 'PAYS'
    why = 'Interval not stated, so only the share is compared.'
  }
  let paidShare = null
  if (received > 0) paidShare = +((100 * paidSol) / received).toFixed(1)
  if (P.percent != null && paidShare != null) why += ` Promised ${P.percent}% of fees; paid out ${paidShare}% of the SOL that came in over this window.`

  const data = {
    wallet: w,
    promise: P,
    verdict,
    why,
    payouts: payouts.length,
    paidSol: +paidSol.toFixed(4),
    tokensPaid,
    recipients: recipients.size,
    lastPayout: payouts[0] ? new Date(payouts[0].ts).toISOString() : null,
    lastPayoutAgo: lastAgeMin == null ? null : ago(lastAgeMin * 60000),
    typicalGap: median == null ? null : ago(median * 60000),
    receivedSol: +received.toFixed(4),
    paidVsReceivedPct: paidShare,
    swapsOrBuybacks: swaps.length,
    window: { transactions: events.length, from: new Date(windowFrom).toISOString(), span: ago(now - windowFrom) },
    recent: payouts.slice(0, 6).map((e) => ({ when: new Date(e.ts).toISOString(), ago: ago(now - e.ts), sol: +e.outSol.toFixed(4), recipients: e.recipients.size, solscan: `https://solscan.io/tx/${e.sig}` })),
    source,
    asOf: new Date(now).toISOString(),
  }
  const lines = [
    `${verdict} · fee wallet ${w}`,
    why,
    `Paid out: ${data.paidSol} SOL in ${payouts.length} payout tx to ${recipients.size} wallets${Object.keys(tokensPaid).length ? ` (+ token payouts in ${Object.keys(tokensPaid).length} mint(s))` : ''}. Came in: ${data.receivedSol} SOL.${paidShare != null ? ` Paid/received: ${paidShare}%.` : ''}`,
    `Window: last ${events.length} transactions, ${data.window.span}. Swaps/buybacks (not counted as payouts): ${swaps.length}.`,
  ]
  data.recent.slice(0, 3).forEach((r) => lines.push(`· ${r.ago} ago: ${r.sol} SOL to ${r.recipients} wallet(s) ${r.solscan}`))
  lines.push(`Source: ${source}, ${data.asOf}`)
  return { text: lines.join('\n'), data }
}

// ---------- 4. stock_link (the PROXY engine)
const STEP = 900, DAY = 96, WEEK = 672, MAXK = 8
function corr(a, b) {
  let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i]
    if (!isFinite(x) || !isFinite(y)) continue
    n++; sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y
  }
  if (n < 8) return { r: NaN, n }
  const cov = sab / n - (sa * sb) / n / n, va = saa / n - (sa * sa) / n / n, vb = sbb / n - (sb * sb) / n / n
  return { r: va > 0 && vb > 0 ? cov / Math.sqrt(va * vb) : NaN, n }
}
function onGrid(list, grid) {
  const out = new Array(grid.length)
  let j = 0, last = NaN
  for (let g = 0; g < grid.length; g++) {
    while (j < list.length && list[j][0] <= grid[g]) { last = list[j][1]; j++ }
    out[g] = last
  }
  return out
}
const rets = (a) => a.map((x, i) => (i ? Math.log(x / a[i - 1]) : NaN))
function scorePair(rs, rm, L) {
  const lag15 = (k) => {
    const a = [], b = []
    for (let t = L - DAY - k; t < L - k; t++) { if (t < 1) continue; a.push(rs[t]); b.push(rm[t + k]) }
    return corr(a, b)
  }
  const r0 = lag15(0)
  let kb = 0, rb = isFinite(r0.r) ? r0.r : -1
  for (let k = 1; k <= MAXK; k++) { const r = lag15(k).r; if (isFinite(r) && r > rb) { rb = r; kb = k } }
  const k = rb >= 0.15 && rb - (isFinite(r0.r) ? r0.r : 0) >= 0.08 ? kb : 0
  const hourly = (hours) => {
    const a = [], b = []
    for (let h = 0; h < hours; h++) {
      const end = L - 1 - k - h * 4
      let x = 0, y = 0, ok = end - 3 >= 1
      for (let j = 0; j < 4 && ok; j++) {
        const xi = rs[end - j], yi = rm[end - j + k]
        if (!isFinite(xi) || !isFinite(yi)) ok = false
        else { x += xi; y += yi }
      }
      if (ok) { a.push(x); b.push(y) }
    }
    return { a, b, ...corr(a, b) }
  }
  const h24 = hourly(24), h7 = hourly(168)
  if (r0.n < 48 || h24.n < 12) return null
  const c = (x) => (isFinite(x) ? x : 0)
  let ag = 0, n = 0
  for (let i = 0; i < h24.a.length; i++) {
    const x = h24.a[i], y = h24.b[i]
    if (Math.abs(x) < 0.0005 || Math.abs(y) < 0.0005) continue
    n++; if (Math.sign(x) === Math.sign(y)) ag++
  }
  return { score: Math.round(100 * Math.max(0, Math.min(1, 0.6 * c(h24.r) + 0.4 * c(h7.r)))), lag: k * 15, same: n ? ag / n : null }
}
const status = (s) => (s == null ? 'New' : s.score < 20 ? 'Decoupled' : s.lag >= 30 ? 'Lagging' : 'Following')

async function stockPool(mint) {
  const pairs = (await dexToken(mint)).filter((p) => p.baseToken?.address === mint)
  const b = best(pairs)
  return b ? { pool: b.pairAddress, priceUsd: b.priceUsd ? +b.priceUsd : null, change24h: b.priceChange?.h24 ?? null } : null
}

export async function stockLink({ query }) {
  const q = clean(query)
  if (!q) throw new Error('Give a meme (ticker or CA) or a stock (ticker or company).')
  const ql = q.toLowerCase()
  const S = PAIRS.stocks
  // 1) the watched list
  let stockKey = Object.keys(S).find((k) => k.toLowerCase() === ql || k.toLowerCase() + 'x' === ql || S[k].name.toLowerCase() === ql || S[k].mint === q || S[k].name.toLowerCase().startsWith(ql + ' '))
  let memes = []
  if (stockKey) memes = PAIRS.memes.filter((m) => m[0] === stockKey)
  else {
    const m = PAIRS.memes.find((r) => r[1].toLowerCase() === ql || r[2].toLowerCase() === ql || r[3] === q)
    if (m) { stockKey = m[0]; memes = [m] }
  }
  let stock = stockKey ? { ticker: stockKey, ...S[stockKey] } : null
  // 2) anything else: Jupiter for the tokenized stock, DexScreener for memes about it
  if (!stock) {
    const toks = await jupSearch(q)
    const st = toks.find((t) => /xstock|backpack|tokenized/i.test(`${t.name} ${(t.tags || []).join(' ')}`) || /^[A-Z.]{1,6}x$/.test(t.symbol || ''))
    if (!st) throw new Error(`"${q}" isn't on the watch list and no tokenized stock matched on Jupiter. Try a stock ticker like NVDA, or a meme from the list.`)
    const sp = await stockPool(st.id)
    stock = { ticker: (st.symbol || '').replace(/x$/, ''), name: st.name.replace(/\s*xStock$/i, ''), issuer: /xstock/i.test(st.name) ? 'xStocks' : 'other', mint: st.id, pool: sp?.pool }
    const word = stock.name.split(/\s+/)[0]
    const found = byToken(await dexSearch(word)).filter((t) => t.address !== st.id && (t.volume24h || 0) >= PAIRS.gate.vol && (t.liquidity || 0) >= PAIRS.gate.liq)
    memes = found.slice(0, 3).map((t) => [stock.ticker, t.symbol, t.name, t.address, t.pair, 0])
  }
  if (!stock.pool) throw new Error(`No pool found for ${stock.ticker}.`)
  const scored = memes.slice(0, 4)
  const sCandles = await geckoCandles(stock.pool, stock.mint)
  const live = await stockPool(stock.mint).catch(() => null)
  const results = await pool(scored, 2, async (m) => {
    const [, ticker, name, mint, mpool, paired] = m
    const mCandles = await geckoCandles(mpool, mint)
    const end = sCandles.length ? sCandles[sCandles.length - 1][0] : Math.floor(Date.now() / 1000)
    const N = WEEK + MAXK + 2
    const grid = []
    for (let i = N - 1; i >= 0; i--) grid.push(end - i * STEP)
    const gs = onGrid(sCandles, grid), gm = onGrid(mCandles, grid)
    const rs = rets(gs), rm0 = rets(gm)
    const rm = paired ? rm0.map((x, i) => x - rs[i]) : rm0
    const sc = scorePair(rs, rm, grid.length)
    const snap = await dexToken(mint).then((p) => byToken(p.filter((x) => x.baseToken?.address === mint))[0]).catch(() => null)
    return {
      meme: ticker,
      name,
      ca: mint,
      followScore: sc ? sc.score : null,
      lagMinutes: sc ? sc.lag : null,
      sameDirection: sc && sc.same != null ? Math.round(sc.same * 100) : null,
      status: status(sc),
      marketCap: snap?.mcap ?? null,
      volume24h: snap?.volume24h ?? null,
      change24h: snap?.change24h ?? null,
      dexscreener: `https://dexscreener.com/solana/${mpool}`,
    }
  })
  const rows = results.filter((r) => r && !r.error).sort((a, b) => (b.followScore ?? -1) - (a.followScore ?? -1))
  const data = {
    stock: { ticker: stock.ticker, name: stock.name, issuer: stock.issuer, mint: stock.mint, priceUsd: live?.priceUsd ?? null, change24h: live?.change24h ?? null, jupiter: `https://jup.ag/tokens/${stock.mint}` },
    memes: rows,
    method: 'Follow score 0–100 = correlation of the meme\'s hourly moves with the tokenized stock over 24h (60%) and 7 days (40%), on 15-minute candles. Lag = how many minutes later the meme moves, if that fits better. Following ≥ 20 and lag < 30 min; Lagging = lag ≥ 30 min; Decoupled < 20.',
    source: 'Jupiter, DexScreener, GeckoTerminal',
    asOf: new Date().toISOString(),
  }
  const lines = [`${stock.name} (${stock.ticker}, tokenized by ${stock.issuer}) · ${usd(data.stock.priceUsd)} · 24h ${pct(data.stock.change24h)}`]
  if (!rows.length) lines.push('No meme with enough volume follows it right now.')
  rows.forEach((r) =>
    lines.push(`$${r.meme} ${r.ca} · follow score ${r.followScore ?? 'n/a'}/100 · ${r.status}${r.lagMinutes ? ` · lag ${r.lagMinutes} min` : ''}${r.sameDirection != null ? ` · ${r.sameDirection}% same direction` : ''} · MCAP ${usd(r.marketCap)} · 24h ${pct(r.change24h)}`),
  )
  lines.push(`Source: ${data.source}, ${data.asOf}`)
  return { text: lines.join('\n'), data }
}

// ---------- 5. top_holders
const OWNER_LABELS = {
  '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P': 'pump.fun bonding curve',
  pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA: 'PumpSwap pool',
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8': 'Raydium pool',
  CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C: 'Raydium pool',
  CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK: 'Raydium pool',
  LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj: 'LaunchLab curve',
  LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo: 'Meteora pool',
  cpamdpZCGKUy5JxQXB4dcpGPiikHawvSWAd6mEn1sGG: 'Meteora pool',
  dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN: 'Meteora curve',
  whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc: 'Orca pool',
}
const KNOWN_OWNERS = {
  '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1': 'Raydium pool',
  GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL: 'Raydium pool',
  WLHv2UAZm6z4KyaaELi5pjdbJh6RESMva1Rnn8pJVVh: 'Raydium pool',
}

// Keyless fallback when no RPC will serve the holder list: holder count and top-10 share from GeckoTerminal.
async function holdersFromGecko(mint, why) {
  const info = await geckoTokenInfo(mint)
  const h = info?.holders
  const top10 = h?.distribution_percentage?.top_10 != null ? +h.distribution_percentage.top_10 : null
  if (!h || (top10 == null && h.count == null)) throw new Error(`Holder data isn't available for this coin right now (${why}).`)
  const dist = h.distribution_percentage || {}
  const data = {
    ca: mint,
    holderCount: h.count ?? null,
    top10Pct: top10,
    distribution: dist,
    holders: [],
    note: 'Per-wallet list needs a private Solana RPC (Helius); this answer has the holder count and the top-10 share. Buy prices ("who\'s up on you") are coming in MARKUP.',
    source: 'GeckoTerminal',
    asOf: new Date().toISOString(),
  }
  const parts = Object.entries(dist).map(([k, v]) => `${k.replace('_', '–').replace('top–10', 'top 10')}: ${(+v).toFixed(1)}%`)
  const text = [
    `${info.symbol ? '$' + info.symbol + ' · ' : ''}${mint}`,
    `${h.count != null ? `${(+h.count).toLocaleString('en-US')} holders. ` : ''}${top10 != null ? `Top 10 holders own ${top10.toFixed(1)}% of supply.` : ''}`,
    parts.length ? `Distribution: ${parts.join(' · ')}` : '',
    'The wallet-by-wallet list is unavailable right now, so this is the summary.',
    `Source: GeckoTerminal, ${data.asOf}`,
  ].filter(Boolean).join('\n')
  return { text, data }
}

export async function topHolders({ ca, limit = 10 }) {
  const mint = String(ca || '').trim()
  if (!isCa(mint)) throw new Error('Give the coin\'s contract address (CA).')
  try {
    return await topHoldersRpc(mint, limit)
  } catch (e) {
    return holdersFromGecko(mint, e.message)
  }
}

async function topHoldersRpc(mint, limit) {
  const n = Math.max(1, Math.min(20, +limit || 10))
  const [largest, supply] = await Promise.all([rpc('getTokenLargestAccounts', [mint, { commitment: 'confirmed' }]), rpc('getTokenSupply', [mint])])
  const total = +supply.value.uiAmount || +supply.value.amount / 10 ** supply.value.decimals
  const accts = (largest.value || []).slice(0, n)
  const infos = await rpc('getMultipleAccounts', [accts.map((a) => a.address), { encoding: 'jsonParsed' }])
  const owners = (infos.value || []).map((v) => v?.data?.parsed?.info?.owner || null)
  const ownerInfo = await rpc('getMultipleAccounts', [owners.filter(Boolean), { encoding: 'base64', dataSlice: { offset: 0, length: 0 } }])
  const prog = {}
  owners.filter(Boolean).forEach((o, i) => (prog[o] = ownerInfo.value?.[i]?.owner || null))
  const holders = accts.map((a, i) => {
    const owner = owners[i]
    const amount = +a.uiAmount || +a.amount / 10 ** a.decimals
    const p = owner ? prog[owner] : null
    const label = KNOWN_OWNERS[owner] || OWNER_LABELS[p] || (p && p !== '11111111111111111111111111111111' ? 'program account' : 'wallet')
    return { rank: i + 1, owner: owner || a.address, tokenAccount: a.address, amount, pctSupply: total ? +((100 * amount) / total).toFixed(2) : null, label, solscan: `https://solscan.io/account/${owner || a.address}` }
  })
  const wallets = holders.filter((h) => h.label === 'wallet')
  const top10Wallets = wallets.slice(0, 10).reduce((s, h) => s + (h.pctSupply || 0), 0)
  const data = {
    ca: mint,
    supply: total,
    holders,
    top10WalletsPct: +top10Wallets.toFixed(2),
    note: 'Pools and bonding curves are labelled and left out of the wallet total. Buy prices ("who\'s up on you") are coming in MARKUP.',
    source: 'Solana RPC',
    asOf: new Date().toISOString(),
  }
  const lines = [`Top ${holders.length} holders of ${mint} · wallets in this list hold ${share(top10Wallets)} of supply (pools and curves excluded)`]
  holders.forEach((h) => lines.push(`${h.rank}. ${h.owner} · ${share(h.pctSupply, 2)} · ${h.label}`))
  lines.push(`Source: Solana RPC, ${data.asOf}`)
  return { text: lines.join('\n'), data }
}

export const TOOLS = {
  coin_snapshot: coinSnapshot,
  find_copies: findCopies,
  check_payouts: checkPayouts,
  stock_link: stockLink,
  top_holders: topHolders,
}
