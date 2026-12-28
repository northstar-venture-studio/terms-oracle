# Receipt verifier

Zero-dependency Node.js (>= 18.4) helper that checks the Ed25519 signature on a SLA / ToS Red-Flag Analyzer result against the public JWKS (kid `terms-ed25519-2026-12`).

```bash
curl -s -X POST https://terms.northstarventurestudio.com/v1/compare_terms_red_flags \
  -H 'content-type: application/json' \
  -d '{"candidates":[{"label":"Vendor A","terms_text":"Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."},{"label":"Vendor B","terms_text":"You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}' > result.json

node verify-receipt.mjs result.json
```

If no JWKS is given, the verifier fetches `https://terms.northstarventurestudio.com/.well-known/terms-jwks.json`. You can pass a JWKS file or URL as the second argument.

Output is JSON, for example `{"valid":true,"kid":"terms-ed25519-2026-12"}`. Exit code 0 means valid, 1 means invalid or unverifiable, and 2 means a usage or input error.

The signature covers the canonical, key-sorted JSON of the result without its `receipt`, plus `receipt_id`, `receipt_kid`, and `issued_at` taken from the receipt.
