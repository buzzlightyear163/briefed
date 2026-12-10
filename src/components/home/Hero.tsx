import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, type Variants } from 'motion/react'
import { ArrowRight, ArrowUpRight, Check, Play } from 'lucide-react'
import { CaButton } from '../CaButton'
import { Ico } from '../Ico'
import { Logo } from '../Logo'
import { McpUrl } from '../McpUrl'
import { SceneThread, useScenePhase } from '../chat/SceneThread'
import { SCENES, sceneOf } from '../../data/scenes'
import { prefersReducedMotion } from '../../lib/site'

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

const TABS = ['DexScreener', 'Solscan', 'Jupiter', 'GeckoTerminal', 'Helius']

export function Hero() {
  const [sceneId, setSceneId] = useState(SCENES[0].id)
  const [run, setRun] = useState(0)
  const [auto, setAuto] = useState(true)
  const scene = sceneOf(sceneId)
  const phase = useScenePhase(`${sceneId}-${run}`, true)

  // Autoplay through the five scenes until someone picks one.
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return
    const t = setTimeout(() => {
      const i = SCENES.findIndex((s) => s.id === sceneId)
      setSceneId(SCENES[(i + 1) % SCENES.length].id)
      setRun((r) => r + 1)
    }, 9800)
    return () => clearTimeout(t)
  }, [auto, sceneId, run])

  const play = (id: string) => {
    setAuto(false)
    setSceneId(id)
    setRun((r) => r + 1)
  }

  return (
    <motion.section className="wrap hero-chat brief-hero" initial="hidden" animate="show" variants={stagger(0.08, 0.05)}>
      <motion.span className="hero-eyebrow" variants={fadeUp}>
        <Logo size={22} className="flex-none" /> Claude connector<span className="text-faint">·</span>5 live Solana tools
      </motion.span>
      <motion.h1 className="hero-title" variants={fadeUp}>
        Your AI,
        <br />
        <em>briefed on the trenches.</em>
      </motion.h1>
      <motion.p className="hero-lede" variants={fadeUp}>
        Add BRIEFED to Claude with one link. Then ask about any Solana coin (copies, payouts, holders, stock memes) and get live numbers back.
      </motion.p>
      <motion.div className="hero-add" variants={fadeUp}>
        <Link to="/developers#add" className="add-btn">
          Add to Claude <ArrowUpRight size={16} />
        </Link>
        <McpUrl />
        <CaButton className="hero-ca" />
      </motion.div>
      <motion.ol className="hero-steps" variants={fadeUp} aria-label="How it works">
        <li>
          <b>1</b> Copy the link
        </li>
        <li>
          <b>2</b> Paste in Claude<span className="hide-sm">&nbsp;→ Connectors</span>
        </li>
        <li>
          <b>3</b> Ask
        </li>
      </motion.ol>
      <motion.div className="composer has-thread" variants={fadeUp}>
        <div className="thread-head">
          <span className="flex items-center gap-2 text-[13px] font-medium text-muted">
            <span className="live-dot" aria-hidden="true" />
            This is your Claude
            <span className="example-tag">Example</span>
          </span>
          <Link to="/tools" className="thread-btn">
            <Play size={12} />
            <span className="max-[480px]:hidden">Run the tools live</span>
            <span className="min-[481px]:hidden">Live</span>
          </Link>
        </div>
        <div className="thread brief-thread" aria-live="polite">
          <p className="sys-line">
            <Check size={13} /> <b>BRIEFED</b> connected<span className="text-faint">·</span>5 tools
          </p>
          <SceneThread key={`${sceneId}-${run}`} scene={scene} phase={phase} />
        </div>
        <div className="composer-picks" role="group" aria-label="Pick a question to see an example">
          <span className="picks-label">Pick a question</span>
          <div className="picks">
            {SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`pick ${s.id === sceneId ? 'on' : ''}`}
                onClick={() => play(s.id)}
                aria-pressed={s.id === sceneId}
              >
                <Ico k={TOOL_GLYPH[s.id]} size={15} /> {s.pick}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
      <motion.div className="tabs-vs" variants={fadeUp}>
        <span className="tabs-vs-l">Instead of 10 tabs</span>
        <ul>
          {TABS.map((s) => (
            <li key={s}>{s}</li>
          ))}
          <li className="more">…</li>
        </ul>
        <ArrowRight size={16} className="tabs-vs-arrow" />
        <span className="tabs-vs-r">one question</span>
      </motion.div>
      <motion.ul className="hero-meta" variants={fadeUp}>
        <li>Free</li>
        <li>No key</li>
        <li>Read-only, never touches your wallet</li>
      </motion.ul>
    </motion.section>
  )
}
