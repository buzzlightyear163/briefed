// Scripted example chats for the hero and the tutorial scenes. Numbers are examples, not live data.
// The live tools run on /tools and in Claude.

export type ToolName = 'coin_snapshot' | 'find_copies' | 'check_payouts' | 'stock_link' | 'top_holders'

export type Row = { label: string; sub?: string; value: string; bar?: number; tone?: 'orig' | 'dim' | 'ok' | 'warn' }

export type Stat = { v: string; l: string }
export type Split = { label: string; right: string; segs: { pct: number; tone: 'a' | 'b' | 'c' | 'warn' | 'dim'; name?: string }[] }

export type Scene = {
  id: string
  tool: ToolName
  chip: string
  pick: string
  ask: string
  args: Record<string, string | number>
  ms: number
  lead: string
  rows: Row[]
  after?: string
  source: string
  short: string
  stats: Stat[]
  split: Split
}

export const SCENES: Scene[] = [
  {
    id: 'copies',
    short: 'There are **6 copies** of $TWO. Together they drain **31%** of today’s volume.',
    stats: [{ v: '6', l: 'Copies found' }, { v: '31.0%', l: 'Volume drained' }, { v: '25h', l: 'Original’s age' }],
    split: { label: 'Today’s $TWO volume', right: '$7.74M', segs: [{ pct: 69, tone: 'a', name: 'Original' }, { pct: 14.2, tone: 'b', name: 'Copy 1' }, { pct: 9.8, tone: 'c', name: 'Copy 2' }, { pct: 7, tone: 'dim', name: 'Copy 3' }] },
    tool: 'find_copies',
    chip: 'Find copies',
    pick: "Who's draining $TWO?",
    ask: "Who's draining $TWO?",
    args: { query: 'TWO' },
    ms: 412,
    lead: 'There are **6 copies** of $TWO on Solana. Together they take **31.0%** of today’s volume. The original keeps 69.0%.',
    rows: [
      { label: '$TWO', sub: 'Twq8…pump · 25h old', value: '69.0%', bar: 69, tone: 'orig' },
      { label: 'Copy 1', sub: '3kPw…pump · 9h old', value: '14.2%', bar: 14.2 },
      { label: 'Copy 2', sub: 'Hq7d…pump · 6h old', value: '9.8%', bar: 9.8 },
      { label: 'Copy 3', sub: 'B2nx…pump · 2h old', value: '7.0%', bar: 7 },
      { label: '+3 more', sub: 'no volume today', value: 'dead', tone: 'dim' },
    ],
    after: 'The original is the first pair created with this ticker. Copy 1 pulls the most volume away from it.',
    source: 'DexScreener · 13:28 UTC',
  },
  {
    id: 'payouts',
    short: '**Yes, it pays as promised.** One payout about every hour, the last one 22 minutes ago.',
    stats: [{ v: '24', l: 'Payouts in 24h' }, { v: '18.4 SOL', l: 'To 312 wallets' }, { v: '49.9%', l: 'Of fees (50% promised)' }],
    split: { label: 'Fees that came in', right: '36.9 SOL', segs: [{ pct: 49.9, tone: 'a', name: 'Paid out' }, { pct: 50.1, tone: 'dim', name: 'Kept' }] },
    tool: 'check_payouts',
    chip: 'Check payouts',
    pick: 'Does it really pay?',
    ask: 'Does this coin really pay holders every hour? Fee wallet 4Rk2…9qLs',
    args: { wallet: '4Rk2…9qLs', promise: 'hourly, 50% of fees' },
    ms: 1180,
    lead: '**Yes, it pays as promised.** 24 payouts in the last 24 hours, about one every 58 minutes. The last one went out 22 minutes ago.',
    rows: [
      { label: 'Paid out', sub: 'to 312 wallets', value: '18.4 SOL', tone: 'ok' },
      { label: 'Came in', sub: 'creator fees', value: '36.9 SOL' },
      { label: 'Paid vs received', sub: 'promised 50%', value: '49.9%', bar: 49.9, tone: 'ok' },
      { label: 'Swaps and buybacks', sub: 'not counted as payouts', value: '3', tone: 'dim' },
    ],
    after: 'Each payout links to Solscan, so you can check them one by one.',
    source: 'Helius · 13:31 UTC',
  },
  {
    id: 'stock',
    short: 'Nvidia trades as **NVDAx**. **$SI** follows it hour by hour; $JENSEN follows 45 minutes late.',
    stats: [{ v: '61', l: 'Follow score, $SI' }, { v: '45 min', l: 'Lag, $JENSEN' }, { v: '+2.1%', l: 'NVDAx today' }],
    split: { label: 'Hours $SI moved with the stock', right: '24h', segs: [{ pct: 70, tone: 'a', name: 'Same way' }, { pct: 30, tone: 'dim', name: 'Other way' }] },
    tool: 'stock_link',
    chip: 'Stock link',
    pick: 'Memes that follow Nvidia',
    ask: 'Which memes follow Nvidia?',
    args: { query: 'Nvidia' },
    ms: 2240,
    lead: 'Nvidia trades on Solana as **NVDAx** (xStocks), +2.1% today. One meme really follows it:',
    rows: [
      { label: '$SI · Super Inu', sub: 'Following · same hour', value: '61/100', bar: 61, tone: 'ok' },
      { label: '$JENSEN', sub: 'Lagging · 45 min later', value: '34/100', bar: 34, tone: 'warn' },
      { label: '$CHIP', sub: 'Decoupled', value: '8/100', bar: 8, tone: 'dim' },
    ],
    after: '$SI moved the same way as the stock in 70% of hours. $JENSEN follows too, but 45 minutes late.',
    source: 'Jupiter + GeckoTerminal · 13:33 UTC',
  },
  {
    id: 'snapshot',
    short: '$TWO is **25 hours old**, at a **$1.58M** market cap and up 212% today.',
    stats: [{ v: '$1.58M', l: 'Market cap' }, { v: '$5.34M', l: '24h volume' }, { v: '$96.2K', l: 'Liquidity' }],
    split: { label: 'Buys vs sells, 24h', right: '34,379 txns', segs: [{ pct: 53.5, tone: 'a', name: 'Buys' }, { pct: 46.5, tone: 'warn', name: 'Sells' }] },
    tool: 'coin_snapshot',
    chip: 'Snapshot',
    pick: 'Snapshot of $TWO',
    ask: 'Snapshot of the original $TWO',
    args: { query: 'Twq8…pump' },
    ms: 380,
    lead: '$TWO is **25 hours old** and trades at a **$1.58M** market cap, up 212% on the day.',
    rows: [
      { label: 'Price', value: '$0.00158' },
      { label: 'Market cap', value: '$1.58M' },
      { label: '24h volume', value: '$5.34M' },
      { label: 'Liquidity', sub: 'PumpSwap', value: '$96.2K' },
      { label: 'Buys / sells', sub: '24h', value: '18,402 / 15,977' },
    ],
    source: 'DexScreener · 13:29 UTC',
  },
  {
    id: 'holders',
    short: 'The top 10 wallets hold **23.4%** of $TWO. The PumpSwap pool is left out of that.',
    stats: [{ v: '23.4%', l: 'Top 10 wallets' }, { v: '2,815', l: 'Holders' }, { v: '9.1%', l: 'In the pool' }],
    split: { label: 'Supply', right: '100%', segs: [{ pct: 23.4, tone: 'a', name: 'Top 10' }, { pct: 21.8, tone: 'b', name: '11 to 40' }, { pct: 54.8, tone: 'dim', name: 'Everyone else' }] },
    tool: 'top_holders',
    chip: 'Top holders',
    pick: 'Who holds $TWO?',
    ask: 'Who holds the most $TWO?',
    args: { ca: 'Twq8…pump', limit: 10 },
    ms: 890,
    lead: 'The top 10 wallets hold **23.4%** of $TWO. The biggest holder is the PumpSwap pool, which I left out of that number.',
    rows: [
      { label: '#1 PumpSwap pool', sub: 'excluded', value: '9.1%', tone: 'dim' },
      { label: '#2 8fQa…kP2s', sub: 'wallet', value: '4.8%', bar: 4.8 * 4 },
      { label: '#3 Cx1r…7mNe', sub: 'wallet', value: '3.2%', bar: 3.2 * 4 },
      { label: '#4 J9tL…a4Wd', sub: 'wallet', value: '2.7%', bar: 2.7 * 4 },
      { label: '#5 to #11', sub: '7 wallets', value: '12.7%' },
    ],
    after: 'Their buy prices ("who’s up on you") are coming next, in MARKUP.',
    source: 'Solana RPC · 13:30 UTC',
  },
]

export const sceneOf = (id: string) => SCENES.find((s) => s.id === id) ?? SCENES[0]
