import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, type Variants } from 'motion/react'
import { ArrowUp, ArrowUpRight, Play, Sparkles } from 'lucide-react'
import { CaButton } from '../CaButton'
import { Ico } from '../Ico'
import { Logo } from '../Logo'
import { McpUrl } from '../McpUrl'
import { SceneThread, useScenePhase } from '../chat/SceneThread'
import { SCENES, sceneOf } from '../../data/scenes'
import { SOURCES, prefersReducedMotion } from '../../lib/site'

const ease = [0.22, 0.8, 0.24, 1] as const
export const fadeUp: Variants = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } }
export const stagger = (gap = 0.07, delay = 0): Variants => ({ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } })

export const TOOL_GLYPH: Record<string, number> = {
  copies: 19,
  payouts: 38,
  stock: 28,
  snapshot: 46,
  holders: 29,
}
export const GLYPH_BY_TOOL: Record<string, number> = {
  find_copies: 19,
  check_payouts: 38,
  stock_link: 28,
  coin_snapshot: 46,
  top_holders: 29,
}

const ASKS = [
  "Who's draining $TWO?",
  'Are there copies of this CA?',
  'Does this coin really pay holders?',
  'Which memes follow Nvidia?',
  'Who holds the most of this coin?',
]

/** Rotating, typed placeholder. */
function useTypedPlaceholder(active: boolean) {
  const [st, setSt] = useState({ i: 0, n: 0 })
  const current = ASKS[st.i]
  useEffect(() => {
    if (!active) return
    const reduce = prefersReducedMotion()
    const full = st.n >= current.length
    const next = (st.i + 1) % ASKS.length
    const t = setTimeout(
      () => setSt(full ? { i: next, n: reduce ? ASKS[next].length : 0 } : { i: st.i, n: reduce ? current.length : st.n + 1 }),
      full ? (reduce ? 3200 : 2000) : reduce ? 0 : 38,
    )
    return () => clearTimeout(t)
  }, [active, st, current.length])
  return current.slice(0, st.n)
}

const matchScene = (q: string) => {
  const s = q.toLowerCase()
  if (/cop(y|ies)|drain|clone|original/.test(s)) return 'copies'
  if (/pay|payout|fee wallet|holders every/.test(s)) return 'payouts'
  if (/stock|nvidia|nvda|tesla|follow|apple|spacex/.test(s)) return 'stock'
  if (/holder|holds|whale/.test(s)) return 'holders'
  if (/snapshot|price|mcap|market cap|volume/.test(s)) return 'snapshot'
  return null
}

export function Hero() {
  const [sceneId, setSceneId] = useState(SCENES[0].id)
  const [run, setRun] = useState(0)
  const [auto, setAuto] = useState(true)
  const [custom, setCustom] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const ta = useRef<HTMLTextAreaElement>(null)
  const scene = sceneOf(sceneId)
  const phase = useScenePhase(`${sceneId}-${run}`, !custom)
  const placeholder = useTypedPlaceholder(!input)

  // Autoplay through the five scenes until someone takes over.
  useEffect(() => {
    if (!auto || custom || prefersReducedMotion()) return
    const t = setTimeout(() => {
      const i = SCENES.findIndex((s) => s.id === sceneId)
      setSceneId(SCENES[(i + 1) % SCENES.length].id)
      setRun((r) => r + 1)
    }, 9800)
    return () => clearTimeout(t)
  }, [auto, custom, sceneId, run])

  const play = (id: string) => {
    setAuto(false)
    setCustom(null)
    setSceneId(id)
    setRun((r) => r + 1)
  }

  const send = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    setInput('')
    const hit = matchScene(text)
    if (hit && text.length < 90) return play(hit)
    setAuto(false)
    setCustom(text)
  }

  return (
    <motion.section className="wrap hero-chat brief-hero" initial="hidden" animate="show" variants={stagger(0.09, 0.05)}>
      <motion.span className="hero-eyebrow" variants={fadeUp}>
        <Logo size={22} className="flex-none" /> One MCP server for the trenches
      </motion.span>
      <motion.h1 className="hero-title" variants={fadeUp}>
        Your AI,
        <br />
        <em>briefed on the trenches.</em>
      </motion.h1>
      <motion.div className="mt-6" variants={fadeUp}>
        <CaButton />
      </motion.div>
      <motion.div className="composer has-thread" variants={fadeUp}>
        <div className="thread-head">
          <span className="flex items-center gap-2 text-[13px] font-medium text-muted">
            <span className="live-dot" aria-hidden="true" />
            Claude<span className="text-faint">+</span>
            <span>
              BRIEFED<span className="max-[480px]:hidden"> connected</span>
            </span>
            <span className="example-tag">Example</span>
          </span>
          <Link to="/tools" className="thread-btn">
            <Play size={12} />
            <span className="max-[480px]:hidden">Run the tools live</span>
            <span className="min-[481px]:hidden">Live</span>
          </Link>
        </div>
        <div className="thread brief-thread" aria-live="polite">
          {custom ? (
            <>
              <p className="bubble">{custom}</p>
              <div className="ai-row rise">
                <span className="ai-avatar" aria-hidden="true">
                  <Sparkles size={15} />
                </span>
                <div className="ai-body">
                  <p className="ai-lead">
                    This chat is a scripted example. A live AI chat on the site is <span className="coming-tag">coming</span>. Today you ask it in{' '}
                    <strong>your own Claude</strong>: add BRIEFED as a custom connector and ask anything about the trenches.
                  </p>
                  <p className="ai-after">
                    <Link to="/developers#add" className="text-accent underline-offset-2 hover:underline">
                      Add to Claude
                    </Link>{' '}
                    or{' '}
                    <Link to="/tools" className="text-accent underline-offset-2 hover:underline">
                      run the tools live
                    </Link>
                    , no AI needed.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <SceneThread key={`${sceneId}-${run}`} scene={scene} phase={phase} />
          )}
        </div>
        <form
          className="composer-form"
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <label htmlFor="hero-ask" className="sr-only">
            Ask about the trenches
          </label>
          <textarea
            id="hero-ask"
            ref={ta}
            rows={1}
            value={input}
            placeholder={placeholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send(input)
              }
            }}
          />
          <div className="composer-bar">
            <button type="submit" className="send" aria-label="Send" disabled={!input.trim()}>
              <ArrowUp size={18} />
            </button>
          </div>
        </form>
      </motion.div>
      <motion.ul className="hero-chips" aria-label="Play an example" variants={fadeUp}>
        {SCENES.map((s) => (
          <li key={s.id}>
            <button type="button" className={`hero-chip ${!custom && s.id === sceneId ? 'on' : ''}`} onClick={() => play(s.id)} aria-pressed={!custom && s.id === sceneId}>
              <Ico k={TOOL_GLYPH[s.id]} size={16} /> {s.chip}
            </button>
          </li>
        ))}
      </motion.ul>
      <motion.div className="hero-add" variants={fadeUp}>
        <Link to="/developers#add" className="add-btn">
          Add to Claude <ArrowUpRight size={16} />
        </Link>
        <McpUrl />
      </motion.div>
      <motion.ul className="hero-meta" variants={fadeUp}>
        <li>Free</li>
        <li>No key</li>
        <li>Read-only, never touches your wallet</li>
      </motion.ul>
      <motion.div className="makers sources" variants={fadeUp}>
        <span>Data from</span>
        <ul>
          {SOURCES.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </motion.div>
    </motion.section>
  )
}
