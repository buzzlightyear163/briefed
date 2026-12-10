import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Check } from 'lucide-react'
import { CeramicMark } from './Brand'
import { CopiesViz, HoldersViz, PayoutsViz, SnapshotViz, StockViz } from '../components/home/ToolCards'
import '../styles/video.css'

/**
 * Launch video, 1920×1080. Every frame is a pure function of t (seconds),
 * so the renderer can call window.renderAt(t) frame by frame.
 * Numbers in the Claude scene are a real find_copies answer for $TWO.
 */

export const DURATION = 20.5

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const outBack = (x: number) => {
  const c = 1.5
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}
/** fade in over [a,b], out over [c,d] */
const vis = (t: number, a: number, b: number, c = 1e9, d = 1e9) => outCubic(seg(t, a, b)) * (1 - inOut(seg(t, c, d)))
const lerp = (a: number, b: number, x: number) => a + (b - a) * x

const TABS = ['Chart', 'Holders', 'Dev wallet', 'Bundles', 'Fee wallet', 'Copies?', 'Liquidity', 'Socials', 'Top traders', 'Solscan']

function Background({ t }: { t: number }) {
  const d = (f: number, amp: number) => Math.sin(t * f) * amp
  return (
    <div className="v-bg">
      <i className="v-blob b1" style={{ transform: `translate(${d(0.31, 60)}px, ${d(0.23, 40)}px)` }} />
      <i className="v-blob b2" style={{ transform: `translate(${d(0.27, -70)}px, ${d(0.35, 30)}px)` }} />
      <i className="v-blob b3" style={{ transform: `translate(${d(0.19, 50)}px, ${d(0.29, -40)}px)` }} />
      <i className="v-horizon" style={{ transform: `translateY(${lerp(30, -10, seg(t, 0, DURATION))}px)` }} />
      <i className="v-vignette" />
    </div>
  )
}

/* ---------- 1. ten tabs */
function Tabs({ t }: { t: number }) {
  const shown = Math.max(1, TABS.filter((_, i) => t >= (i === 0 ? -1 : 0.2 + i * 0.16)).length)
  const collapse = inOut(seg(t, 2.55, 3.15))
  const titleO = 1 - inOut(seg(t, 2.7, 3.1))
  const strike = outCubic(seg(t, 2.25, 2.6))
  if (t > 3.3) return null
  return (
    <div className="v-layer">
      <div className="v-s1-head" style={{ opacity: titleO }}>
        <h2 className="v-h">
          <span className="v-strike-wrap">
            Researching one coin
            <i className="v-strike" style={{ transform: `scaleX(${strike})` }} />
          </span>
        </h2>
        <span className="v-count">
          <b>{shown}</b> {shown === 1 ? 'tab' : 'tabs'} open
        </span>
      </div>
      {TABS.map((label, i) => {
        const a = i === 0 ? -1 : 0.05 + i * 0.16
        const p = outBack(seg(t, a, a + 0.32))
        const o = outCubic(seg(t, a, a + 0.18)) * (1 - collapse)
        const x = 430 + i * 58
        const y = 372 + i * 30
        const cx = 960 - 330
        const cy = 640 - 180
        const tx = lerp(x, cx, collapse)
        const ty = lerp(y, cy, collapse)
        const s = lerp(0.9 + 0.1 * p, 0.6, collapse)
        return (
          <div
            key={label}
            className="v-win glass"
            style={{ left: 0, top: 0, opacity: o, transform: `translate(${tx}px, ${ty + (1 - p) * 26}px) scale(${s})`, zIndex: i }}
          >
            <div className="v-win-bar">
              <i />
              <i />
              <i />
              <span className="v-win-tab">{label}</span>
            </div>
            <div className="v-win-body">
              <span style={{ width: '62%' }} />
              <span style={{ width: '84%' }} />
              <span style={{ width: '48%' }} />
              <div className="v-win-chart">
                <svg viewBox="0 0 300 80" preserveAspectRatio="none">
                  <path d={`M0 ${60 - (i % 3) * 8} L40 ${52 + (i % 4) * 4} L80 ${58 - (i % 2) * 14} L120 40 L160 ${46 + (i % 3) * 6} L200 26 L240 ${34 - (i % 2) * 8} L300 ${14 + (i % 4) * 5}`} />
                </svg>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- 2 + 3. one question, then the Claude session */
const ASK = "Who's draining $TWO?"

function Session({ t }: { t: number }) {
  if (t < 2.9 || t > 13.1) return null
  // "Or one question." — big in the middle, then it moves up and becomes the caption
  const qIn = vis(t, 3.0, 3.6)
  const lift = inOut(seg(t, 4.7, 5.5))
  const capOut = 1 - inOut(seg(t, 12.2, 12.7))
  const qScale = lerp(1, 0.46, lift)
  const qY = lerp(560, 42, lift)

  const markO = vis(t, 3.25, 3.9) * (1 - inOut(seg(t, 4.5, 5.0)))
  const markS = lerp(0.82, 1, outCubic(seg(t, 3.25, 4.2)))

  const panelIn = outCubic(seg(t, 5.0, 5.8))
  const panelOut = inOut(seg(t, 12.2, 12.8))
  const panelO = panelIn * (1 - panelOut)
  const panelY = lerp(70, 0, panelIn) - panelOut * 30
  const push = lerp(0.965, 1.0, inOut(seg(t, 5.0, 12.2))) * lerp(1, 0.94, panelOut)

  // composer typing, then sent
  const typed = Math.floor(ASK.length * seg(t, 5.7, 6.55))
  const sent = t >= 6.75
  const caret = !sent && Math.floor(t * 2.6) % 2 === 0
  const bubble = outBack(seg(t, 6.75, 7.1))
  const tool = outCubic(seg(t, 7.2, 7.5))
  const done = t >= 8.45
  const lead = outCubic(seg(t, 8.65, 9.05))
  const tiles = [0, 1, 2].map((i) => outCubic(seg(t, 9.15 + i * 0.12, 9.5 + i * 0.12)))
  const splitIn = outCubic(seg(t, 9.75, 10.05))
  const fill = inOut(seg(t, 10.0, 10.9))
  const spin = t * 540

  return (
    <div className="v-layer">
      <div className="v-q" style={{ opacity: qIn * capOut, transform: `translate(-50%, ${qY}px) scale(${qScale})` }}>
        Or one question.
      </div>
      <div className="v-q-mark" style={{ opacity: markO, transform: `translate(-50%, 0) scale(${markS})` }}>
        <CeramicMark size={190} tone="glass" />
      </div>

      <div className="v-panel glass" style={{ opacity: panelO, transform: `translate(-50%, ${panelY}px) scale(${push})` }}>
        <div className="v-panel-head">
          <span className="v-panel-title">New chat</span>
          <span className="v-conn">
            <i className="v-dot" /> BRIEFED <em>connected</em>
          </span>
        </div>

        <div className="v-thread">
          <div className="v-bubble" style={{ opacity: bubble ? 1 : 0, transform: `scale(${0.9 + 0.1 * bubble})` }}>
            {ASK}
          </div>

          <div className="v-tool" style={{ opacity: tool, transform: `translateY(${(1 - tool) * 12}px)` }}>
            {done ? <Check size={22} className="v-ok" /> : <i className="v-spin" style={{ transform: `rotate(${spin}deg)` }} />}
            <span className="v-tool-name">
              BRIEFED <span className="v-sep">·</span> <code>find_copies</code>
            </span>
            <span className="v-args">query: "TWO"</span>
            <span className={`v-state ${done ? 'done' : ''}`}>{done ? 'Completed' : 'Running'}</span>
          </div>

          <p className="v-lead" style={{ opacity: lead, transform: `translateY(${(1 - lead) * 12}px)` }}>
            There are <b>4 copies</b> of $TWO trading. Together they take <b>8.5%</b> of today’s volume. The original keeps 91.5%.
          </p>

          <div className="v-tiles">
            {[
              ['4', 'Copies trading'],
              ['8.5%', 'Volume drained'],
              ['28h', 'Original’s age'],
            ].map(([v, l], i) => (
              <div key={l} className="v-tile" style={{ opacity: tiles[i], transform: `translateY(${(1 - tiles[i]) * 16}px)` }}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>

          <div className="v-split" style={{ opacity: splitIn }}>
            <div className="v-split-head">
              <span>Share of today’s $TWO volume</span>
              <span className="v-split-r">24h · DexScreener</span>
            </div>
            <div className="v-bar">
              <i className="s a" style={{ flexBasis: `${91.5 * fill}%` }} />
              <i className="s b" style={{ flexBasis: `${8.1 * fill}%` }} />
              <i className="s dim" style={{ flexBasis: `${0.4 * fill}%` }} />
            </div>
            <div className="v-keys">
              <span>
                <i className="k a" /> Original <em>91.5%</em>
              </span>
              <span>
                <i className="k b" /> Copy 1 <em>8.1%</em>
              </span>
              <span>
                <i className="k dim" /> 3 more <em>0.4%</em>
              </span>
            </div>
          </div>

        </div>

        <div className="v-composer">
          <span className={sent ? 'ph' : ''}>
            {sent ? 'Reply to Claude…' : ASK.slice(0, typed)}
            {caret && <i className="v-caret" />}
          </span>
          <i className="v-send" />
        </div>
      </div>
    </div>
  )
}

/* ---------- 4. five tools */
const CARDS = [
  { name: 'find_copies', title: 'Original or copy?', Viz: CopiesViz },
  { name: 'check_payouts', title: 'Does it really pay?', Viz: PayoutsViz },
  { name: 'stock_link', title: 'Does it follow the stock?', Viz: StockViz },
  { name: 'top_holders', title: 'Who holds it?', Viz: HoldersViz },
  { name: 'coin_snapshot', title: 'The quick read.', Viz: SnapshotViz },
]

function Toolkit({ t }: { t: number }) {
  if (t < 12.3 || t > 17.2) return null
  const out = inOut(seg(t, 16.2, 16.8))
  const head = vis(t, 12.55, 13.1)
  const strip = vis(t, 14.6, 15.1)
  return (
    <div className="v-layer" style={{ opacity: 1 - out, transform: `scale(${lerp(1, 1.04, out)})` }}>
      <h2 className="v-h v-tk-h" style={{ opacity: head, transform: `translateY(${(1 - head) * 24}px)` }}>
        Five tools. <span className="v-dim">One link.</span>
      </h2>
      <div className="v-cards">
        {CARDS.map(({ name, title, Viz }, i) => {
          const p = outCubic(seg(t, 12.8 + i * 0.13, 13.35 + i * 0.13))
          return (
            <div key={name} className="v-card glass" style={{ opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
              <div className="v-card-viz">
                <Viz />
              </div>
              <code>{name}</code>
              <b>{title}</b>
            </div>
          )
        })}
      </div>
      <div className="v-strip" style={{ opacity: strip, transform: `translate(-50%, ${(1 - strip) * 14}px)` }}>
        <span>Add one link to Claude</span>
        <i />
        <span>Free</span>
        <i />
        <span>No key</span>
        <i />
        <span>Read-only</span>
      </div>
    </div>
  )
}

/* ---------- 5. end card */
function EndCard({ t }: { t: number }) {
  if (t < 16.4) return null
  const m = outCubic(seg(t, 16.75, 17.7))
  const title = vis(t, 17.05, 17.75)
  const pills = vis(t, 17.6, 18.2)
  const drift = lerp(1, 1.035, seg(t, 16.5, DURATION))
  return (
    <div className="v-layer v-end" style={{ transform: `scale(${drift})` }}>
      <div className="v-end-mark" style={{ opacity: m, transform: `translate(-50%, ${(1 - m) * 30}px) scale(${0.86 + 0.14 * m})` }}>
        <CeramicMark size={250} tone="glass" />
      </div>
      <h1 className="v-end-title" style={{ opacity: title, transform: `translate(-50%, ${(1 - title) * 22}px)` }}>
        Your AI,
        <br />
        <span>briefed on the trenches.</span>
      </h1>
      <div className="v-end-pills" style={{ opacity: pills, transform: `translate(-50%, ${(1 - pills) * 14}px)` }}>
        <span className="v-live">
          <i className="v-dot" /> Live on pump.fun
        </span>
        <span className="v-tick">$BRIEFED</span>
      </div>
    </div>
  )
}

export default function BrandVideo() {
  const [t, setT] = useState(() => {
    const q = new URLSearchParams(location.search).get('t')
    return q ? Number(q) : 0
  })

  useEffect(() => {
    const w = window as unknown as { renderAt: (t: number) => Promise<void>; DURATION: number }
    w.DURATION = DURATION
    w.renderAt = (next: number) =>
      new Promise<void>((resolve) => {
        flushSync(() => setT(next))
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      })
    // ?play plays it in real time in the browser
    if (new URLSearchParams(location.search).has('play')) {
      const start = performance.now()
      let raf = 0
      const tick = () => {
        setT(((performance.now() - start) / 1000) % DURATION)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="vid">
      <Background t={t} />
      <Tabs t={t} />
      <Session t={t} />
      <Toolkit t={t} />
      <EndCard t={t} />
    </div>
  )
}
