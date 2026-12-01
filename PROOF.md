# Verified paid call

This repository's example was run for real against the production
Blockchain IQ x402 API on **2026-12-01**, from a fresh clone, through the
Vercel AI SDK market-brief tool. The call paid for itself in USDC on Base
via x402 and returned live data. `npm run build` compiles cleanly and
`npm test` passes (3/3).

## Run

```bash
git clone https://github.com/garrs27/blockchainiq-vercel-ai-sdk
cd blockchainiq-vercel-ai-sdk
npm install
npm run build
AGENT_PRIVATE_KEY=0x… npm run example:brief
```

- Endpoint: `GET https://www.blockchainiq.co/api/x402/v1/brief`
- Price paid: **$0.01 USDC** (x402, gasless EIP-3009 authorization)
- Response: live market brief JSON (BTC/ETH/SOL/XRP prices, upcoming
  macro/regulatory events, risk flags)

## Settlement proof (decoded from the PAYMENT-RESPONSE header)

```json
{
  "success": true,
  "payer": "0x73701fb8B2D544F1A8d853C1c272719E5c476d58",
  "transaction": "0x10b57af34e8035ab304d771e174ffb8e3d54d57f2c927606c95acb50bf9a3c7e",
  "network": "eip155:8453"
}
```

- On-chain verification: transaction receipt status `0x1` (success),
  block **64607269** on Base.
- Explorer: https://basescan.org/tx/0x10b57af34e8035ab304d771e174ffb8e3d54d57f2c927606c95acb50bf9a3c7e
