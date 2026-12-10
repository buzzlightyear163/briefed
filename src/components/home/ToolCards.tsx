import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

/** Mini visuals, drawn in SVG so they stay crisp on glass. */
export function CopiesViz() {
  const sats = [
    [26, 22, 0.55],
    [178, 18, 0.4],
    [36, 92, 0.3],
    [166, 96, 0.22],
  ] as const
  return (
    <svg viewBox="0 0 204 116" className="viz" aria-hidden="true">
      {sats.map(([x, y], i) => (
        <line key={i} x1="102" y1="58" x2={x} y2={y} className="viz-dash" />
      ))}
      {sats.map(([x, y, o], i) => (
        <circle key={i} cx={x} cy={y} r={5 + o * 6} className="viz-sat" style={{ opacity: 0.5 + o }} />
      ))}
      <circle cx="102" cy="58" r="17" className="viz-halo" />
      <circle cx="102" cy="58" r="10" className="viz-core" />
    </svg>
  )
}

export function PayoutsViz() {
  const rows = [
    ['0.84 SOL', 0.82],
    ['0.77 SOL', 0.7],
    ['0.79 SOL', 0.74],
  ] as const
  return (
    <div className="viz viz-rows" aria-hidden="true">
      {rows.map(([v, w], i) => (
        <div key={i} className="viz-row">
          <i className="viz-dot" />
          <span className="viz-line" style={{ width: `${w * 46}%` }} />
          <b>{v}</b>
        </div>
      ))}
    </div>
  )
}

export function StockViz() {
  const stock = 'M4 92 L30 80 L52 86 L76 60 L98 66 L122 44 L146 50 L170 26 L200 18'
  const meme = 'M4 100 L30 94 L52 98 L76 78 L98 84 L122 62 L146 70 L170 44 L200 36'
  return (
    <svg viewBox="0 0 204 116" className="viz" aria-hidden="true">
      {[24, 56, 88].map((y) => (
        <line key={y} x1="0" x2="204" y1={y} y2={y} className="viz-grid" />
      ))}
      <path d={meme} className="viz-meme" />
      <path d={stock} className="viz-stock" />
      <circle cx="200" cy="18" r="3.5" className="viz-core" />
    </svg>
  )
}

export function HoldersViz() {
  const bars = [64, 46, 38, 32, 27, 23, 20, 17, 15, 13, 11, 10, 9, 8]
  return (
    <svg viewBox="0 0 204 116" className="viz" aria-hidden="true">
      {bars.map((h, i) => (
        <rect key={i} x={6 + i * 14} y={108 - h * 1.4} width="9" height={h * 1.4} rx="2" className={i === 0 ? 'viz-bar pool' : i < 10 ? 'viz-bar' : 'viz-bar dim'} />
      ))}
    </svg>
  )
}

export function SnapshotViz() {
  return (
    <div className="viz viz-snap" aria-hidden="true">
      <svg viewBox="0 0 204 52" className="viz-spark">
        <path d="M2 44 C20 42 30 30 46 34 S74 18 92 24 S126 8 144 14 S178 4 202 6" className="viz-stock" />
      </svg>
      <div className="viz-mini">
        <span>
          <b>$1.58M</b>MCAP
        </span>
        <span>
          <b>$5.3M</b>Vol 24h
        </span>
        <span>
          <b>25h</b>Age
        </span>
      </div>
    </div>
  )
}

const CARDS = [
  { n: '01', tool: 'find_copies', title: 'Original or copy?', text: 'Finds the first coin with a ticker and every copy draining its volume.', Viz: CopiesViz },
  { n: '02', tool: 'check_payouts', title: 'Does it really pay?', text: 'Promised vs paid from the fee wallet, with every payout linked.', Viz: PayoutsViz },
  { n: '03', tool: 'stock_link', title: 'Does it follow the stock?', text: 'Memes about real companies, scored against the tokenized stock.', Viz: StockViz },
  { n: '04', tool: 'top_holders', title: 'Who holds it?', text: 'The biggest holders and their share of supply. Pools left out.', Viz: HoldersViz },
  { n: '05', tool: 'coin_snapshot', title: 'The quick read.', text: 'Price, market cap, volume, liquidity and age in one answer.', Viz: SnapshotViz },
]

export function ToolCards() {
  return (
    <section className="toolkit">
      <div className="wrap">
        <div className="toolkit-head" data-reveal="">
          <div>
            <span className="toolkit-kicker">The toolkit</span>
            <h2>
              Five tools. <em>One link.</em>
            </h2>
          </div>
          <Link to="/tools" className="toolkit-link">
            Live, free and read-only. Try each one <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="toolkit-grid">
          {CARDS.map(({ n, tool, title, text, Viz }) => (
            <Link key={tool} to={`/tools#${tool}`} className="glass tool-card" data-reveal="">
              <span className="tool-card-n">
                {n} <span>—</span> <code>{tool}</code>
              </span>
              <div className="tool-card-viz">
                <Viz />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
