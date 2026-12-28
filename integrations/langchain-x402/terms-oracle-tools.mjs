// SLA / ToS Red-Flag Analyzer — LangChain.js tools over the HTTP API, with x402 payment requirements surfaced.
// MIT. Node >= 18. Requires @langchain/core and zod (see package.json).
//
// These tools never pay automatically. While the free tier lasts, a call returns the signed result.
// After the free tier, the service answers HTTP 402; the tool returns the decoded x402 v2 payment
// requirements so the calling agent (or its wallet) can decide whether to pay.
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { pathToFileURL } from "node:url";

export const BASE_URL = process.env.TERMS_ORACLE_BASE_URL || "https://terms.northstarventurestudio.com";

function decodePaymentRequired(header) {
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    try {
      return JSON.parse(header);
    } catch {
      return { raw: header };
    }
  }
}

export async function callTermsOracle(tool, input, { paymentSignature } = {}) {
  const headers = { "content-type": "application/json" };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;
  const res = await fetch(`${BASE_URL}/v1/${tool}`, { method: "POST", headers, body: JSON.stringify(input) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (res.status === 402) {
    return {
      status: 402,
      payment_required: true,
      payment: decodePaymentRequired(res.headers.get("payment-required")),
      body,
      note: "Free tier exhausted. Pay $0.005 USDC on Base via x402 and retry with a PAYMENT-SIGNATURE header.",
    };
  }
  // Return the signed result unchanged so its receipt still verifies.
  return body;
}

const docFields = {
  terms_url: z.string().optional().describe("Public https URL of the Terms of Service / SLA / agreement page."),
  terms_text: z.string().min(200).max(400000).optional().describe("Plain text or HTML of the terms, 200 to 400,000 characters. Takes precedence over terms_url."),
  label: z.string().optional().describe("Optional label for the service or document."),
};

const extractSchema = z.object(docFields);

const compareSchema = z.object({
  candidates: z.array(z.object(docFields)).min(2).max(5).describe("2 to 5 candidates. Each needs terms_url or terms_text."),
});

export const analyzeTermsRedFlags = new DynamicStructuredTool({
  name: "analyze_terms_red_flags",
  description:
    "Use before accepting a service's Terms of Service or SLA: scan for auto-renewal, arbitration, AI-training use, liability caps and other red flags, with quoted clauses. Returns an Ed25519-signed receipt. Not legal advice.",
  schema: extractSchema,
  func: async (input) => JSON.stringify(await callTermsOracle("analyze_terms_red_flags", input)),
});

export const compareTermsRedFlags = new DynamicStructuredTool({
  name: "compare_terms_red_flags",
  description:
    "Use when choosing between 2 to 5 services: rank their terms from lowest to highest contract risk. Returns an Ed25519-signed receipt. Not legal advice.",
  schema: compareSchema,
  func: async (input) => JSON.stringify(await callTermsOracle("compare_terms_red_flags", input)),
});

export const termsOracleTools = [analyzeTermsRedFlags, compareTermsRedFlags];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(await analyzeTermsRedFlags.invoke({"terms_url": "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service", "label": "GitHub ToS"}));
  console.log(await compareTermsRedFlags.invoke({"candidates": [{"label": "Vendor A", "terms_text": "Your subscription will automatically renew for successive periods unless you cancel at least 30 days before the end of the current term. Any dispute shall be resolved by binding arbitration. We may use Customer Content to train our machine learning models."}, {"label": "Vendor B", "terms_text": "You may cancel your subscription at any time and will receive a refund for unused days. Your subscription does not automatically renew. We do not use customer content to train artificial intelligence models. We will provide 99.9% monthly uptime."}]}));
}
