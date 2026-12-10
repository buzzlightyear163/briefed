// What each tool does, what it takes and what it returns. Used by /tools, /developers and search.
import type { ToolName } from './scenes'

export type Field = { key: string; label: string; placeholder: string; def?: string; optional?: boolean; type?: 'number' }
export type ToolMeta = {
  name: ToolName
  n: string
  title: string
  short: string
  desc: string
  fields: Field[]
  asks: string[]
  returns: string[]
  source: string
  glyph: number
}

export const TOOLS: ToolMeta[] = [
  {
    name: 'find_copies',
    n: '01',
    title: 'Original or copy?',
    short: 'The original, every copy and how much volume each one drains.',
    desc: 'Searches every Solana pair with the same ticker or name. The first one created is the original. Each copy gets a drain %: its share of the whole group’s 24h volume. Copies with no volume today are marked dead.',
    fields: [{ key: 'query', label: 'Ticker, name or CA', placeholder: 'TWO', def: 'TWO' }],
    asks: ['Who’s draining $TWO?', 'Is this CA the original or a copy?'],
    returns: ['original (CA, age, MCAP, 24h volume)', 'copies[] with drain %, volume, MCAP, age', 'drainedPct: share taken by copies', 'youGaveACopy: true if your CA came later'],
    source: 'DexScreener',
    glyph: 19,
  },
  {
    name: 'check_payouts',
    n: '02',
    title: 'Does it really pay?',
    short: 'Promised vs paid, straight from the fee wallet.',
    desc: 'Reads the fee or treasury wallet’s recent transactions. Counts outgoing payouts (SOL and tokens), how often they go out, to how many wallets, and compares that with what was promised. Swaps and buybacks are counted separately.',
    fields: [
      { key: 'wallet', label: 'Fee wallet', placeholder: 'Fee or treasury wallet address' },
      { key: 'promise', label: 'What was promised', placeholder: 'hourly, every 10 min, 50% of fees…', def: 'hourly', optional: true },
    ],
    asks: ['Does this coin really pay holders hourly? Fee wallet …', 'Did this launchpad pay out today?'],
    returns: ['verdict: PAYS AS PROMISED, LATE, NOT PAYING…', 'payouts, paidSol, recipients, typical gap', 'paid vs received %', 'recent payouts with Solscan links'],
    source: 'Helius · Solana RPC',
    glyph: 38,
  },
  {
    name: 'stock_link',
    n: '03',
    title: 'Does it follow the stock?',
    short: 'Memes about real companies, scored against the tokenized stock.',
    desc: 'Links a stock (or a meme about it) to its tokenized version on Solana and scores each meme: follow score 0–100 from 15-minute candles over 24 hours and 7 days, the lag in minutes, and Following, Lagging or Decoupled.',
    fields: [{ key: 'query', label: 'Stock or meme', placeholder: 'NVDA, Tesla, a meme ticker or CA', def: 'NVDA' }],
    asks: ['Which memes follow Nvidia?', 'Does $SI actually track NVDA?'],
    returns: ['stock (ticker, issuer, price, 24h change)', 'memes[] with follow score, lag, status', 'same-direction % of hours'],
    source: 'Jupiter · GeckoTerminal · DexScreener',
    glyph: 28,
  },
  {
    name: 'top_holders',
    n: '04',
    title: 'Who holds it?',
    short: 'The biggest holders and their share of supply.',
    desc: 'Lists the largest holders of a coin and their share of supply, with pools and bonding curves labelled and left out of the wallet total. When the wallet list isn’t available, it returns the holder count and the top-10 share instead.',
    fields: [
      { key: 'ca', label: 'Coin CA', placeholder: 'Contract address', def: '7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump' },
      { key: 'limit', label: 'How many', placeholder: '10', def: '10', optional: true, type: 'number' },
    ],
    asks: ['Who holds the most $TWO?', 'How much do the top 10 wallets own?'],
    returns: ['holders[] (owner, % of supply, label)', 'top10WalletsPct', 'holderCount and distribution (summary mode)'],
    source: 'Solana RPC · GeckoTerminal',
    glyph: 29,
  },
  {
    name: 'coin_snapshot',
    n: '05',
    title: 'The quick read.',
    short: 'Price, market cap, volume, liquidity and age.',
    desc: 'A live snapshot of any Solana coin from all of its pools: price, market cap, 24h volume, liquidity, age, price change over 5m, 1h, 6h and 24h, buys and sells, and whether it’s still on the pump.fun curve.',
    fields: [{ key: 'query', label: 'CA or ticker', placeholder: 'Contract address or $TICKER', def: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' }],
    asks: ['Quick snapshot of this CA', 'How old is $TWO and what’s the volume?'],
    returns: ['price, marketCap, volume24h, liquidity', 'age and createdAt', 'change 5m / 1h / 6h / 24h', 'txns24h buys and sells, pools, links'],
    source: 'DexScreener',
    glyph: 46,
  },
]

export const toolOf = (n: string) => TOOLS.find((t) => t.name === n)
