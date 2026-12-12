import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Clock, MessageSquare, Plug, Search, X } from 'lucide-react'
import { CaButton } from '../CaButton'
import { Ico } from '../Ico'
import { Logo, Mark } from '../Logo'
import { McpUrl } from '../McpUrl'
import { SceneThread, useScenePhase } from '../chat/SceneThread'
import { SCENES, sceneOf } from '../../data/scenes'
import { SITE, mcpUrl, prefersReducedMotion } from '../../lib/site'
import { TOOL_GLYPH } from './Hero'
import { Faq } from './Faq'

function Head({ kicker, title, em, aside, id }: { kicker: string; title: string; em?: string; aside?: React.ReactNode; id?: string }) {
  return (
    <div className="toolkit-head" id={id} data-reveal="">
      <div>
        <span className="toolkit-kicker">{kicker}</span>
        <h2>
          {title} {em && <em>{em}</em>}
        </h2>
      </div>
      {aside}
    </div>
  )
}

/* ---------- 1. how it works */
export function HowItWorks() {
  const [url, setUrl] = useState('')
  useEffect(() => setUrl(mcpUrl()), [])
  return (
    <section className="gsec" id="how">
      <div className="wrap">
        <Head kicker="How it works" title="Three steps." em="No key." aside={<span className="toolkit-link">About 30 seconds, once.</span>} />
        <div className="how-grid">
          <div className="glass how-card" data-reveal="">
            <span className="how-n">1</span>
            <h3>Copy the link</h3>
            <p>It’s the whole setup. No account, no key, nothing to install.</p>
            <div className="how-viz">
              <McpUrl />
            </div>
          </div>
          <div className="glass how-card" data-reveal="">
            <span className="how-n">2</span>
            <h3>Paste it in Claude</h3>
            <p>Customize → Connectors → Add custom connector. Name it BRIEFED.</p>
            <div className="how-viz">
              <div className="mock-form">
                <span className="mock-label">Name</span>
                <span className="mock-input">BRIEFED</span>
                <span className="mock-label">Remote MCP server URL</span>
                <span className="mock-input mono">{url.replace(/^https:\/\//, '')}</span>
                <span className="mock-btn">
                  <Plug size={13} /> Add
                </span>
              </div>
            </div>
          </div>
          <div className="glass how-card" data-reveal="">
            <span className="how-n">3</span>
            <h3>Ask like a trader</h3>
            <p>Plain words. Claude picks the tool and answers with live numbers.</p>
            <div className="how-viz">
              <div className="mock-chat">
                <p className="session-q">Are there copies of this CA?</p>
                <p className="mock-tool">
                  <Check size={13} /> BRIEFED · find_copies
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. watch it work (scripted tutorial scenes) */
const DURATION = 8200
export function WatchItWork({ standalone = false }: { standalone?: boolean }) {
  const [id, setId] = useState(SCENES[0].id)
  const [run, setRun] = useState(0)
  const [auto, setAuto] = useState(true)
  const scene = sceneOf(id)
  const phase = useScenePhase(`${id}-${run}`, true)
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return
    const t = setTimeout(() => {
      const i = SCENES.findIndex((s) => s.id === id)
      setId(SCENES[(i + 1) % SCENES.length].id)
      setRun((r) => r + 1)
    }, DURATION)
    return () => clearTimeout(t)
  }, [auto, id, run])
  const pick = (s: string) => {
    setAuto(false)
    setId(s)
    setRun((r) => r + 1)
  }
  return (
    <section className="gsec" id="watch">
      <div className="wrap">
        {!standalone && (
          <Head
            kicker="Guides"
            title="Watch it"
            em="work."
            aside={
              <Link to="/guides" className="toolkit-link">
                All guides <ArrowUpRight size={15} />
              </Link>
            }
          />
        )}
        <div className="watch" data-reveal="">
          <ol className="watch-list">
            {SCENES.map((s, i) => (
              <li key={s.id}>
                <button type="button" className={`glass watch-item ${s.id === id ? 'on' : ''}`} onClick={() => pick(s.id)} aria-pressed={s.id === id}>
                  <span className="watch-ico">
                    <Ico k={TOOL_GLYPH[s.id]} size={17} />
                  </span>
                  <span className="min-w-0">
                    <small>
                      0{i + 1} · <code>{s.tool}</code>
                    </small>
                    <b>{s.ask}</b>
                  </span>
                  {s.id === id && auto && <i key={run} className="watch-progress" style={{ animationDuration: `${DURATION}ms` }} />}
                </button>
              </li>
            ))}
          </ol>
          <div className="glass watch-window">
            <div className="win-bar">
              <span className="win-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="win-title">
                <MessageSquare size={13} /> Claude
              </span>
              <span className="win-conn">
                <Mark size={13} /> BRIEFED
              </span>
            </div>
            <div className="thread watch-thread" aria-live="polite">
              <SceneThread key={`${id}-${run}`} scene={scene} phase={phase} />
            </div>
            <div className="win-input">
              <span>Ask Claude anything about the trenches…</span>
              <span className="example-tag">Example</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 3. ten tabs vs one question */
const TABS_STEPS = [
  'Search the ticker on DexScreener',
  'Sort by age to find the first one',
  'Open every copy and compare volume',
  'Find the fee wallet on Solscan',
  'Scroll its transfers and add them up',
  'Look up the stock on Jupiter',
  'Check the holders somewhere else',
]
export function TenTabs() {
  return (
    <section className="gsec">
      <div className="wrap">
        <Head kicker="Why" title="Ten tabs," em="or one question." />
        <div className="vs-grid">
          <div className="glass vs-card off" data-reveal="">
            <div className="vs-top">
              <span className="vs-label">
                <X size={14} /> Without BRIEFED
              </span>
              <span className="vs-time">
                <Clock size={13} /> ~15 min · 10 tabs
              </span>
            </div>
            <ul className="vs-steps">
              {TABS_STEPS.map((s) => (
                <li key={s}>
                  <Search size={13} /> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass vs-card on" data-reveal="">
            <div className="vs-top">
              <span className="vs-label">
                <Logo size={18} /> With BRIEFED
              </span>
              <span className="vs-time">
                <Clock size={13} /> ~5 sec · 1 question
              </span>
            </div>
            <p className="session-q vs-q">Who’s draining $TWO, and does the original pay holders?</p>
            <p className="mock-tool">
              <Check size={13} /> BRIEFED · find_copies, check_payouts
            </p>
            <p className="session-lead">
              <strong>6 copies</strong> drain 31% of today’s volume. The original pays as promised: 24 payouts in 24 hours, the last one 22 minutes ago.
            </p>
            <div className="stat-tiles on">
              <div className="stat-tile">
                <b>6</b>
                <span>Copies</span>
              </div>
              <div className="stat-tile">
                <b>31%</b>
                <span>Drained</span>
              </div>
              <div className="stat-tile">
                <b>Pays</b>
                <span>Hourly, on time</span>
              </div>
            </div>
            <div className="vsplit on">
              <div className="vsplit-head">
                <span>Today’s $TWO volume</span>
                <span>$7.74M</span>
              </div>
              <div className="vsplit-bar">
                <i className="seg a" style={{ flexBasis: '69%' }} />
                <i className="seg b" style={{ flexBasis: '14.2%' }} />
                <i className="seg c" style={{ flexBasis: '9.8%' }} />
                <i className="seg dim" style={{ flexBasis: '7%' }} />
              </div>
            </div>
            <p className="vs-note">Example answer. Same data, one place, with sources.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 4. coming next (clearly labelled) */
const COMING = [
  { k: 29, t: 'MARKUP: who’s up on you', d: 'Top holders with their buy prices, so you see who sits in profit above you.' },
  { k: 13, t: 'Local npx for Claude Desktop', d: 'Run BRIEFED on your own machine with one command, no URL needed.' },
  { k: 8, t: 'Live AI chat on this site', d: 'Ask right here, without adding anything to Claude first.' },
  { k: 3, t: 'An agent that trades for you', d: 'Let your AI act on what BRIEFED finds. You set the limits.' },
]
export function Coming() {
  return (
    <section className="gsec" id="coming">
      <div className="wrap">
        <Head kicker="Roadmap" title="Coming" em="next." aside={<span className="toolkit-link">Not live yet. Marked so.</span>} />
        <div className="coming-grid">
          {COMING.map((c) => (
            <div key={c.t} className="glass coming-card" data-reveal="">
              <div className="flex items-center justify-between">
                <span className="watch-ico">
                  <Ico k={c.k} size={17} />
                </span>
                <span className="coming-tag">Coming</span>
              </div>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 5. token */
export function Token() {
  const pump = SITE.ca ? `https://pump.fun/coin/${SITE.ca}` : ''
  return (
    <section className="gsec" id="token">
      <div className="wrap">
        <div className="glass token" data-reveal="">
          <div className="token-l">
            <span className="toolkit-kicker">Token</span>
            <h2 className="token-t">{SITE.ticker}</h2>
            <p>The tools are free and need no key. {SITE.ticker} is the project’s coin, launched on {SITE.platform}.</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {pump ? (
                <a className="add-btn" href={pump} target="_blank" rel="noreferrer">
                  Buy on pump.fun <ArrowUpRight size={16} />
                </a>
              ) : (
                <span className="add-btn is-off" aria-disabled="true">
                  On pump.fun at launch
                </span>
              )}
              <CaButton />
              {SITE.xUrl && (
                <a className="token-x" href={SITE.xUrl} target="_blank" rel="noopener">
                  {SITE.xHandle} <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </div>
          <dl className="token-facts">
            <div>
              <dt>Ticker</dt>
              <dd>{SITE.ticker}</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>{SITE.platform}</dd>
            </div>
            <div>
              <dt>Tools</dt>
              <dd>5 live</dd>
            </div>
            <div>
              <dt>Key needed</dt>
              <dd>None</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ---------- 6. FAQ */
export function FaqSection() {
  return (
    <section className="gsec" id="faq">
      <div className="wrap faq-wrap">
        <Head kicker="FAQ" title="Questions," em="answered." />
        <div className="faq-glass" data-reveal="">
          <Faq />
        </div>
      </div>
    </section>
  )
}

/* ---------- 7. CTA */
export function Cta() {
  return (
    <section className="gsec cta-sec">
      <div className="wrap">
        <div className="glass cta" data-reveal="">
          <Logo size={46} />
          <h2>
            Brief <em>your AI.</em>
          </h2>
          <p>One link. Five tools. Live trench data in every chat.</p>
          <div className="gh-cta justify-center">
            <Link to="/developers#add" className="add-btn">
              Add to Claude <ArrowUpRight size={16} />
            </Link>
            <McpUrl />
          </div>
        </div>
      </div>
    </section>
  )
}
