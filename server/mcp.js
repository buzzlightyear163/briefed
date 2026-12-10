// Builds the BRIEFED MCP server: five read-only tools over live Solana data.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { TOOLS } from './tools.js'

export const SERVER_INFO = { name: 'briefed', title: 'BRIEFED', version: '1.0.0' }

const INSTRUCTIONS = `BRIEFED briefs you on the Solana trenches with live data from DexScreener, Jupiter, GeckoTerminal and Solana RPC.
Use coin_snapshot for price, market cap, volume, liquidity and age of a coin.
Use find_copies when the user asks about copies, clones, the original, or who is "draining" a ticker.
Use check_payouts when a coin or launchpad promises to pay holders and the user wants to know if it really does (needs the fee wallet).
Use stock_link for memes about real companies and their tokenized stocks (e.g. "which memes follow Nvidia?").
Use top_holders for the biggest holders and their share of supply.
Always quote the numbers and the source time. Never present this as financial advice.`

const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }

const DEFS = [
  {
    name: 'coin_snapshot',
    title: 'Coin snapshot',
    description: 'Live snapshot of a Solana coin: price, market cap, 24h volume, liquidity, age, price change and buys/sells. Input a CA (preferred) or a ticker.',
    input: { query: z.string().min(1).describe('Contract address (CA) of the coin, or its ticker like $BONK') },
  },
  {
    name: 'find_copies',
    title: 'Find copies',
    description: 'Finds the original coin and every copy with the same ticker or name on Solana, and how much of the 24h volume each copy drains from the original. Input a name, ticker or CA.',
    input: { query: z.string().min(1).describe('Ticker, name or CA, e.g. "TWO" or a contract address') },
  },
  {
    name: 'check_payouts',
    title: 'Check payouts',
    description: 'Checks whether a coin or launchpad that promises to pay holders actually pays: outgoing payouts from its fee wallet, how often, how much, to how many wallets, versus the promise.',
    input: {
      wallet: z.string().min(32).describe('The fee or treasury wallet that should be paying out'),
      promise: z.string().optional().describe('What was promised, e.g. "hourly", "every 10 min", "50% of fees to holders"'),
    },
  },
  {
    name: 'stock_link',
    title: 'Stock link',
    description: 'Links memecoins about real companies to the company\'s tokenized stock on Solana and scores how closely each meme follows the stock (follow score 0–100, lag in minutes). Input a stock ticker/company or a meme ticker/CA.',
    input: { query: z.string().min(1).describe('A stock like "NVDA" or "Nvidia", or a meme ticker or CA') },
  },
  {
    name: 'top_holders',
    title: 'Top holders',
    description: 'The largest holders of a Solana coin and their share of supply, with pools and bonding curves labelled.',
    input: {
      ca: z.string().min(32).describe('Contract address (CA) of the coin'),
      limit: z.number().int().min(1).max(20).optional().describe('How many holders, 1–20 (default 10)'),
    },
  },
]

export function buildServer() {
  const server = new McpServer(SERVER_INFO, { instructions: INSTRUCTIONS })
  for (const d of DEFS) {
    server.registerTool(
      d.name,
      { title: d.title, description: d.description, inputSchema: d.input, annotations: { title: d.title, ...ro } },
      async (args) => {
        try {
          const { text, data } = await TOOLS[d.name](args)
          return { content: [{ type: 'text', text: `${text}\n\nDATA ${JSON.stringify(data)}` }] }
        } catch (e) {
          return { isError: true, content: [{ type: 'text', text: `BRIEFED couldn't finish ${d.name}: ${e.message || e}` }] }
        }
      },
    )
  }
  return server
}

export const TOOL_LIST = DEFS.map((d) => ({ name: d.name, title: d.title, description: d.description }))
