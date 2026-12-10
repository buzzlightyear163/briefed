// Unlisted render page for coin graphics: /brand/<kind>. Screenshotted at exact sizes.
import { useParams } from 'react-router-dom'
import { Check, Database, MessageSquare } from 'lucide-react'
import { Glyph, Logo } from '../components/Logo'
import { Rich } from '../components/chat/SceneThread'
import { sceneOf } from '../data/scenes'

const SIZES: Record<string, [number, number]> = {
  'pfp-a': [1000, 1000],
  'pfp-b': [1000, 1000],
  'pfp-c': [1000, 1000],
  banner: [1500, 500],
  launch: [1600, 900],
  og: [1200, 630],
}

/** The B glyph with a glossy ceramic finish. tone: white | petrol | glass */
export function CeramicMark({ size, tone }: { size: number; tone: 'white' | 'petrol' | 'glass' }) {
  const id = `c${tone}`
  const fill = tone === 'white' ? 'url(#gw)' : tone === 'petrol' ? 'url(#gp)' : 'url(#gg)'
  return (
    <svg viewBox="0 0 1000 1000" width={size} height={size} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="gw" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#eef5f6" />
          <stop offset="1" stopColor="#cfdfe2" />
        </linearGradient>
        <linearGradient id="gp" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#3a8fa0" />
          <stop offset="0.55" stopColor="#1e5a66" />
          <stop offset="1" stopColor="#123a43" />
        </linearGradient>
        <linearGradient id="gg" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#d9fbff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#8fdbe3" stopOpacity="0.75" />
          <stop offset="1" stopColor="#3aa5b3" stopOpacity="0.7" />
        </linearGradient>
        <filter id={`f${id}`} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="17" result="b" />
          <feSpecularLighting in="b" surfaceScale="11" specularConstant={tone === 'petrol' ? 0.9 : 1.05} specularExponent="26" lightingColor="#ffffff" result="s">
            <feDistantLight azimuth="235" elevation="50" />
          </feSpecularLighting>
          <feGaussianBlur in="s" stdDeviation="4.5" result="sb" />
          <feComposite in="sb" in2="SourceAlpha" operator="in" result="s2" />
          <feDiffuseLighting in="b" surfaceScale="7" diffuseConstant="1.05" lightingColor="#ffffff" result="d">
            <feDistantLight azimuth="235" elevation="58" />
          </feDiffuseLighting>
          <feGaussianBlur in="d" stdDeviation="7" result="db" />
          <feComposite in="db" in2="SourceAlpha" operator="in" result="d2" />
          <feBlend in="SourceGraphic" in2="d2" mode="multiply" result="sh" />
          <feComposite in="s2" in2="sh" operator="arithmetic" k1="0" k2={tone === 'glass' ? 0.75 : 0.62} k3="1" k4="0" />
        </filter>
        <filter id={`sh${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="26" stdDeviation="30" floodColor={tone === 'white' ? '#06323a' : '#000'} floodOpacity={tone === 'white' ? 0.45 : 0.55} />
        </filter>
      </defs>
      <g filter={`url(#sh${id})`}>
        <g filter={`url(#f${id})`}>
          <g transform="translate(36 0) scale(14.5)">
            <Glyph id={`g${id}`} color={fill} />
          </g>
        </g>
      </g>
    </svg>
  )
}

function Aurora({ bright = false }: { bright?: boolean }) {
  return (
    <div className="aurora" aria-hidden="true" style={bright ? { opacity: 1 } : undefined}>
      <i className="a1" />
      <i className="a2" />
      <i className="a3" />
      <i className="horizon" />
    </div>
  )
}

/** A static, finished session panel (phase 6) for the banner and launch image. */
function StillSession({ id, compact = false }: { id: string; compact?: boolean }) {
  const s = sceneOf(id)
  return (
    <div className="glass session brand-session">
      <div className="session-head">
        <span className="session-title">
          <MessageSquare size={15} /> Claude
        </span>
        <span className="glass-tag">BRIEFED connected</span>
      </div>
      <div className="session-body" style={{ height: 'auto' }}>
        <p className="session-q">{s.ask}</p>
        <div className="session-tool st on">
          <Check size={14} className="ok" />
          <span className="session-tool-name">
            <b>BRIEFED</b>
            <span className="dot">·</span>
            <code>{s.tool}</code>
          </span>
          <span className="session-state done">Completed · {s.ms} ms</span>
        </div>
        <p className="session-lead st on">
          <Rich text={s.short} />
        </p>
        <div className="stat-tiles st on">
          {s.stats.map((t) => (
            <div key={t.l} className="stat-tile">
              <b>{t.v}</b>
              <span>{t.l}</span>
            </div>
          ))}
        </div>
        {!compact && (
          <div className="vsplit st on">
            <div className="vsplit-head">
              <span>{s.split.label}</span>
              <span>{s.split.right}</span>
            </div>
            <div className="vsplit-bar">
              {s.split.segs.map((g) => (
                <i key={g.name} className={`seg ${g.tone}`} style={{ flexBasis: `${g.pct}%` }} />
              ))}
            </div>
          </div>
        )}
      </div>
      {!compact && (
        <div className="session-foot">
          <Database size={13} /> DexScreener · live
        </div>
      )}
    </div>
  )
}

export default function Brand() {
  const { kind = 'pfp-a' } = useParams()
  const [w, h] = SIZES[kind] ?? SIZES['pfp-a']
  return (
    <div className={`brand brand-${kind}`} style={{ width: w, height: h }}>
      {kind === 'pfp-a' && (
        <div className="pfp pfp-a">
          <CeramicMark size={820} tone="white" />
        </div>
      )}
      {kind === 'pfp-b' && (
        <div className="pfp pfp-b">
          <Aurora />
          <CeramicMark size={820} tone="glass" />
        </div>
      )}
      {kind === 'pfp-c' && (
        <div className="pfp pfp-c">
          <CeramicMark size={820} tone="petrol" />
        </div>
      )}
      {kind === 'banner' && (
        <div className="glass-hero bn">
          <Aurora />
          <div className="bn-copy">
            <span className="glass-pill">Claude connector · 5 live Solana tools</span>
            <h1 className="gh-title">
              Your AI,
              <br />
              <em>briefed on the trenches.</em>
            </h1>
          </div>
          <div className="bn-panel">
            <StillSession id="copies" compact />
          </div>
        </div>
      )}
      {(kind === 'launch' || kind === 'og') && (
        <div className={`glass-hero ln ${kind}`}>
          <Aurora />
          <div className="ln-copy">
            <div className="ln-top">
              <Logo size={kind === 'og' ? 44 : 54} />
              <span className="ln-word">briefed</span>
              <span className="ln-live">
                <i /> Live
              </span>
            </div>
            <h1 className="gh-title">
              Your AI,
              <br />
              <em>briefed on the trenches.</em>
            </h1>
            <p className="gh-lede">One link gives Claude five live Solana tools: copies, payouts, stock memes, holders and snapshots.</p>
            <div className="ln-tools">
              {['find_copies', 'check_payouts', 'stock_link', 'top_holders', 'coin_snapshot'].map((t) => (
                <span key={t} className="glass-chip">
                  <code>{t}</code>
                </span>
              ))}
            </div>
          </div>
          <div className="ln-panel">
            <StillSession id="copies" />
          </div>
        </div>
      )}
    </div>
  )
}
