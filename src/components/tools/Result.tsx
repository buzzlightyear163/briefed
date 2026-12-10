// Renders a live tool result (the `data` the API returns) as tiles and rows.
import { ExternalLink } from 'lucide-react'
import type { ToolName } from '../../data/scenes'

/* eslint-disable @typescript-eslint/no-explicit-any */
type D = any

const usd = (n: number | null | undefined) => {
  if (n == null || !isFinite(n)) return 'n/a'
  const a = Math.abs(n)
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  if (a >= 1) return `$${n.toFixed(2)}`
  return n === 0 ? '$0' : `$${n.toPrecision(3)}`
}
const pct = (n: number | null | undefined) => (n == null || !isFinite(n) ? 'n/a' : `${n > 0 ? '+' : ''}${n.toFixed(1)}%`)
const short = (a?: string) => (a && a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a || '')
const ago = (ms: number | null | undefined) => {
  if (ms == null) return 'n/a'
  const m = ms / 60000
  if (m < 60) return `${Math.round(m)}m`
  const h = m / 60
  if (h < 48) return `${Math.round(h)}h`
  const d = h / 24
  return d < 60 ? `${Math.round(d)}d` : `${Math.round(d / 30)}mo`
}

function Tiles({ items }: { items: [string, string][] }) {
  return (
    <div className="res-tiles">
      {items.map(([v, l]) => (
        <div key={l} className="stat-tile">
          <b>{v}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

function Row({ l, sub, v, bar, href, tone }: { l: string; sub?: string; v: string; bar?: number; href?: string; tone?: string }) {
  return (
    <li className={`ai-r ${tone ?? ''}`}>
      <span className="ai-r-l">
        <b>{l}</b>
        {sub && <small>{sub}</small>}
      </span>
      <span className="ai-r-v">
        {v}
        {href && (
          <a href={href} target="_blank" rel="noreferrer" className="res-link" aria-label="Open">
            <ExternalLink size={13} />
          </a>
        )}
      </span>
      {bar != null && (
        <span className="ai-r-bar" aria-hidden="true">
          <i style={{ width: `${Math.max(1, Math.min(100, bar))}%` }} />
        </span>
      )}
    </li>
  )
}

export function Result({ tool, data }: { tool: ToolName; data: D }) {
  if (tool === 'coin_snapshot') {
    return (
      <>
        <p className="res-head">
          <b>${data.symbol}</b> {data.name} <code>{short(data.ca)}</code>
          {data.onCurve && <span className="coming-tag">On the curve</span>}
        </p>
        <Tiles
          items={[
            [usd(data.priceUsd), 'Price'],
            [usd(data.marketCap), 'Market cap'],
            [usd(data.volume24h), '24h volume'],
            [usd(data.liquidity), 'Liquidity'],
            [ago(data.ageMs), 'Age'],
            [pct(data.change?.h24), '24h change'],
          ]}
        />
        <ul className="ai-rows on">
          <Row l="Buys / sells" sub="24h" v={`${data.txns24h?.buys ?? '?'} / ${data.txns24h?.sells ?? '?'}`} />
          <Row l="Change" sub="5m · 1h · 6h" v={`${pct(data.change?.m5)} · ${pct(data.change?.h1)} · ${pct(data.change?.h6)}`} />
          <Row l="Main pool" sub={`${data.pools} pool(s)`} v={data.mainPool?.dex ?? 'n/a'} href={data.links?.dexscreener} />
        </ul>
      </>
    )
  }
  if (tool === 'find_copies') {
    const all = [data.original, ...(data.copies || [])]
    return (
      <>
        <Tiles
          items={[
            [String(data.copyCount), 'Copies found'],
            [String(data.activeCopies ?? data.copyCount), 'Trading today'],
            [`${data.drainedPct}%`, 'Volume drained'],
          ]}
        />
        {data.youGaveACopy && <p className="res-warn">The CA you gave is not the original. It came later.</p>}
        <ul className="ai-rows on">
          {all.slice(0, 9).map((c: D, i: number) => (
            <Row
              key={c.ca}
              l={`$${c.symbol}`}
              sub={`${short(c.ca)} · ${c.age} old · ${usd(c.volume24h)} vol`}
              v={c.dead ? 'dead' : `${c.drainPct}%`}
              bar={c.drainPct}
              href={c.dexscreener}
              tone={i === 0 ? 'orig' : c.dead ? 'dim' : ''}
            />
          ))}
        </ul>
        {all.length > 9 && <p className="res-more">+{all.length - 9} more in the raw data.</p>}
      </>
    )
  }
  if (tool === 'check_payouts') {
    const good = /PAYS AS/.test(data.verdict)
    const bad = /NOT PAYING|LATE/.test(data.verdict)
    return (
      <>
        <p className={`res-verdict ${good ? 'ok' : bad ? 'bad' : ''}`}>{data.verdict}</p>
        <p className="res-why">{data.why}</p>
        <Tiles
          items={[
            [String(data.payouts), 'Payouts'],
            [`${data.paidSol} SOL`, `To ${data.recipients} wallets`],
            [data.lastPayoutAgo ?? 'n/a', 'Since last payout'],
            [data.typicalGap ?? 'n/a', 'Typical gap'],
            [data.paidVsReceivedPct != null ? `${data.paidVsReceivedPct}%` : 'n/a', 'Paid vs received'],
            [String(data.swapsOrBuybacks), 'Swaps / buybacks'],
          ]}
        />
        {data.recent?.length > 0 && (
          <ul className="ai-rows on">
            {data.recent.map((r: D) => (
              <Row key={r.solscan} l={`${r.ago} ago`} sub={`${r.recipients} wallet(s)`} v={`${r.sol} SOL`} href={r.solscan} tone="ok" />
            ))}
          </ul>
        )}
        <p className="res-more">
          Window: last {data.window?.transactions} transactions, {data.window?.span}.
        </p>
      </>
    )
  }
  if (tool === 'stock_link') {
    return (
      <>
        <p className="res-head">
          <b>{data.stock?.name}</b> {data.stock?.ticker} · tokenized by {data.stock?.issuer} · {usd(data.stock?.priceUsd)}{' '}
          <span className={data.stock?.change24h >= 0 ? 'up' : 'down'}>{pct(data.stock?.change24h)}</span>
        </p>
        {data.memes?.length ? (
          <ul className="ai-rows on">
            {data.memes.map((m: D) => (
              <Row
                key={m.ca}
                l={`$${m.meme}`}
                sub={`${m.status}${m.lagMinutes ? ` · ${m.lagMinutes} min lag` : ''}${m.sameDirection != null ? ` · ${m.sameDirection}% same way` : ''} · ${usd(m.marketCap)}`}
                v={m.followScore != null ? `${m.followScore}/100` : 'new'}
                bar={m.followScore ?? 0}
                href={m.dexscreener}
                tone={m.status === 'Following' ? 'ok' : m.status === 'Lagging' ? 'warn' : 'dim'}
              />
            ))}
          </ul>
        ) : (
          <p className="res-why">No meme with enough volume follows it right now.</p>
        )}
      </>
    )
  }
  if (tool === 'top_holders') {
    if (data.holders?.length) {
      return (
        <>
          <Tiles items={[[`${data.top10WalletsPct}%`, 'Top 10 wallets'], [String(data.holders.length), 'Shown']]} />
          <ul className="ai-rows on">
            {data.holders.map((h: D) => (
              <Row key={h.tokenAccount} l={`#${h.rank} ${short(h.owner)}`} sub={h.label} v={`${h.pctSupply}%`} bar={h.pctSupply * 4} href={h.solscan} tone={h.label === 'wallet' ? '' : 'dim'} />
            ))}
          </ul>
        </>
      )
    }
    const dist = Object.entries(data.distribution || {}) as [string, string][]
    return (
      <>
        <Tiles
          items={[
            [data.holderCount != null ? Number(data.holderCount).toLocaleString('en-US') : 'n/a', 'Holders'],
            [data.top10Pct != null ? `${data.top10Pct.toFixed(1)}%` : 'n/a', 'Top 10 own'],
          ]}
        />
        <ul className="ai-rows on">
          {dist.map(([k, v]) => (
            <Row key={k} l={k === 'top_10' ? 'Top 10' : k === 'rest' ? 'Everyone else' : k.replace('_', ' to ')} v={`${(+v).toFixed(1)}%`} bar={+v} />
          ))}
        </ul>
        <p className="res-more">Summary mode: the wallet-by-wallet list isn’t available right now.</p>
      </>
    )
  }
  return null
}
