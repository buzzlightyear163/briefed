import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Ico } from '../components/Ico'
import { HowItWorks, WatchItWork } from '../components/home/Sections'
import { TOOLS } from '../data/tools'

export default function Guides() {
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
            <Ico k={41} size={16} /> Guides
          </span>
          <h1 className="gh-title">
            One question, <em>one tool.</em>
          </h1>
          <p className="gh-lede">Pick a scene to see what Claude does with BRIEFED. The chats are scripted examples; the tools behind them are live.</p>
        </div>
      </section>
      <WatchItWork standalone />
      <HowItWorks />
      <section className="gsec">
        <div className="wrap">
          <div className="toolkit-head">
            <div>
              <span className="toolkit-kicker">Ask like this</span>
              <h2>
                Questions <em>that work.</em>
              </h2>
            </div>
            <Link to="/tools" className="toolkit-link">
              Run them live <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="asks-grid">
            {TOOLS.map((t) => (
              <div key={t.name} className="glass asks-card">
                <span className="tool-card-n">
                  {t.n} <span>—</span> <code>{t.name}</code>
                </span>
                <ul className="tref-asks">
                  {t.asks.map((a) => (
                    <li key={a} className="session-q">
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
