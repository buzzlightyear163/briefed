import { Link } from 'react-router-dom'
import { Ico } from '../components/Ico'
import { L } from '../components/L'
import { Logo } from '../components/Logo'
import { CaButton } from '../components/CaButton'
import { SITE } from '../lib/site'

const COLS = [
  {
    title: 'Product',
    links: [
      { to: '/', label: 'Home' },
      { to: '/tools', label: 'Tools' },
      { to: '/tools#playground', label: 'Playground' },
      { to: '/guides', label: 'Guides' },
      { to: '/#coming', label: 'Coming next' },
      { to: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { to: '/tools#find_copies', label: 'find_copies' },
      { to: '/tools#check_payouts', label: 'check_payouts' },
      { to: '/tools#stock_link', label: 'stock_link' },
      { to: '/tools#top_holders', label: 'top_holders' },
      { to: '/tools#coin_snapshot', label: 'coin_snapshot' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { to: '/developers#add', label: 'Add to Claude' },
      { to: '/developers#desktop', label: 'Claude Desktop' },
      { to: '/developers#reference', label: 'Tool reference' },
      { to: '/developers#http', label: 'Plain HTTP API' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-lip" aria-hidden="true" />
      <div className="wrap">
        <div className="footer-grid" data-reveal="">
          <div className="footer-brand">
            <Link className="flex items-center gap-2.5 no-underline" aria-label="BRIEFED home" to="/">
              <span className="flex items-center gap-2.5 font-[family-name:var(--font-bricolage)] text-[22px] font-extrabold tracking-[-0.03em] wordmark-light">
                <Logo size={30} className="flex-none" />
                briefed
              </span>
              <span className="text-[15px] text-white/40">MCP server for the trenches</span>
            </Link>
            <p className="footer-line">
              Your AI,
              <br />
              <em>briefed on the trenches.</em>
            </p>
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-white/55">
              Five live Solana tools for Claude: copies, payouts, stock memes, holders and snapshots. One link, no key.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link className="footer-cta" to="/developers#add">
                {'Add to Claude '}
                <L n="arrow-up-right" size={15} />
              </Link>
              {SITE.xUrl && (
                <a href={SITE.xUrl} rel="noopener" target="_blank" aria-label="BRIEFED on X" className="footer-social">
                  <Ico k={51} w={15} h={15} />
                </a>
              )}
              <a href={SITE.githubUrl} rel="noopener" target="_blank" aria-label="GitHub" className="footer-social">
                <Ico k={52} w={15} h={15} />
              </a>
            </div>
            <CaButton tone="dark" />
            <p className="footer-data">Data from DexScreener, Jupiter, Helius and GeckoTerminal. Not financial advice.</p>
            <p className="text-[14px] text-white/40">© 2026 BRIEFED</p>
          </div>
          <div className="footer-cols">
            {COLS.map((c) => (
              <div key={c.title}>
                <h4 className="footer-title">{c.title}</h4>
                <ul className="flex flex-col gap-[18px]">
                  {c.links.map((l) => (
                    <li key={l.to}>
                      <Link className={`footer-link ${c.title === 'Tools' ? 'font-mono text-[14px]' : ''}`} to={l.to}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="footer-mark" aria-hidden="true">
        briefed
      </div>
    </footer>
  )
}
