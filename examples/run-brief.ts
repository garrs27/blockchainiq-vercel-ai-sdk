// Runnable demo: performs ONE real paid call ($0.01 USDC on Base via x402)
// through the Vercel AI SDK market-brief tool and prints the live brief
// plus the on-chain settlement proof.
//
//   AGENT_PRIVATE_KEY=0x... npm run example:brief
import { blockchainiqMarketBrief } from "../src/tools.js";

const result = await (blockchainiqMarketBrief as any).execute({}, {});
console.log(JSON.stringify(result, null, 2));
if (!result?.settlement?.success) {
  console.error("Paid call did not settle successfully");
  process.exit(1);
}
console.log("\nPaid call settled:", result.settlement.transaction);
