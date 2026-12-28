# Cursor MCP setup

Endpoint (Streamable HTTP, no API key for the free tier): `https://terms.northstarventurestudio.com/mcp`

## Add the server

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). A copy is in [`mcp.snippet.json`](mcp.snippet.json).

```json
{
  "mcpServers": {
    "terms-oracle": {
      "url": "https://terms.northstarventurestudio.com/mcp"
    }
  }
}
```

Then open Cursor Settings, MCP, and confirm `terms-oracle` shows its two tools.

## Optional rule

Copy [`terms.mdc`](terms.mdc) to `.cursor/rules/terms.mdc` so the agent uses SLA / ToS Red-Flag Analyzer at the right moment.

## Tools

- `analyze_terms_red_flags` — `terms_url` (public https URL) or `terms_text` (200 to 400,000 characters); optional `label`
- `compare_terms_red_flags` — `candidates` (2 to 5), each with `terms_url` or `terms_text` and an optional `label`

| Parameter | Tool | Meaning |
| --- | --- | --- |
| `terms_url` | both | Public https URL of the Terms of Service, SLA or agreement page. Private, local and non-https targets are rejected; redirects are re-validated |
| `terms_text` | both | Plain text or HTML of the terms, 200 to 400,000 characters. Takes precedence over `terms_url` |
| `label` | both | Optional label for the service or document |
| `candidates` | `compare_terms_red_flags` | 2 to 5 objects with `label`, and `terms_url` or `terms_text` |

Free tier: 10 calls/day per IP across both tools, then paid per call via x402 on Base.
