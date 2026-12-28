# Claude MCP setup

SLA / ToS Red-Flag Analyzer is a remote Streamable HTTP MCP server. No API key is needed for the free tier (10 calls/day per IP across both tools, then paid per call via x402 on Base).

Endpoint: `https://terms.northstarventurestudio.com/mcp`

## Claude Code

```bash
claude mcp add --transport http terms-oracle https://terms.northstarventurestudio.com/mcp
claude mcp list
```

## Claude Desktop

Add to `claude_desktop_config.json` (Settings, Developer, Edit Config). Claude Desktop connects to remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "terms-oracle": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://terms.northstarventurestudio.com/mcp"
      ]
    }
  }
}
```

Restart Claude Desktop after saving.

## Tools

- `analyze_terms_red_flags` — `{"terms_url":"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service","label":"GitHub ToS"}`
- `compare_terms_red_flags` — `{"candidates":[{"label":"Vendor A","terms_text":"Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."},{"label":"Vendor B","terms_text":"You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}`

Ask, for example: "Does this service's terms auto-renew, use binding arbitration, or let the vendor train AI on our content?"

Each result includes an Ed25519-signed receipt. Verify it with [`../verify-receipt`](../verify-receipt/README.md).
