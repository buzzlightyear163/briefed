import { useId, useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { Ico, GLYPH } from '../Ico'
import { SITE } from '../../lib/site'

const ITEMS = [
  {
    k: GLYPH.mcp,
    q: `What is ${SITE.name}, exactly?`,
    a: `An MCP server: a set of tools your AI can call. Add it to Claude with one URL, then ask in plain words. Claude picks the right tool, gets live Solana data and answers with the numbers.`,
  },
  {
    k: GLYPH.lock,
    q: 'Do I need a key, an account or a wallet?',
    a: `No. It's free and needs no key or account. ${SITE.name} only reads public chain and market data. It never asks for a wallet, never signs anything and can't move funds.`,
  },
  {
    k: GLYPH.chat,
    q: 'Which AI apps does it work with?',
    a: 'Claude, as a custom connector, on every plan (the Free plan allows one custom connector). Paste the URL once and it’s in your chats. Cursor, Claude Code and other apps that take a remote MCP URL work too. A local npx version is coming.',
  },
  {
    k: GLYPH.research,
    q: 'Where do the numbers come from?',
    a: 'DexScreener for prices, pools and copies. Jupiter for tokenized stocks. GeckoTerminal for price history. Helius and Solana RPC for wallets and holders. Every answer says which source it used and when.',
  },
  {
    k: GLYPH.token,
    q: 'How does find_copies pick the original?',
    a: 'The original is the first Solana pair created with that ticker or name. Drain % is the share of the whole group’s 24-hour volume that each copy takes. Copies with no volume today are marked dead.',
  },
  {
    k: GLYPH.chat,
    q: 'Is the chat on this site real?',
    a: 'No, it’s a scripted example of what Claude does with the tools. A live AI chat on the site is coming. The tools themselves are live: run any of them on the Tools page, no AI needed.',
  },
  {
    k: GLYPH.noTrain,
    q: 'Is this financial advice?',
    a: `No. ${SITE.name} fetches and sums up public data so you can research faster. What you do with it is your call.`,
  },
]

const spring = { type: 'spring', stiffness: 600, damping: 50, mass: 1 } as const

/** "Split" accordion: the open card lifts away from its neighbours. */
export function Faq() {
  const base = useId().replace(/:/g, '')
  const [open, setOpen] = useState(0)
  const total = ITEMS.length
  return (
    <LayoutGroup>
      <ul className="w-full">
        {ITEMS.map((item, i) => {
          const isOpen = i === open
          const first = i === 0
          const last = i === total - 1
          const beforeOpen = i === open - 1
          const afterOpen = i === open + 1
          const top = isOpen || first || afterOpen ? 22 : 0
          const bottom = isOpen || last || beforeOpen ? 22 : 0
          return (
            <motion.li key={item.q} layout transition={spring}>
              <motion.div
                layout
                transition={spring}
                animate={{ borderTopLeftRadius: top, borderTopRightRadius: top, borderBottomLeftRadius: bottom, borderBottomRightRadius: bottom }}
                className={`split-card ${isOpen ? 'open' : ''}`}
                style={{
                  borderTopWidth: first || afterOpen || isOpen ? 1 : 0,
                  borderBottomWidth: last || beforeOpen || isOpen ? 1 : 0,
                  marginBlock: isOpen ? 10 : 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen((v) => (v === i ? -1 : i))}
                  aria-expanded={isOpen}
                  aria-controls={`${base}-${i}`}
                  className="split-head"
                >
                  <span className="flex items-center gap-3.5">
                    <span className="split-icon">
                      <Ico k={item.k} size={18} />
                    </span>
                    {item.q}
                  </span>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={spring} className="flex-none text-faint">
                    <ChevronDown size={20} />
                  </motion.span>
                </button>
                <motion.div
                  id={`${base}-${i}`}
                  role="region"
                  initial={false}
                  animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                  transition={spring}
                  className="overflow-hidden"
                >
                  <div>
                    <p className="max-w-[62ch] px-5 pb-5 pl-[62px] leading-relaxed text-muted max-[480px]:pl-5">{item.a}</p>
                  </div>
                </motion.div>
              </motion.div>
            </motion.li>
          )
        })}
      </ul>
    </LayoutGroup>
  )
}
