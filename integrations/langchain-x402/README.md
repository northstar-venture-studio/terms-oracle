# LangChain / x402 integration

LangChain.js tools that call the SLA / ToS Red-Flag Analyzer HTTP API. They use the free tier (10 calls/day per IP). When the free tier is exhausted the service returns HTTP 402 with x402 v2 payment requirements; the tools return those requirements to the agent instead of paying automatically.

## Install

```bash
cd integrations/langchain-x402
npm install
npm run demo
```

## Use in an agent

```js
import { termsOracleTools } from "./terms-oracle-tools.mjs";

// Pass termsOracleTools to your LangChain agent or bind them to a tool-calling model.
console.log(termsOracleTools.map((t) => t.name));
```

## Paying after the free tier

`callTermsOracle(tool, input, { paymentSignature })` accepts an x402 `PAYMENT-SIGNATURE` header value produced by your own x402 client and wallet. This kit does not hold keys and does not send payments.

Paid price: $0.005 USDC per call on Base (network `eip155:8453`).

```js
import { callTermsOracle } from "./terms-oracle-tools.mjs";

const result = await callTermsOracle("analyze_terms_red_flags", {"terms_url": "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service", "label": "GitHub ToS"});
if (result.payment_required) {
  // result.payment lists the x402 accepts[] entries: network, asset, amount, payTo.
}
```
