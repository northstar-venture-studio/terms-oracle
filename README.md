# SLA / ToS Red-Flag Analyzer

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northstar-venture-studio-terms-oracle-7a96b3ea/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northstar-venture-studio-terms-oracle-7a96b3ea)

Deterministic SLA and Terms-of-Service red-flag analysis for purchasing, procurement and signup agents, before they accept or sign a service's terms.

- **`analyze_terms_red_flags`**: scans a public https `terms_url` (SSRF-guarded fetch) or pasted `terms_text` for contract red flags: auto-renewal, cancellation notice periods, price-change rights, unilateral changes to terms, binding arbitration, class-action and jury-trial waivers, AI-training use of customer content, broad content licenses, liability caps, termination for convenience, customer indemnity, uptime SLA and service credits (including their absence), and governing law. Each flag has a severity, a plain-English explanation and a quoted clause with its character offset. Returns a risk score (0-100), risk level, recommendation and category checklist.
- **`compare_terms_red_flags`**: analyzes 2 to 5 candidates with the same scan and ranks them from lowest to highest contract risk, listing high-severity flags per candidate and the categories that differ. Candidates whose terms could not be fetched or were too short are listed unranked.

Every result carries an Ed25519-signed receipt (kid `terms-ed25519-2026-12`).

This repository is the free MIT integration pack: client configuration for Claude and Cursor, a LangChain / x402 example, curl examples, and a receipt verifier. The hosted server is the product; no API key is required for the free tier.

- Live service: https://terms.northstarventurestudio.com
- MCP endpoint (Streamable HTTP): `https://terms.northstarventurestudio.com/mcp`

## Tools and pricing

| Tool | Input | Direct API price |
| --- | --- | --- |
| `analyze_terms_red_flags` | `terms_url` (public https URL) or `terms_text` (200 to 400,000 characters); optional `label` | 10 free calls/day per IP, then $0.005 USDC |
| `compare_terms_red_flags` | `candidates` (2 to 5), each with `terms_url` or `terms_text` and an optional `label` | 10 free calls/day per IP, then $0.005 USDC |

The direct free tier is shared across both tools and counted per IP per UTC day (IPv6 bucketed by /64). Paid direct calls settle in USDC on Base via x402 v2.

| Parameter | Tool | Meaning |
| --- | --- | --- |
| `terms_url` | both | Public https URL of the Terms of Service, SLA or agreement page. Private, local and non-https targets are rejected; redirects are re-validated |
| `terms_text` | both | Plain text or HTML of the terms, 200 to 400,000 characters. Takes precedence over `terms_url` |
| `label` | both | Optional label for the service or document |
| `candidates` | `compare_terms_red_flags` | 2 to 5 objects with `label`, and `terms_url` or `terms_text` |

## Install the MCP server

### Claude Code

```bash
claude mcp add --transport http terms-oracle https://terms.northstarventurestudio.com/mcp
```

See [`integrations/claude-mcp`](integrations/claude-mcp/README.md) for Claude Desktop.

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "terms-oracle": {
      "url": "https://terms.northstarventurestudio.com/mcp"
    }
  }
}
```

See [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md).

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "terms-oracle": {
      "type": "http",
      "url": "https://terms.northstarventurestudio.com/mcp"
    }
  }
}
```

## HTTP and x402

```bash
curl -s -X POST https://terms.northstarventurestudio.com/v1/analyze_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"terms_url":"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service","label":"GitHub ToS"}'

curl -s -X POST https://terms.northstarventurestudio.com/v1/compare_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"candidates":[{"label":"Vendor A","terms_text":"Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."},{"label":"Vendor B","terms_text":"You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}'
```

After the free tier, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header (x402 v2). Retry with a `PAYMENT-SIGNATURE` header; a settled response includes `PAYMENT-RESPONSE`.

## LangChain / x402

```js
import { analyzeTermsRedFlags, compareTermsRedFlags } from "./integrations/langchain-x402/terms-oracle-tools.mjs";

const first = JSON.parse(await analyzeTermsRedFlags.invoke({"terms_url": "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service", "label": "GitHub ToS"}));
const result = JSON.parse(await compareTermsRedFlags.invoke({"candidates": [{"label": "Vendor A", "terms_text": "Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."}, {"label": "Vendor B", "terms_text": "You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}));
if (result.payment_required) {
  // result.payment lists the x402 requirements; nothing is paid automatically.
} else {
  console.log(result);
}
```

See [`integrations/langchain-x402`](integrations/langchain-x402/README.md) for installation.

## Integration kits

| Kit | Path | What it does |
| --- | --- | --- |
| Claude MCP | [`integrations/claude-mcp`](integrations/claude-mcp/README.md) | Adds the remote MCP server to Claude Code and Claude Desktop. |
| Cursor MCP | [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md) | Adds the remote MCP server to Cursor, with a rule for agents. |
| LangChain / x402 | [`integrations/langchain-x402`](integrations/langchain-x402/README.md) | LangChain.js tools that surface x402 payment requirements instead of paying automatically. |
| curl | [`integrations/curl`](integrations/curl/README.md) | Plain HTTP and MCP JSON-RPC examples. |
| Receipt verifier | [`integrations/verify-receipt`](integrations/verify-receipt/README.md) | Verifies Ed25519 receipts against the public JWKS. |

## Verify a receipt

```bash
curl -s -X POST https://terms.northstarventurestudio.com/v1/analyze_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"terms_url":"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service","label":"GitHub ToS"}' > result.json

node integrations/verify-receipt/verify-receipt.mjs result.json https://terms.northstarventurestudio.com/.well-known/terms-jwks.json
```

Exit code 0 means the signature is valid for kid `terms-ed25519-2026-12`.

## Discovery

- Agent discovery: [`/llms.txt`](https://terms.northstarventurestudio.com/llms.txt), [`/.well-known/mcp.json`](https://terms.northstarventurestudio.com/.well-known/mcp.json), [`/.well-known/agent.json`](https://terms.northstarventurestudio.com/.well-known/agent.json), [`/.well-known/agent-card.json`](https://terms.northstarventurestudio.com/.well-known/agent-card.json), [`/openapi.json`](https://terms.northstarventurestudio.com/openapi.json)
- Flag catalog: [`/v1/flags`](https://terms.northstarventurestudio.com/v1/flags)
- Health: [`/health`](https://terms.northstarventurestudio.com/health)
- Receipt public key: [`/.well-known/terms-jwks.json`](https://terms.northstarventurestudio.com/.well-known/terms-jwks.json)
- MCP Registry manifest: [`server.json`](server.json), name `io.github.northstar-venture-studio/terms-oracle`

## Data

The service uses deterministic regular-expression and rule matching over sentence windows, with negation and carve-out suppression. It makes no LLM calls. `terms_url` fetches are https-only, reject private, local and IP-literal hosts, and re-validate every redirect.

PDFs are not parsed; pass the text as `terms_text`. JavaScript-rendered pages may return too little text and are reported as UNVERIFIED. Pattern matching can miss unusual wording, and "termination for convenience" can also match customer-side termination. A flag means matching language was found, not that the clause is enforceable or unfair. Informational only; not legal advice.

## License

The integration pack in this repository is MIT licensed. See [LICENSE](LICENSE).
