# blockchainiq-vercel-ai-sdk

[Vercel AI SDK](https://ai-sdk.dev) tools for the
[Blockchain IQ](https://www.blockchainiq.co) x402 pay-per-call crypto data
API. Each tool pays for its own data in **USDC on Base** via the
[x402 protocol](https://www.x402.org) (HTTP 402 → sign an EIP-3009
authorization → retry), gasless for the payer, and returns the payload
together with the **x402 settlement proof** (transaction hash, network,
payer) decoded from the `PAYMENT-RESPONSE` header — so a host agent can
audit exactly what it spent.

Built for the Blockchain IQ Happy Holidays Build Contest (Vercel AI SDK
slot).

## Tools

| Tool | Data | Cost per call |
| --- | --- | --- |
| `blockchainiq_market_brief` | BTC/ETH/SOL/XRP prices with 24h/7d/30d moves, macro & crypto events in the next 48h, risk flags (`GET /api/x402/v1/brief`) | $0.01 |
| `blockchainiq_event_risk` | Scheduled market-moving events for the next 1–90 days, ranked by importance (`GET /api/x402/v1/event-risk`) | $0.05 |
| `blockchainiq_trading_day_plan` | Composite: brief + 48h key events merged into a day plan with both settlement proofs | $0.06 |

## Quick start (make a real paid call)

```bash
git clone https://github.com/garrs27/blockchainiq-vercel-ai-sdk
cd blockchainiq-vercel-ai-sdk
npm install
AGENT_PRIVATE_KEY=0x... npm run example:brief
```

`AGENT_PRIVATE_KEY` is a dedicated Base wallet holding a little USDC —
**never a main wallet, never committed**. The example performs one real
paid call ($0.01) and prints the live brief plus the settlement proof,
e.g. `"transaction": "0x..."` on `eip155:8453` (see `PROOF.md` for a
verified run).

## Use with an LLM

```ts
import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { blockchainiqTools } from "blockchainiq-vercel-ai-sdk";

const { text } = await generateText({
  model: openai("gpt-4o-mini"),
  tools: blockchainiqTools,
  stopWhen: stepCountIs(5),
  prompt: "Summarize today's crypto market using the Blockchain IQ tools.",
});
```

See `examples/chat.ts` (requires `OPENAI_API_KEY`) and
`examples/run-day-plan.ts` for the composite tool.

## Spend safety

- The payer client enforces a per-payment cap (default $0.10; the brief
  tool's calls cost $0.01–$0.06). A resource priced above the cap is
  refused before signing.
- No secrets in the repo: the key comes only from the environment.

## Tests

```bash
npm test
```

Offline unit tests (tool registry, missing-key error, API base URL).

## License

MIT — see `LICENSE`. Market data and analysis from Blockchain IQ, not
investment advice.
