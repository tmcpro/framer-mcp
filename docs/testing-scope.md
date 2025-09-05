# Framer MCP – API Testing & Page Quality Guide

This document defines **how to test the MCP server & plugin** and **how to enforce page quality** after changes. It is implementation-focused and aligned with the V2 spec.

---

## 1) Preconditions & Test Environments

### 1.1 Preconditions

* Plugin running in Framer; WS connected to server (status: Online).
* MCP URL visible (includes `id` and `secret`).
* Dev server running locally (default `http://localhost:3000`).

### 1.2 Test Environments

* **Local (MVP):** Node server + Framer plugin dev mode.
* **Staging (optional):** Same as local but hosted server (e.g., Cloudflare Worker), plugin in dev.

---

## 2) Manual API Smoke Tests (curl/Postman)

> Replace `ID` and `SECRET` with values from the plugin.

### 2.1 Health & Tools

```bash
curl -s http://localhost:3000/healthz
curl -s http://localhost:3000/v1/tools | jq
```

### 2.2 Create Frame

```bash
curl -s -X POST "http://localhost:3000/v1/invoke?id=ID&secret=SECRET" \
  -H 'Content-Type: application/json' \
  -d '{
    "tool":"nodes.createFrame",
    "params":{ "attrs":{ "name":"Landing", "width":1440, "height":2200, "x":0, "y":0 } }
  }' | jq
```

### 2.3 Add Text & Update

```bash
# Add
curl -s -X POST "http://localhost:3000/v1/invoke?id=ID&secret=SECRET" \
  -H 'Content-Type: application/json' \
  -d '{
    "tool":"nodes.addText",
    "params":{ "parentId":"PARENT", "text":"Hello, world", "attrs":{ "x":80, "y":120 } }
  }' | jq

# Set text
curl -s -X POST "http://localhost:3000/v1/invoke?id=ID&secret=SECRET" \
  -H 'Content-Type: application/json' \
  -d '{
    "tool":"nodes.setText",
    "params":{ "nodeId":"TEXT_ID", "text":"Welcome to Example" }
  }' | jq
```

### 2.4 Insert Component by Name

```bash
curl -s -X POST "http://localhost:3000/v1/invoke?id=ID&secret=SECRET" \
  -H 'Content-Type: application/json' \
  -d '{
    "tool":"components.insertByName",
    "params":{ "name":"NavBar", "attrs":{ "y":0 } }
  }' | jq
```

### 2.5 Idempotency

```bash
curl -s -X POST "http://localhost:3000/v1/invoke?id=ID&secret=SECRET" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: test-123' \
  -d '{"tool":"nodes.createFrame","params":{}}' | jq
# repeat same request with same header → must return identical cached response
```

### 2.6 Error Cases

```bash
# Offline (stop plugin): expect 503 OFFLINE
# Timeout (simulate long op or unplug WS): expect 504 TIMEOUT
# Bad params (wrong nodeId type): 400 BAD_REQUEST
```

---

## 3) Automated API Tests

### 3.1 Server Unit Tests (Jest + supertest)

* Validate endpoints: `/healthz`, `/v1/tools`, `/v1/invoke`.
* Validate auth: missing/invalid `id`/`secret` → 401/403.
* Validate queue: 17th enqueued request → 429 QUEUE\_FULL.
* Validate timeout: simulate missing plugin response → 504 TIMEOUT.
* Validate idempotency: same `Idempotency-Key` returns cached.

**Example pseudo:**

```ts
it('returns TIMEOUT when plugin silent', async () => {
  server.mockPluginDisconnected();
  await request(app)
    .post('/v1/invoke?id=ID&secret=SECRET')
    .send({ tool: 'nodes.createFrame', params: {} })
    .expect(503)
    .expect(res => expect(res.body.error.code).toBe('OFFLINE'));
});
```

### 3.2 Plugin Handler Unit Tests (vitest)

* Mock `framer` API and assert:

  * `nodes.addText` calls `framer.addText` with correct text.
  * `nodes.setText` rejects non-Text nodes with BAD\_REQUEST.
  * `nodes.addImageFromUrl` fetch/upload pipeline error mapping.
  * Attribute normalization (ignore unsupported keys).

### 3.3 Integration Tests (Local E2E)

* Harness spawns server; plugin in dev mode; run a **scenario**:

  1. create page root frame
  2. hero frame + title/subtitle
  3. features wrapper + 3 cards
  4. zoom into view
* Assertions via tool responses (ids present) and **verification calls**:

  * `nodes.getNode` on each id → types match
  * (Optional early) `project.serialize` returns deterministic tree (compare snapshot)

---

## 4) Deterministic Snapshots (Optional but Recommended)

### 4.1 `project.serialize` Tool

* Plugin returns a minimal JSON tree: `{ id, name, type, children:[...], attrs:{ x,y,width,height,fill,name } }`.
* Strip volatile fields (timestamps, internal ids except node ids).
* Unit snapshot: store under `tests/__snapshots__/page.json` and compare via deep-equal.

### 4.2 Naming & Paths

* Enforce deterministic names when creating structures (e.g., `Landing`, `Hero`, `FeatureCard-1..3`).
* Use `nodes.findByPath` in tests to validate placement: `Landing/Hero/Title`.

---

## 5) Visual QA & Regression

### 5.1 Strategy A: Published Site + Playwright

1. (If available) `site.publish` → get preview URL.
2. Playwright captures screenshots at breakpoints: 360×720, 768×1024, 1280×800, 1440×900.
3. Pixel-diff vs golden baselines (threshold ≤ 0.02 total pixel %).

**CLI:**

```bash
pnpm test:e2e:visual
```

### 5.2 Strategy B: Editor Preview (Fallback)

* Open Framer preview manually; capture screenshots with Playwright `page.screenshot()`.
* Baselines stored per viewport.

### 5.3 Golden Baseline Management

* Commit baselines; review diffs in PR (or local git) when changes occur.
* Approve updates only if intentional.

---

## 6) Page Quality Gates (Automated Heuristics)

### 6.1 Accessibility

* **Contrast:** Text contrast ≥ 4.5:1 (normal), 3:1 (≥18pt/14pt bold). Fail labels.
* **Alt Text:** All ImageNodes must have `alt` (non-empty). Auto-suggest from filename if missing.
* **Headings:** Enforce H1 present, descending hierarchy (H1→H2→H3). If using TextNodes, map styles `HeadingXL`,`HeadingL`,`HeadingM` to H-tags.
* **Links & Buttons:** Minimum size 44×44px; tab order reachable; focus visible.

### 6.2 Layout & Spacing

* **Grid/Spacing:** Enforce 4/8px spacing multiples. Flag odd values.
* **Overflow:** No negative `x/y` beyond page safe area; no overlapping text (detect via bbox intersections).
* **Alignment:** Child nodes aligned within parent bounds; gaps consistent.

### 6.3 Typography

* Only use **registered text styles**; no ad-hoc font overrides. Flag nodes without a style.
* Max 2 font families; weights limited to design tokens.

### 6.4 Imagery

* **Resolution:** Intrinsic image width ≥ 1.5× displayed width (for retina). Flag low-DPI.
* **Weight:** Total images on page ≤ 2.5MB (advisory). Largest image ≤ 600KB.

### 6.5 Responsiveness

* Verify critical elements visible (no off-canvas) at breakpoints.
* Hero text wraps without overlap; cards stack at narrow widths.

### 6.6 SEO (if publishing)

* Title length 20–60 chars; meta description 50–160.
* OpenGraph image set; primary H1 text present.

### 6.7 Performance (advisory)

* Defer non-critical custom scripts; avoid blocking head scripts.
* Lazy-load below-the-fold images.

---

## 7) QA Tools (Optional MCP Extensions)

* **qa.listIssues** → Runs all heuristics; returns array of `{ code, nodeId?, message, severity }`.
* **qa.scoreDesign** → Returns aggregate `{ score:0..100, breakdown:{ a11y, layout, type, imagery, responsive, seo } }`.
* **qa.fixAltText** → For images missing alt, set `alt` from filename or provided map.
* **qa.ensureTextStyles** → Map raw text nodes to nearest matching text style by size/weight.

*Implementation:* All run inside plugin by traversing node tree; results returned to client.

---

## 8) Example E2E QA Scenario

1. Build page via API (Section 3.3 scenario).
2. Run **qa.listIssues**; resolve critical issues (e.g., missing alt, contrast).
3. (If available) `site.publish` → capture with Playwright across viewports.
4. Enforce baselines; fail on unexpected diffs or low score (<85).

---

## 9) Checklists

### 9.1 API Testing Checklist

* [ ] Health/Tools endpoints reachable
* [ ] Create Frame returns id
* [ ] Add/Set Text works and type-checked
* [ ] Insert Component by Name works
* [ ] Duplicate/Remove obey selection & parents
* [ ] Idempotency returns cached response
* [ ] Queue backpressure (429) verified
* [ ] Offline (503) & Timeout (504) paths verified

### 9.2 Visual QA Checklist

* [ ] Screenshots captured at 360/768/1280/1440
* [ ] No unexpected pixel diffs (>2%)
* [ ] No overflow/overlap at any viewport

### 9.3 Accessibility Checklist

* [ ] All images have alt
* [ ] Contrast passes (AA)
* [ ] Heading hierarchy valid
* [ ] Interactive targets ≥44px and keyboard-focusable

### 9.4 Responsive & Content Checklist

* [ ] Hero readable across viewports
* [ ] Cards stack/wrap at narrow widths
* [ ] Title & meta description set (if publishing)

---

## 10) Commands & Scripts (suggested)

### 10.1 NPM Scripts

```json
{
  "scripts": {
    "dev": "concurrently \"pnpm --filter server dev\" \"pnpm --filter plugin dev\"",
    "test": "jest",
    "test:server": "jest packages/server",
    "test:plugin": "vitest run packages/plugin",
    "test:e2e": "node scripts/run-scenario.js",
    "test:e2e:visual": "playwright test"
  }
}
```

### 10.2 Scenario Runner (outline)

* `scripts/run-scenario.js` reads a JSON of steps:

```json
[
  { "tool":"nodes.createFrame", "params": {"attrs":{"name":"Landing"}} },
  { "tool":"nodes.createFrame", "params": {"parentId":"$Landing","attrs":{"name":"Hero","height":600}} },
  { "tool":"nodes.addText", "params": {"parentId":"$Hero","text":"Title"} }
]
```

* Runner resolves `$Name` to actual ids via `nodes.findByPath`.

---

## 11) Acceptance Criteria (MVP)

* All core tools pass unit & integration tests.
* Queue/backpressure, timeout, idempotency verified.
* Visual baselines established for demo page at 4 viewports.
* QA heuristics: `qa.listIssues` returns zero **critical** items on demo page.
