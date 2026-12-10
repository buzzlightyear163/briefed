// Plain JSON endpoint for the /tools playground: runs one tool without any AI.
// GET /api/tool?name=coin_snapshot&query=<CA or ticker>
// GET /api/tool?name=check_payouts&wallet=<address>&promise=hourly
// GET /api/tool?name=top_holders&ca=<CA>&limit=10
import { TOOLS } from '../server/tools.js'

const H = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' }

export async function GET(request) {
  const u = new URL(request.url)
  const name = u.searchParams.get('name') || ''
  const fn = TOOLS[name]
  if (!fn) return new Response(JSON.stringify({ ok: false, error: `Unknown tool "${name}".`, tools: Object.keys(TOOLS) }), { status: 400, headers: H })
  const args = Object.fromEntries(u.searchParams.entries())
  delete args.name
  if (args.limit) args.limit = +args.limit
  const t0 = Date.now()
  try {
    const { text, data } = await fn(args)
    return new Response(JSON.stringify({ ok: true, tool: name, ms: Date.now() - t0, text, data }), {
      status: 200,
      headers: { ...H, 'cache-control': 'public, s-maxage=30, stale-while-revalidate=120' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, tool: name, error: String(e?.message || e), tried: u.searchParams.get('debug') ? e?.tried : undefined }), { status: 200, headers: { ...H, 'cache-control': 'no-store' } })
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...H, 'access-control-allow-methods': 'GET, OPTIONS' } })
}
