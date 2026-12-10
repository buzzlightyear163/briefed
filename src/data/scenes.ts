// Scripted example chats for the hero and the tutorial scenes. Numbers are examples, not live data.
// The live tools run on /tools and in Claude.

export type ToolName = 'coin_snapshot' | 'find_copies' | 'check_payouts' | 'stock_link' | 'top_holders'

export type Row = { label: string; sub?: string; value: string; bar?: number; tone?: 'orig' | 'dim' | 'ok' | 'warn' }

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
}

export const SCENES: Scene[] = [
  {
    id: 'copies',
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
