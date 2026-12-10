import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Info } from 'lucide-react'
import { CodeBlock } from '../components/developers/CodeBlock'
import { Ico } from '../components/Ico'
import { McpUrl } from '../components/McpUrl'
import { TOOLS } from '../data/tools'
import { mcpUrl } from '../lib/site'

const NAV = [
  ['add', 'Add to Claude'],
  ['desktop', 'Desktop, Code and Cursor'],
  ['reference', 'Tool reference'],
  ['http', 'Plain HTTP API'],
  ['local', 'Local npx'],
] as const

const SCHEMA: Record<string, string> = {
  coin_snapshot: `{ "query": "CA or ticker" }`,
  find_copies: `{ "query": "ticker, name or CA" }`,
  check_payouts: `{ "wallet": "fee wallet address", "promise": "hourly | every 10 min | 50% of fees" }`,
  stock_link: `{ "query": "NVDA | Nvidia | meme ticker | CA" }`,
  top_holders: `{ "ca": "coin CA", "limit": 10 }`,
}
const SAMPLE: Record<string, string> = {
  find_copies: `"TWO": 1 copy found (0 trading today). Copies take 0.0% of today's volume; the original keeps 100.0%.
Original: $TWO 7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump · created 25h ago · MCAP $1.58M · 24h vol $5.34M
1. $TWO 3BBDEAhB6P59ZmYzKRiHADYhfZeasL4X93vdXXAtpump · drain 0.0% (dead) · 24h vol $1.95 · MCAP $1.7K · 1m old
Source: DexScreener, 2026-12-10T13:28:32Z`,
  coin_snapshot: `$Bonk (Bonk) · CA DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
Price $0.00000189 · MCAP $168.25M · 24h vol $325.6K · Liquidity $663.8K · Age 48mo
Change: 5m +0.4% · 1h +0.8% · 6h -0.3% · 24h -0.8%
24h txns: 674 buys / 1373 sells · main pool meteora · 30 pool(s)
Source: DexScreener, 2026-12-10T13:37:07Z`,
  stock_link: `Nvidia (NVDA, tokenized by xStocks) · $133.02 · 24h +0.5%
$SI DEW9dSN6QpWyNthphCpMmAbZP1Q4cEKR9xQXAri98WDP · follow score 21/100 · Following · 55% same direction · MCAP $15.41M · 24h -8.9%
Source: Jupiter, DexScreener, GeckoTerminal, 2026-12-10T13:37:02Z`,
  top_holders: `$TWO · 7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump
2,815 holders. Top 10 holders own 23.4% of supply.
Distribution: top 10: 23.4% · 11–20: 9.0% · 21–40: 12.8% · rest: 54.8%
Source: GeckoTerminal, 2026-12-10T13:39:37Z`,
  check_payouts: `PAYS AS PROMISED · fee wallet 4Rk2…9qLs
Promised every 1h. Last payout 22m ago, typical gap 58m.
Paid out: 18.4 SOL in 24 payout tx to 312 wallets. Came in: 36.9 SOL. Paid/received: 49.9%.
Window: last 300 transactions, 1d. Swaps/buybacks (not counted as payouts): 3.
Source: Helius`,
}

function Sec({ id, kicker, title, children }: { id: string; kicker: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="dev-sec" style={{ scrollMarginTop: 96 }}>
      <span className="toolkit-kicker">{kicker}</span>
      <h2 className="dev-h">{title}</h2>
      {children}
    </section>
  )
}

export default function Developers() {
  const [url, setUrl] = useState('https://briefed-orpin.vercel.app/mcp')
  useEffect(() => setUrl(mcpUrl()), [])
  const origin = url.replace(/\/mcp$/, '')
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
            <Ico k={14} size={16} /> Developers
          </span>
          <h1 className="gh-title">
            One URL. <em>Every MCP app.</em>
          </h1>
          <p className="gh-lede">A remote MCP server over Streamable HTTP. No key, no account, read-only. Paste the URL into Claude, or call the tools over plain HTTP.</p>
          <div className="gh-cta">
            <McpUrl />
          </div>
        </div>
      </section>

      <div className="wrap dev-layout">
        <aside className="glass dev-nav" aria-label="On this page">
          <span className="dev-nav-t">On this page</span>
          {NAV.map(([id, label], i) => (
            <a key={id} href={`#${id}`}>
              <span>{i + 1}</span>
              {label}
            </a>
          ))}
        </aside>

        <div className="dev-main">
          <Sec id="add" kicker="Quickstart" title={<>Add to <em>Claude.</em></>}>
            <ol className="dev-steps">
              <li>
                <b>Open Customize → Connectors</b> in Claude (web or desktop app).
              </li>
              <li>
                <b>Click “Add custom connector”.</b> Name it <code>BRIEFED</code>.
              </li>
              <li>
                <b>Paste the URL</b> below and click Add. Leave the OAuth fields empty; nothing to sign in to.
              </li>
              <li>
                <b>Ask.</b> In a new chat, make sure BRIEFED is switched on in the tools menu, then ask in plain words.
              </li>
            </ol>
            <div className="glass dev-url">
              <McpUrl />
            </div>
            <p className="dev-note">
              <Info size={14} /> Custom connectors work on every Claude plan. The Free plan allows one. On Team and Enterprise, an Owner adds it for the organization and members switch it on.
            </p>
          </Sec>

          <Sec id="desktop" kicker="Other apps" title={<>Desktop, Code <em>and Cursor.</em></>}>
            <p className="dev-p">
              In the Claude desktop app the connector you added above is already there. Prefer the config file, or use Claude Code or Cursor? Same URL:
            </p>
            <CodeBlock
              tabs={[
                {
                  label: 'Claude Desktop',
                  code: `// claude_desktop_config.json
{
  "mcpServers": {
    "briefed": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "${url}"]
    }
  }
}`,
                },
                { label: 'Claude Code', code: `claude mcp add --transport http briefed ${url}` },
                {
                  label: 'Cursor',
                  code: `// .cursor/mcp.json
{
  "mcpServers": {
    "briefed": { "url": "${url}" }
  }
}`,
                },
              ]}
            />
          </Sec>

          <Sec id="reference" kicker="Reference" title={<>Five tools, <em>in and out.</em></>}>
            <p className="dev-p">Every tool is read-only. Each answer starts with a short summary for the AI, then a line with the full data as JSON, and always names its source and time.</p>
            <div className="dev-ref">
              {TOOLS.map((t) => (
                <article key={t.name} className="glass dev-tool" id={`ref-${t.name}`}>
                  <div className="dev-tool-h">
                    <span className="watch-ico">
                      <Ico k={t.glyph} size={16} />
                    </span>
                    <code>{t.name}</code>
                    <span className="dev-tool-s">{t.source}</span>
                  </div>
                  <p className="dev-p">{t.desc}</p>
                  <div className="dev-io">
                    <div>
                      <h4>Input</h4>
                      <pre className="play-pre">{SCHEMA[t.name]}</pre>
                    </div>
                    <div>
                      <h4>Returns</h4>
                      <ul className="tref-ret">
                        {t.returns.map((r) => (
                          <li key={r}>
                            <Check size={13} /> {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <h4>Real output{t.name === 'check_payouts' ? ' (example)' : ''}</h4>
                  <pre className="play-pre">{SAMPLE[t.name]}</pre>
                </article>
              ))}
            </div>
          </Sec>

          <Sec id="http" kicker="No MCP?" title={<>Plain <em>HTTP.</em></>}>
            <p className="dev-p">Every tool is also a GET endpoint that returns JSON. It’s what the playground on the Tools page uses. Answers are cached for 30 seconds.</p>
            <CodeBlock
              tabs={[
                {
                  label: 'curl',
                  code: `curl "${origin}/api/tool?name=find_copies&query=TWO"
curl "${origin}/api/tool?name=coin_snapshot&query=<CA>"
curl "${origin}/api/tool?name=check_payouts&wallet=<fee wallet>&promise=hourly"
curl "${origin}/api/tool?name=stock_link&query=NVDA"
curl "${origin}/api/tool?name=top_holders&ca=<CA>&limit=10"`,
                },
                {
                  label: 'Response',
                  code: `{
  "ok": true,
  "tool": "find_copies",
  "ms": 76,
  "text": "\\"TWO\\": 1 copy found …",
  "data": { "original": { … }, "copies": [ … ], "drainedPct": 0 }
}`,
                },
              ]}
            />
          </Sec>

          <Sec id="local" kicker="Day 2" title={<>Local <em>npx.</em></>}>
            <div className="glass dev-coming">
              <span className="coming-tag">Coming</span>
              <p className="dev-p">
                A local version you start with one command, for Claude Desktop without the URL. Until then, the remote URL above works everywhere, including the desktop app.
              </p>
            </div>
            <Link to="/tools" className="toolkit-link mt-6 inline-flex">
              Try every tool live first <ArrowUpRight size={15} />
            </Link>
          </Sec>
        </div>
      </div>
    </main>
  )
}
