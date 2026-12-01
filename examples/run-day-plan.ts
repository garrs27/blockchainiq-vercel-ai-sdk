// Runnable demo of the composite tool: two paid calls ($0.06 total) merged
// into a trading day plan.
//
//   AGENT_PRIVATE_KEY=0x... npm run example:day-plan
import { blockchainiqTradingDayPlan } from "../src/tools.js";

const result = await (blockchainiqTradingDayPlan as any).execute({}, {});
console.log(JSON.stringify(result, null, 2));
