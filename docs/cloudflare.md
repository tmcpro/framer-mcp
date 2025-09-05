# Cloudflare Deployment

This project is designed to run locally and behind Cloudflare in production without custom auth logic.

## Overview
- Protect the origin with Cloudflare Access (Zero Trust), including WebSocket routes.
- Set `AUTH_PROVIDER=cf-access` on the server to disable in-app auth.
- Point the Framer plugin to the Cloudflare URL via `VITE_SERVER_BASE_URL`.
- Optional: expose an MCP-compatible façade using a Cloudflare Worker if integrating with Cloudflare Agents.

## Steps
1) Create a Cloudflare Access application for your origin (HTTP + WS).
- Application → Self-hosted → Domain: `mcp.example.com` → Policies: who can access.

2) Deploy server behind Cloudflare (Cloudflare Tunnel, your own host behind Access, or Cloudflare Services).
- Set env vars: `PORT`, `AUTH_PROVIDER=cf-access`, `REQUEST_TIMEOUT_MS`, `QUEUE_MAX` as needed.

3) Configure the plugin to use Cloudflare.
- In `plugin/.env` set `VITE_SERVER_BASE_URL=https://mcp.example.com`.

4) (Optional) Cloudflare Agents Remote MCP
- Follow https://developers.cloudflare.com/agents/guides/remote-mcp-server
- Create a Worker that translates MCP JSON-RPC calls (`tool/list`, `tool_code/invoke`) to this server’s `/v1/tools` and `/v1/invoke`.
- Protect the Worker with Access, or call the server from the Worker using a service binding.

### Worker Adapter (Sketch)

```ts
export default {
  async fetch(req: Request): Promise<Response> {
    const { method, id, params } = await req.json();
    if (method === 'tool/list') {
      const r = await fetch('https://origin.example.com/v1/tools');
      const body = await r.json();
      return jsonRpc({ id, result: body });
    }
    if (method === 'tool_code/invoke') {
      const r = await fetch('https://origin.example.com/v1/invoke', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: params.tool, params: params.params })
      });
      const body = await r.json();
      if (body.ok) return jsonRpc({ id, result: body.result });
      return jsonRpc({ id, error: { code: body.error.code, message: body.error.message } });
    }
    return jsonRpc({ id, error: { code: 'NOT_IMPLEMENTED', message: 'Unknown method' } });
  }
}

function jsonRpc(payload: any) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', ...payload }), { headers: { 'Content-Type': 'application/json' } });
}
```

## Local Development
- Set `AUTH_PROVIDER=none` in `server/.env`.
- Run both processes with `npm run dev` from the repo root.

## Notes
- Do not commit `.env` files. Rotate secrets in production.
- Keep `AUTH_PROVIDER=legacy` only if you need backward compatibility with older clients.
