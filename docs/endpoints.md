# HTTP API

This document describes the REST and WebSocket endpoints exposed by the Framer MCP server.

## Table of Contents

- [Environment Variables](#environment-variables)
- [Health Check](#health-check)
- [Initialize Session](#initialize-session)
- [Tool Manifest](#tool-manifest)
- [Invoke Tool](#invoke-tool)
- [WebSocket Connection](#websocket-connection)
- [Error Codes](#error-codes)
- [Automation Clients](#automation-clients)

## Environment Variables

The server reads configuration from environment variables. In development it loads values from `server/.env` via [`dotenv`](https://www.npmjs.com/package/dotenv). For production deployments, set these variables through your hosting provider and rotate `SERVER_SALT` regularly.

| Variable | Default | Security Notes |
| --- | --- | --- |
| `PORT` | `3000` | Non-sensitive |
| `REQUEST_TIMEOUT_MS` | `5000` | Non-sensitive |
| `QUEUE_MAX` | `16` | Non-sensitive |
| `SERVER_SALT` | `dev-salt-change-me-in-prod` | Treat as secret; rotate in production |
| `IDEMPOTENCY_TTL_MS` | `600000` | Non-sensitive |
| `NODE_ENV` | `development` | Set to `production` in deployments |
| `AUTH_PROVIDER` | `legacy` | `legacy` (id+secret), `none` (local dev), `cf-access` (behind Cloudflare Access) |
| `MAX_IDEMPOTENCY_ENTRIES` | `1000` | Upper bound for idempotency cache size |

## Health Check

**Endpoint:** `GET /healthz`

**Workflow:** Simple readiness probe; run before other calls to ensure the server is available.

### Request

No query parameters, headers, or body.

### Response

`200 OK`

| Field | Type | Description |
|-------|------|-------------|
| status | string | Always `"ok"` when the server is healthy. |

#### Sample

```bash
curl -i http://localhost:3000/healthz
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{ "status": "ok" }
```

### Errors

None.

---

## Initialize Session

**Endpoint:** `POST /v1/session/init`

**Workflow:** Hashes a raw Framer user ID. The returned `userId` is used as `id` in [`/v1/invoke`](#invoke-tool) and `user_id` in [`/v1/connect/plugin`](#websocket-connection).

### Request

**Headers**

| Name | Required | Description |
|------|----------|-------------|
| Content-Type | yes | `application/json` |

**Body**

| Field     | Type   | Required | Description |
|-----------|--------|----------|-------------|
| rawUserId | string | yes      | Framer user ID to be hashed. |

### Response

`200 OK`

| Field | Type | Description |
|-------|------|-------------|
| ok | boolean | `true` on success. |
| result.userId | string | SHA-256 hash of the salted user ID. |

#### Sample

```bash
curl -s -X POST http://localhost:3000/v1/session/init \
  -H 'Content-Type: application/json' \
  -d '{"rawUserId":"user-123"}'
```

```json
{
  "ok": true,
  "result": {
    "userId": "c30488f1698b64251f1ed481a53c1cd598e289786d5321a32c03f4238b10e578"
  }
}
```

### Errors

- `400 BAD_REQUEST` – invalid or missing `rawUserId`.

---

## Tool Manifest


**Endpoint:** `GET /v1/tools`


### Description
Lists available tools along with schemas, examples, and possible error codes.
The root object contains a `version` string that changes whenever tool
definitions are updated. Clients can use this to invalidate cached manifests
when the shape of a tool changes.

Each tool entry provides structured metadata used by automated clients:

| Field | Purpose | Example |
| --- | --- | --- |
| `name` | Unique identifier for the tool. | `"name": "nodes.createFrame"` |
| `description` | Human-readable summary of what the tool does. | `"description": "Creates a new frame node."` |
| `paramsSchema` | JSON Schema describing expected parameters. Helps clients craft well-formed requests. | `"paramsSchema": { "type": "object", "properties": { "attrs": { "type": "object", "properties": { "name": { "type": "string" } } } } }` |
| `resultSchema` | JSON Schema describing the response shape. | `"resultSchema": { "type": "object", "properties": { "node": { "type": "object", "properties": { "id": { "type": "string" }, "type": { "type": "string" } } } } }` |
| `examples` | Array of sample invocations pairing `params` and `result`. | `"examples": [ { "params": { "attrs": { "name": "Landing" } }, "result": { "node": { "id": "123", "type": "FrameNode" } } } ]` |
| `errors` | Array of possible failures with code and message. | `"errors": [ { "code": "BAD_REQUEST", "message": "Invalid parameters" } ]` |

Schemas and examples provide concrete structure and demonstrate valid inputs and
outputs so automated clients can generate accurate API calls and parse
responses.

### Request

No query parameters, headers, or body.

### Response

`200 OK`

| Field | Type | Description |
|-------|------|-------------|
| version | string | Manifest version. |
| tools | array | Tool specifications. |

Each tool object contains:

| Field | Type | Description |
|-------|------|-------------|
| name | string | Tool name to send to `/v1/invoke`. |
| description | string | What the tool does. |
| paramsSchema | object | JSON schema describing `params`. |
| resultSchema | object | JSON schema describing the result. |
| examples | array | Example `{params,result}` pairs. |
| errors | array | Possible error codes from the tool. |

#### Sample

```bash
curl -s http://localhost:3000/v1/tools | jq
```

```json
{
  "version": "2025.08.16",
  "tools": [
    {
      "name": "nodes.createFrame",
      "description": "Creates a new frame node.",
      "paramsSchema": {
        "type": "object",
        "properties": {
          "attrs": {
            "type": "object",
            "properties": {
              "name": { "type": "string" }
            }
          }
        }
      },
      "resultSchema": {
        "type": "object",
        "properties": {
          "node": {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "type": { "type": "string" }
            }
          }
        }
      },
      "examples": [
        {
          "params": { "attrs": { "name": "Landing" } },
          "result": { "node": { "id": "fr_123", "type": "FrameNode" } }
        }
      ],
      "errors": [
        { "code": "BAD_REQUEST", "message": "Invalid parameters" },
        { "code": "INTERNAL", "message": "Unexpected server error" }
      ]
    }
  ]
}
```

Tool examples:
- [nodes.createFrame](examples/nodes.createFrame.md)
- [nodes.addText](examples/nodes.addText.md)
- [nodes.setText](examples/nodes.setText.md)
- [nodes.addImageFromUrl](examples/nodes.addImageFromUrl.md)
- [nodes.addSvg](examples/nodes.addSvg.md)
- [nodes.setAttributes](examples/nodes.setAttributes.md)
- [nodes.getNode](examples/nodes.getNode.md)
- [nodes.remove](examples/nodes.remove.md)
- [nodes.duplicate](examples/nodes.duplicate.md)
- [selection.get](examples/selection.get.md)
- [selection.set](examples/selection.set.md)
- [editor.zoomIntoView](examples/editor.zoomIntoView.md)
- [editor.notify](examples/editor.notify.md)
- [ui.showUI](examples/ui.showUI.md)
- [ui.hideUI](examples/ui.hideUI.md)
- [ui.closePlugin](examples/ui.closePlugin.md)
- [ui.setMenu](examples/ui.setMenu.md)
- [ui.showContextMenu](examples/ui.showContextMenu.md)
- [components.insertByUrl](examples/components.insertByUrl.md)
- [components.insertByName](examples/components.insertByName.md)
- [components.list](examples/components.list.md)
- [project.getInfo](examples/project.getInfo.md)
- [code.createFile](examples/code.createFile.md)
- [code.readFile](examples/code.readFile.md)
- [code.updateFile](examples/code.updateFile.md)
- [code.getFileVersions](examples/code.getFileVersions.md)
- [code.lintFile](examples/code.lintFile.md)
- [code.typecheckFile](examples/code.typecheckFile.md)
- [qa.listIssues](examples/qa.listIssues.md)
- [qa.scoreDesign](examples/qa.scoreDesign.md)
### Errors

None.

---

## Invoke Tool

**Endpoint:** `POST /v1/invoke`

**Workflow:** Executes a tool defined in [`/v1/tools`](#tool-manifest). Requires a plugin to be connected via [`/v1/connect/plugin`](#websocket-connection).

### Query Parameters

| Name   | Required | Description |
|--------|----------|-------------|
| id     | yes (legacy) | Hashed user ID from `/v1/session/init`. Optional when `AUTH_PROVIDER` is `none` or `cf-access`. |
| secret | yes (legacy) | Session secret provided by the plugin. Not used when `AUTH_PROVIDER` is `none` or `cf-access`. |

### Headers

| Name            | Required | Description |
|-----------------|----------|-------------|
| Content-Type     | yes      | `application/json` |
| Idempotency-Key | no       | Prevents accidental duplicate invocations. |

### Body

| Field | Type   | Required | Description |
|-------|--------|----------|-------------|
| tool  | string | yes      | Tool name from `/v1/tools`. |
| params| object | yes      | Arguments conforming to the tool's `paramsSchema`. |

### Response

`200 OK` on success. Error responses use matching HTTP codes and an `error` object.

| Field | Type | Description |
|-------|------|-------------|
| ok | boolean | `true` if the tool succeeded. |
| result | object | Tool-specific payload when `ok` is true. |
| error | object | Present when `ok` is false; includes `code` and `message`. |

#### Sample

```bash
curl -s -X POST "http://localhost:3000/v1/invoke?id=c30488f1698b64251f1ed481a53c1cd598e289786d5321a32c03f4238b10e578&secret=shh-123" \
  -H 'Content-Type: application/json' \
  -d '{"tool":"nodes.createFrame","params":{"attrs":{"name":"Landing","width":1440,"height":1024}}}'
```

```json
{
  "ok": true,
  "result": {
    "node": { "id": "fr_123", "type": "FrameNode" }
  }
}
```

### Errors

- `400 BAD_REQUEST` – malformed request body.
- `401 UNAUTHORIZED` – unknown user ID.
- `403 FORBIDDEN` – secret mismatch.
- `404 NOT_FOUND` – tool not found.
- `429 QUEUE_FULL` – per-user queue limit reached.
- `503 OFFLINE` – plugin not connected.
- `504 TIMEOUT` – plugin did not respond in time.
- `500 INTERNAL` – unexpected server error.

---

## WebSocket Connection

**Endpoint:** `GET /v1/connect/plugin`

**Workflow:** The Framer plugin uses this endpoint to register for tool invocations. Must be called before clients can successfully use `/v1/invoke`.

### Query Parameters

| Name    | Required | Description |
|---------|----------|-------------|
| user_id | yes (legacy) | Hashed user ID from `/v1/session/init`. Optional when `AUTH_PROVIDER` is `none` or `cf-access`. |
| secret  | yes (legacy) | Session secret shared with the client. Not used when `AUTH_PROVIDER` is `none` or `cf-access`. |

### Response

`101 Switching Protocols` – the connection is upgraded to WebSocket. The server then pushes invoke messages:

```json
{ "id": "<invoke-id>", "tool": "nodes.createFrame", "params": { ... } }
```

The plugin must respond with:

```json
{ "id": "<invoke-id>", "ok": true, "result": { ... } }
```

#### Sample

```javascript
const ws = new WebSocket('ws://localhost:3000/v1/connect/plugin?user_id=c30488f1698b64251f1ed481a53c1cd598e289786d5321a32c03f4238b10e578&secret=shh-123');
ws.onopen = () => console.log('connected');
ws.onmessage = evt => console.log('invoke', evt.data);
```

### Errors

- `1002` – invalid URL.
- `1008` – missing `user_id` or `secret`.

---

## Error Codes

| Code        | HTTP Status |
|-------------|-------------|
| BAD_REQUEST | 400 |
| UNAUTHORIZED | 401 |
| FORBIDDEN   | 403 |
| NOT_FOUND   | 404 |
| QUEUE_FULL  | 429 |
| OFFLINE     | 503 |
| TIMEOUT     | 504 |
| INTERNAL    | 500 |

For a machine-readable specification, see [OpenAPI](openapi.yaml).

---

## MCP HTTP JSON-RPC (Optional)

**Endpoint:** `POST /v1/mcp`

Accepts MCP-style JSON-RPC requests for simple adapter implementations (e.g., a Cloudflare Worker):

```json
{ "jsonrpc":"2.0", "id":"1", "method":"tool/list", "params":{} }
```

```json
{ "jsonrpc":"2.0", "id":"2", "method":"tool_code/invoke", "params": { "tool":"project.getInfo", "params":{} } }
```

Response mirrors JSON-RPC result or error.

## Automation Clients

Automated clients typically follow this sequence to control a Framer project:

1. **Check health** – `GET /healthz` to ensure the server is reachable.
2. **Initialize session** – `POST /v1/session/init` with a raw user ID to obtain a hashed `userId`.
3. **Connect plugin** – the Framer plugin opens `GET /v1/connect/plugin` with `user_id` and `secret` so it can receive invocations.
4. **Discover tools** – `GET /v1/tools` to list available actions and their schemas.
5. **Invoke tools** – `POST /v1/invoke` with the desired `tool` and `params`. Use `Idempotency-Key` to retry safely.

This flow allows a model to plan actions (`/v1/tools`) and execute them (`/v1/invoke`) while the plugin handles the actual changes inside Framer.
