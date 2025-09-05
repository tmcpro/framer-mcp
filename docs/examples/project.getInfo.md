# project.getInfo

## Success

### Curl

```bash
curl -X POST "http://localhost:3000/v1/invoke?id=<USER_ID>&secret=<SECRET>" \
  -H 'Content-Type: application/json' \
  -d '{"tool":"project.getInfo","params":{}}'
```

### JavaScript

```javascript
await fetch("http://localhost:3000/v1/invoke?id=<USER_ID>&secret=<SECRET>", {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ tool: 'project.getInfo', params: {} })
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
  -d '{"tool":"project.getInfo"}'
# -> 400 BAD_REQUEST
```

### Response

```json
{ "ok": false, "error": { "code": "BAD_REQUEST" } }
```
