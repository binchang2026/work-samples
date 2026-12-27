# Kaizen Engine: where does a process lose time? (remote MCP server)

Send a list of events (which case, which step, start, end). It answers with lead time, working time against waiting time, the step with the longest queue in front of it, rework, hand-offs, uneven steps, work in progress, and up to three fixes ranked by the minutes they would save. The method is lean process improvement; it does not care which industry the log comes from: agent runs, support tickets, order handling, a production line.

- MCP (streamable HTTP, no key): `https://kaizen.bin-086.workers.dev/mcp`, tool `kaizen_analyze`
- Plain HTTP: `POST https://kaizen.bin-086.workers.dev/kaizen` with `{"events":[{"case":"A","step":"cut","start":"2026-12-01T08:00:00Z","end":"2026-12-01T08:10:00Z"}]}`
- A sample log to try: `GET https://kaizen.bin-086.workers.dev/sample`
- OpenAPI: https://kaizen.bin-086.workers.dev/openapi.json

```json
{"mcpServers":{"kaizen":{"type":"http","url":"https://kaizen.bin-086.workers.dev/mcp"}}}
```

## Limits, said plainly

- Up to 2,000 events a call. Times are ISO 8601 or Unix seconds or milliseconds. Optional fields: `who` (to count hand-offs) and `ok` (false marks a failed step).
- Rows it cannot read are returned with the reason. It never guesses a missing time.
- It cannot see overproduction, over-processing or unused skill from a log; the answer says so.
- Nothing you send is stored. The service logs the path, the size of the request and how long it took.
- Version 0.1.0. Free while it is an early version, with no promise of uptime.

Checked with 24 tests against hand-worked cases, and with the official Python MCP client 2.3.0.

By Bin Chang, Flow Chain Tech: https://flowchaintech.com
