import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blockchainiqTools,
  blockchainiqMarketBrief,
  blockchainiqEventRisk,
  blockchainiqTradingDayPlan,
} from "../src/tools.js";
import { createBiqPayFetch, BIQ_BASE_URL } from "../src/client.js";

test("exposes the three Blockchain IQ tools", () => {
  assert.deepEqual(Object.keys(blockchainiqTools).sort(), [
    "blockchainiq_event_risk",
    "blockchainiq_market_brief",
    "blockchainiq_trading_day_plan",
  ]);
  for (const t of [
    blockchainiqMarketBrief,
    blockchainiqEventRisk,
    blockchainiqTradingDayPlan,
  ]) {
    assert.equal(typeof (t as any).execute, "function");
    assert.ok((t as any).description.length > 40);
  }
});

test("client refuses to build a pay-fetch without a payer key", () => {
  const saved = process.env.AGENT_PRIVATE_KEY;
  delete process.env.AGENT_PRIVATE_KEY;
  try {
    assert.throws(() => createBiqPayFetch(), /AGENT_PRIVATE_KEY/);
  } finally {
    if (saved) process.env.AGENT_PRIVATE_KEY = saved;
  }
});

test("API base URL points at the Blockchain IQ x402 catalog", () => {
  assert.equal(BIQ_BASE_URL, "https://www.blockchainiq.co/api/x402/v1");
});
