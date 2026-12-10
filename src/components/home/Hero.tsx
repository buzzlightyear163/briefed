import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, type Variants } from 'motion/react'
import { ArrowUpRight, Check, Database, MessageSquare, Play } from 'lucide-react'
import { CaButton } from '../CaButton'
import { Ico } from '../Ico'
import { Logo } from '../Logo'
import { McpUrl } from '../McpUrl'
import { Rich, useScenePhase } from '../chat/SceneThread'
import { SCENES, sceneOf, type Scene } from '../../data/scenes'
import { prefersReducedMotion } from '../../lib/site'

const ease = [0.22, 0.8, 0.24, 1] as const
export const fadeUp: Variants = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } }
export const stagger = (gap = 0.07, delay = 0): Variants => ({ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } })

export const TOOL_GLYPH: Record<string, number> = { copies: 19, payouts: 38, stock: 28, snapshot: 46, holders: 29 }
export const GLYPH_BY_TOOL: Record<string, number> = { find_copies: 19, check_payouts: 38, stock_link: 28, coin_snapshot: 46, top_holders: 29 }

const SOURCE_OF: Record<string, string> = {
  find_copies: 'DexScreener',
  check_payouts: 'Helius · Solana RPC',
  stock_link: 'Jupiter · GeckoTerminal · DexScreener',
  coin_snapshot: 'DexScreener',
  top_holders: 'Solana RPC · GeckoTerminal',
}

const step = (on: boolean) => (on ? 'st on' : 'st')

/** The glass "session" panel: question → tool → stat tiles → split bar. */
function Session({ scene, phase, onPick }: { scene: Scene; phase: number; onPick: (id: string) => void }) {
  return (
    <div className="glass session">
      <div className="session-head">
        <span className="session-title">
          <MessageSquare size={15} /> This is your Claude
        </span>
        <span className="flex items-center gap-2">
          <span className="glass-tag">Example</span>
          <Link to="/tools" className="session-live" aria-label="Run the tools live">
            <Play size={11} /> Live
          </Link>
        </span>
      </div>
      <div className="session-picks" role="group" aria-label="Pick a question">
        {SCENES.map((s) => (
          <button key={s.id} type="button" className={`spick ${s.id === scene.id ? 'on' : ''}`} onClick={() => onPick(s.id)} aria-pressed={s.id === scene.id}>
            <Ico k={TOOL_GLYPH[s.id]} size={13} />
            {s.pick}
          </button>
        ))}
      </div>
      <div className="session-body" aria-live="polite">
        <p className="session-q">{scene.ask}</p>
        <div className={`session-tool ${step(phase >= 2)}`}>
          {phase >= 3 ? <Check size={14} className="ok" /> : <i className="toolcall-spin" />}
          <span className="session-tool-name">
            <b>BRIEFED</b>
            <span className="dot">·</span>
            <code>{scene.tool}</code>
          </span>
          <span className={`session-state ${phase >= 3 ? 'done' : ''}`}>{phase >= 3 ? `Completed · ${scene.ms} ms` : 'Running'}</span>
        </div>
        <p className={`session-lead ${step(phase >= 4)}`}>
          <Rich text={scene.short} />
        </p>
        <div className={`stat-tiles ${step(phase >= 5)}`}>
          {scene.stats.map((t, i) => (
            <div key={t.l} className="stat-tile" style={{ transitionDelay: `${i * 70}ms` }}>
              <b>{t.v}</b>
              <span>{t.l}</span>
            </div>
          ))}
        </div>
        <div className={`vsplit ${step(phase >= 6)}`}>
          <div className="vsplit-head">
            <span>{scene.split.label}</span>
            <span>{scene.split.right}</span>
          </div>
          <div className="vsplit-bar">
            {scene.split.segs.map((g) => (
              <i key={g.name} className={`seg ${g.tone}`} style={{ flexBasis: phase >= 6 ? `${g.pct}%` : '0%' }} title={`${g.name} ${g.pct}%`} />
            ))}
          </div>
          <div className="vsplit-keys">
            {scene.split.segs.map((g) => (
              <span key={g.name}>
                <i className={`key ${g.tone}`} /> {g.name} <em>{g.pct}%</em>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="session-foot">
        <Database size={13} /> {SOURCE_OF[scene.tool]}
      </div>
    </div>
  )
}

export function Hero() {
  const [sceneId, setSceneId] = useState(SCENES[0].id)
  const [run, setRun] = useState(0)
  const [auto, setAuto] = useState(true)
  const scene = sceneOf(sceneId)
  const phase = useScenePhase(`${sceneId}-${run}`, true)

  useEffect(() => {
    if (!auto || prefersReducedMotion()) return
    const t = setTimeout(() => {
      const i = SCENES.findIndex((s) => s.id === sceneId)
      setSceneId(SCENES[(i + 1) % SCENES.length].id)
      setRun((r) => r + 1)
    }, 8600)
    return () => clearTimeout(t)
  }, [auto, sceneId, run])

  const play = (id: string) => {
    setAuto(false)
    setSceneId(id)
    setRun((r) => r + 1)
  }

  return (
    <section className="glass-hero">
      <div className="aurora" aria-hidden="true">
        <i className="a1" />
        <i className="a2" />
        <i className="a3" />
        <i className="horizon" />
      </div>
      <motion.div className="wrap glass-hero-grid" initial="hidden" animate="show" variants={stagger(0.08, 0.05)}>
        <div className="gh-left">
          <motion.span className="glass-pill" variants={fadeUp}>
            <Logo size={18} className="flex-none" /> Claude connector · Built on MCP
          </motion.span>
          <motion.h1 className="gh-title" variants={fadeUp}>
            Your AI,
            <br />
            <em>briefed on the trenches.</em>
          </motion.h1>
          <motion.p className="gh-lede" variants={fadeUp}>
            Add BRIEFED to Claude with one link. Then ask about any Solana coin (copies, payouts, holders, stock memes) and get live numbers back.
          </motion.p>
          <motion.div className="gh-cta" variants={fadeUp}>
            <Link to="/developers#add" className="add-btn">
              Add to Claude <ArrowUpRight size={16} />
            </Link>
            <McpUrl />
          </motion.div>
          <motion.ol className="hero-steps gh-steps" variants={fadeUp} aria-label="How it works">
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
          <motion.div className="gh-works" variants={fadeUp}>
            <span className="gh-works-l">Works with</span>
            <span className="glass-chip">Claude</span>
            <span className="glass-chip">Cursor</span>
            <span className="glass-chip dim">+ any MCP app</span>
            <CaButton className="gh-ca" />
          </motion.div>
        </div>
        <motion.div className="gh-right" variants={fadeUp}>
          <Session scene={scene} phase={phase} onPick={play} />
        </motion.div>
      </motion.div>
    </section>
  )
}
