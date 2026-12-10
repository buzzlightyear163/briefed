// Remote MCP endpoint (Streamable HTTP, stateless). Served at /mcp via a rewrite in vercel.json.
// Add https://<domain>/mcp to Claude as a custom connector. No key needed.
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { buildServer, SERVER_INFO, TOOL_LIST } from '../server/mcp.js'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, mcp-session-id, mcp-protocol-version, last-event-id',
  'access-control-expose-headers': 'mcp-session-id, mcp-protocol-version',
}
const withCors = (res) => {
  const h = new Headers(res.headers)
  for (const [k, v] of Object.entries(CORS)) h.set(k, v)
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h })
}
const json = (obj, status = 200, extra = {}) =>
  withCors(new Response(JSON.stringify(obj, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } }))

export function OPTIONS() {
  return withCors(new Response(null, { status: 204 }))
}

// A browser visiting the URL gets a short note. MCP clients asking for an SSE stream get 405 (stateless server).
export function GET(request) {
  if ((request.headers.get('accept') || '').includes('text/event-stream')) {
    return json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed. This server is stateless: POST JSON-RPC to this URL.' }, id: null }, 405, { allow: 'POST, OPTIONS' })
  }
  return json({ server: SERVER_INFO, transport: 'streamable-http', how: 'Add this URL to Claude as a custom connector (Customize → Connectors → Add custom connector).', tools: TOOL_LIST })
}

export function DELETE() {
  return json({ jsonrpc: '2.0', error: { code: -32000, message: 'No sessions to close.' }, id: null }, 405, { allow: 'POST, OPTIONS' })
}

export async function POST(request) {
  const server = buildServer()
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  try {
    await server.connect(transport)
    const res = await transport.handleRequest(request)
    return withCors(res)
  } catch (e) {
    return json({ jsonrpc: '2.0', error: { code: -32603, message: String(e?.message || e) }, id: null }, 500)
  } finally {
    // JSON responses are complete once handleRequest resolves.
    queueMicrotask(() => server.close().catch(() => {}))
  }
}
