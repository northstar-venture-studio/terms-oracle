# curl examples

Base URL: `https://terms.northstarventurestudio.com`

## Health and discovery

```bash
curl -s https://terms.northstarventurestudio.com/health
curl -s https://terms.northstarventurestudio.com/llms.txt
curl -s https://terms.northstarventurestudio.com/v1/flags
curl -s https://terms.northstarventurestudio.com/.well-known/terms-jwks.json
```

## analyze_terms_red_flags

```bash
curl -s -X POST https://terms.northstarventurestudio.com/v1/analyze_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"terms_url":"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service","label":"GitHub ToS"}'
```

## compare_terms_red_flags

```bash
curl -s -X POST https://terms.northstarventurestudio.com/v1/compare_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"candidates":[{"label":"Vendor A","terms_text":"Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."},{"label":"Vendor B","terms_text":"You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}'
```

| Parameter | Tool | Meaning |
| --- | --- | --- |
| `terms_url` | both | Public https URL of the Terms of Service, SLA or agreement page. Private, local and non-https targets are rejected; redirects are re-validated |
| `terms_text` | both | Plain text or HTML of the terms, 200 to 400,000 characters. Takes precedence over `terms_url` |
| `label` | both | Optional label for the service or document |
| `candidates` | `compare_terms_red_flags` | 2 to 5 objects with `label`, and `terms_url` or `terms_text` |

## MCP over JSON-RPC

```bash
curl -s https://terms.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

curl -s https://terms.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"analyze_terms_red_flags","arguments":{"terms_url":"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service","label":"GitHub ToS"}}}'
```

## Paid calls (x402 v2)

The tools share 10 free calls/day per IP, then cost $0.005 USDC per call on Base. Once the free tier is used, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header. A paying client retries with a `PAYMENT-SIGNATURE` header, and a settled response includes `PAYMENT-RESPONSE`.
