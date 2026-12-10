import { useEffect, useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { Logo } from '../Logo'
import type { Scene } from '../../data/scenes'
import { prefersReducedMotion } from '../../lib/site'

/** Inline **bold** only. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>))}
    </>
  )
}

const fmtArgs = (a: Scene['args']) =>
  Object.entries(a)
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`)
    .join(', ')

/**
 * Plays one scripted scene: question → tool call → answer → rows → source.
 * `phase` runs 0..6. Pass `play` to animate, or `still` to show it finished.
 */
export function useScenePhase(key: string, play: boolean) {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (!play) return
    if (prefersReducedMotion()) {
      setPhase(6)
      return
    }
    setPhase(0)
    const steps = [350, 900, 1700, 2300, 2900, 3500]
    const ts = steps.map((ms, i) => setTimeout(() => setPhase(i + 1), ms))
    return () => ts.forEach(clearTimeout)
  }, [key, play])
  return phase
}

const step = (on: boolean) => (on ? 'st on' : 'st')

/** Every part is laid out from the start and fades in at its phase, so nothing scrolls or jumps. */
export function SceneThread({ scene, phase, compact = false }: { scene: Scene; phase: number; compact?: boolean }) {
  return (
    <>
      <p className="bubble" key={`q-${scene.id}`}>
        {scene.ask}
      </p>
      <div className={`ai-row ${step(phase >= 1)}`}>
        <span className="ai-avatar" aria-hidden="true">
          <Sparkles size={15} />
        </span>
        <div className="ai-body">
          <div className="toolcall-slot">
            {phase < 2 ? (
              <span className="thinking" aria-label="Thinking">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <div className={`toolcall ${phase >= 3 ? 'done' : 'run'}`}>
                <Logo size={20} className="flex-none" />
                <span className="toolcall-name">{scene.tool}</span>
                {!compact && <span className="toolcall-args">{fmtArgs(scene.args)}</span>}
                <span className="toolcall-state">
                  {phase >= 3 ? (
                    <>
                      <Check size={13} /> {scene.ms} ms
                    </>
                  ) : (
                    <i className="toolcall-spin" />
                  )}
                </span>
              </div>
            )}
          </div>
          <p className={`ai-lead ${step(phase >= 4)}`}>
            <Rich text={scene.lead} />
          </p>
          <ul className={`ai-rows ${step(phase >= 5)}`}>
            {scene.rows.map((r, i) => (
              <li key={r.label} className={`ai-r ${r.tone ?? ''}`} style={{ transitionDelay: phase >= 5 ? `${i * 60}ms` : '0ms' }}>
                <span className="ai-r-l">
                  <b>{r.label}</b>
                  {r.tone === 'orig' && <em className="ai-orig">original</em>}
                  {r.sub && <small>{r.sub}</small>}
                </span>
                <span className="ai-r-v">{r.value}</span>
                {r.bar != null && (
                  <span className="ai-r-bar" aria-hidden="true">
                    <i style={{ width: phase >= 5 ? `${Math.min(100, r.bar)}%` : '0%' }} />
                  </span>
                )}
              </li>
            ))}
          </ul>
          {scene.after && !compact && <p className={`ai-after ${step(phase >= 6)}`}>{scene.after}</p>}
          <p className={`ai-src ${step(phase >= 6)}`}>
            <span className="ai-src-tool">{scene.tool}</span> {scene.source}
          </p>
        </div>
      </div>
    </>
  )
}
