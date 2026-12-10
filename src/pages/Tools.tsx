import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Braces, Check, Copy, Database, Loader2, Play } from 'lucide-react'
import { Ico } from '../components/Ico'
import { Result } from '../components/tools/Result'
import { TOOLS, toolOf, type ToolMeta } from '../data/tools'
import type { ToolName } from '../data/scenes'
import { API_BASE } from '../lib/site'
import { copyText } from '../components/McpUrl'

type Run = { state: 'idle' | 'busy' | 'ok' | 'err'; ms?: number; text?: string; data?: unknown; error?: string; at?: string }

function Playground({ active, setActive }: { active: ToolName; setActive: (t: ToolName) => void }) {
  const tool = toolOf(active) as ToolMeta
  const [vals, setVals] = useState<Record<string, Record<string, string>>>(() =>
    Object.fromEntries(TOOLS.map((t) => [t.name, Object.fromEntries(t.fields.map((f) => [f.key, f.def ?? '']))])),
  )
  const [runs, setRuns] = useState<Record<string, Run>>({})
  const [raw, setRaw] = useState(false)
  const [copied, setCopied] = useState(false)
  const run = runs[active] ?? { state: 'idle' }
  const v = vals[active]
  const ready = tool.fields.every((f) => f.optional || (v[f.key] || '').trim())

  const go = async () => {
    if (!ready) return
    setRuns((r) => ({ ...r, [active]: { state: 'busy' } }))
    const qs = new URLSearchParams({ name: active })
    for (const f of tool.fields) if ((v[f.key] || '').trim()) qs.set(f.key, v[f.key].trim())
    const t0 = performance.now()
    try {
      const res = await fetch(`${API_BASE}/api/tool?${qs}`)
      const j = await res.json()
      const ms = Math.round(performance.now() - t0)
      setRuns((r) => ({ ...r, [active]: j.ok ? { state: 'ok', ms, text: j.text, data: j.data, at: new Date().toLocaleTimeString() } : { state: 'err', ms, error: j.error } }))
    } catch {
      setRuns((r) => ({ ...r, [active]: { state: 'err', error: 'Couldn’t reach the server. Try again in a moment.' } }))
    }
  }

  const ask = tool.asks[0]
  return (
    <div className="glass play" id="playground">
      <div className="play-tabs" role="tablist" aria-label="Tools">
        {TOOLS.map((t) => (
          <button key={t.name} role="tab" aria-selected={t.name === active} className={`spick ${t.name === active ? 'on' : ''}`} onClick={() => setActive(t.name)}>
            <Ico k={t.glyph} size={13} />
            <code>{t.name}</code>
          </button>
        ))}
      </div>
      <div className="play-body">
        <form
          className="play-form"
          onSubmit={(e) => {
            e.preventDefault()
            go()
          }}
        >
          <p className="play-title">
            <b>{tool.title}</b> {tool.short}
          </p>
          {tool.fields.map((f) => (
            <label key={f.key} className="play-field">
              <span>
                {f.label}
                {f.optional && <em>optional</em>}
              </span>
              <input
                value={v[f.key]}
                inputMode={f.type === 'number' ? 'numeric' : undefined}
                placeholder={f.placeholder}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => setVals((s) => ({ ...s, [active]: { ...s[active], [f.key]: e.target.value } }))}
              />
            </label>
          ))}
          <div className="play-actions">
            <button type="submit" className="add-btn" disabled={!ready || run.state === 'busy'}>
              {run.state === 'busy' ? <Loader2 size={16} className="spin" /> : <Play size={15} />} Run {tool.name}
            </button>
            <button
              type="button"
              className="play-ask"
              onClick={async () => {
                await copyText(ask)
                setCopied(true)
                setTimeout(() => setCopied(false), 1400)
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : `Ask Claude: “${ask}”`}
            </button>
          </div>
          <p className="play-src">
            <Database size={13} /> {tool.source} · live, no AI
          </p>
        </form>
        <div className="play-out" aria-live="polite">
          {run.state === 'idle' && (
            <div className="play-empty">
              <span className="watch-ico">
                <Ico k={tool.glyph} size={18} />
              </span>
              <p>Run it to see live data. This is the same answer Claude gets.</p>
            </div>
          )}
          {run.state === 'busy' && (
            <div className="play-empty">
              <i className="toolcall-spin" />
              <p>Calling {tool.name}…</p>
            </div>
          )}
          {run.state === 'err' && (
            <div className="play-empty">
              <p className="res-warn">{run.error}</p>
            </div>
          )}
          {run.state === 'ok' && (
            <div className="play-res">
              <p className="session-tool">
                <Check size={14} className="ok" />
                <span className="session-tool-name">
                  <b>BRIEFED</b>
                  <span className="dot">·</span>
                  <code>{tool.name}</code>
                </span>
                <span className="session-state done">
                  {run.ms} ms · {run.at}
                </span>
              </p>
              <Result tool={active} data={run.data} />
              <button type="button" className="play-raw" onClick={() => setRaw((r) => !r)} aria-expanded={raw}>
                <Braces size={13} /> {raw ? 'Hide' : 'Show'} what Claude receives
              </button>
              {raw && <pre className="play-pre">{`${run.text}\n\n${JSON.stringify(run.data, null, 2)}`}</pre>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Tools() {
  const { hash } = useLocation()
  const initial = (TOOLS.find((t) => `#${t.name}` === hash)?.name ?? 'find_copies') as ToolName
  const [active, setActive] = useState<ToolName>(initial)
  const playRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const hit = TOOLS.find((t) => `#${t.name}` === hash)
    if (hit) setActive(hit.name)
  }, [hash])
  const runIn = (t: ToolName) => {
    setActive(t)
    playRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <main className="glass-page">
      <section className="glass-hero page-hero">
        <div className="aurora" aria-hidden="true">
          <i className="a1" />
          <i className="a2" />
          <i className="a3" />
        </div>
        <div className="wrap page-hero-in">
          <span className="glass-pill">
            <Ico k={13} size={16} /> Tools · live
          </span>
          <h1 className="gh-title">
            Five tools. <em>Run them live.</em>
          </h1>
          <p className="gh-lede">The same tools Claude calls, right here in your browser. No AI in between: the answer comes straight from the data sources.</p>
        </div>
      </section>
      <section className="gsec pt-0">
        <div className="wrap" ref={playRef} style={{ scrollMarginTop: 100 }}>
          <Playground active={active} setActive={setActive} />
        </div>
      </section>
      <section className="gsec">
        <div className="wrap">
          <div className="toolkit-head">
            <div>
              <span className="toolkit-kicker">Reference</span>
              <h2>
                Every tool, <em>in plain words.</em>
              </h2>
            </div>
            <Link to="/developers#reference" className="toolkit-link">
              Inputs and outputs for developers <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="tref-list">
            {TOOLS.map((t) => (
              <article key={t.name} id={t.name} className="glass tref" style={{ scrollMarginTop: 100 }}>
                <div className="tref-l">
                  <span className="tool-card-n">
                    {t.n} <span>—</span> <code>{t.name}</code>
                  </span>
                  <h3>{t.title}</h3>
                  <p>{t.desc}</p>
                  <button type="button" className="add-btn tref-run" onClick={() => runIn(t.name)}>
                    <Play size={14} /> Run it live
                  </button>
                </div>
                <div className="tref-r">
                  <div>
                    <h4>Ask Claude</h4>
                    <ul className="tref-asks">
                      {t.asks.map((a) => (
                        <li key={a} className="session-q">
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4>You get back</h4>
                    <ul className="tref-ret">
                      {t.returns.map((r) => (
                        <li key={r}>
                          <Check size={13} /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="play-src">
                    <Database size={13} /> {t.source}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
