# code.updateFile

## Success

### Curl

```bash
curl -X POST "http://localhost:3000/v1/invoke?id=<USER_ID>&secret=<SECRET>" \
  -H 'Content-Type: application/json' \
  -d '{"tool":"code.updateFile","params":{}}'
```

### JavaScript

```javascript
await fetch("http://localhost:3000/v1/invoke?id=<USER_ID>&secret=<SECRET>", {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ tool: 'code.updateFile', params: {} })
});
```

### Response

```json
{ "ok": true, "result": { } }
```

## Error

### Curl

```bash
curl -X POST "http://localhost:3000/v1/invoke?id=<USER_ID>&secret=<SECRET>" \
  -H 'Content-Type: application/json' \
  -d '{"tool":"code.updateFile"}'
# -> 400 BAD_REQUEST
```

### Response

```json
{ "ok": false, "error": { "code": "BAD_REQUEST" } }
```
