// Temporary: connects to this deployment's own /mcp URL with the official MCP client (same
// Streamable HTTP transport Claude uses) and runs tools/list plus two tool calls.
// GET /api/selftest?snap=<CA or ticker>&copies=<ticker>
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

export async function GET(request) {
  const u = new URL(request.url)
  const target = new URL('/mcp', `https://${request.headers.get('x-forwarded-host') || u.host}`)
  const out = { target: target.href, steps: [] }
  const client = new Client({ name: 'briefed-selftest', version: '1.0.0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(target))
    out.server = client.getServerVersion()
    out.protocol = client.transport?.protocolVersion || null
    const list = await client.listTools()
    out.steps.push({ step: 'tools/list', tools: list.tools.map((t) => t.name) })
    for (const [name, args] of [
      ['coin_snapshot', { query: u.searchParams.get('snap') || 'BONK' }],
      ['find_copies', { query: u.searchParams.get('copies') || 'TWO' }],
    ]) {
      const t0 = Date.now()
      const r = await client.callTool({ name, arguments: args })
      out.steps.push({ step: `tools/call ${name}`, args, ms: Date.now() - t0, isError: !!r.isError, text: r.content?.[0]?.text?.split('\n\nDATA ')[0] })
    }
  } catch (e) {
    out.error = String(e?.message || e)
  } finally {
    await client.close().catch(() => {})
  }
  return new Response(JSON.stringify(out, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
}
