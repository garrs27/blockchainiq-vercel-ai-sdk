import { tool } from "ai";
import { z } from "zod";
import { biqGet } from "./client.js";

/**
 * Vercel AI SDK tools for the Blockchain IQ x402 data API.
 *
 * Every tool pays for its own data in USDC on Base via x402
 * (HTTP 402 -> sign EIP-3009 authorization -> retry), gasless for the
 * payer, and returns the API payload together with the x402 settlement
 * proof (transaction hash, network, payer) decoded from the
 * PAYMENT-RESPONSE header, so a host agent can audit what it spent.
 *
 * The payer key is read from AGENT_PRIVATE_KEY (see src/client.ts).
 */

export const blockchainiqMarketBrief = tool({
  description:
    "Get the Blockchain IQ crypto market brief: BTC, ETH, SOL and XRP prices with 24h/7d/30d moves, scheduled macro and crypto events in the next 48 hours, and short risk flags. Costs $0.01 USDC on Base per call, paid automatically via x402. Takes no input.",
  inputSchema: z.object({}),
  execute: async () => {
    const { data, settlement } = await biqGet("/brief");
    return { brief: data, settlement };
  },
});

export const blockchainiqEventRisk = tool({
  description:
    "Get scheduled market-moving events from Blockchain IQ for the next N days: US data releases (CPI, jobs, GDP, PCE), FOMC, ECB and Bank of Japan decisions, Treasury auctions and dated crypto/regulatory milestones, each ranked by importance (1-3). Costs $0.05 USDC on Base per call, paid automatically via x402.",
  inputSchema: z.object({
    days: z
      .number()
      .int()
      .min(1)
      .max(90)
      .default(7)
      .describe("Look-ahead window in days (1-90, default 7)"),
    minImportance: z
      .number()
      .int()
      .min(1)
      .max(3)
      .default(1)
      .describe("Minimum importance 1-3 (default 1 = everything)"),
  }),
  execute: async ({ days, minImportance }) => {
    const { data, settlement } = await biqGet(
      `/event-risk?days=${days ?? 7}&minImportance=${minImportance ?? 1}`
    );
    return { eventRisk: data, settlement };
  },
});

/**
 * Composite tool: builds a compact "trading day plan" from two paid calls
 * (market brief $0.01 + event risk $0.05 = $0.06 total). It merges the
 * asset snapshot and risk flags from the brief with the highest-importance
 * events of the next 48 hours, and returns both settlement proofs so the
 * total spend is auditable.
 */
export const blockchainiqTradingDayPlan = tool({
  description:
    "Build a one-shot trading day plan from Blockchain IQ data: current BTC/ETH/SOL/XRP snapshot and risk flags (from the market brief) merged with the most important scheduled events of the next 48 hours (from event risk). Makes two paid x402 calls ($0.01 + $0.05 USDC on Base). Takes no input.",
  inputSchema: z.object({}),
  execute: async () => {
    const briefRes = await biqGet("/brief");
    const riskRes = await biqGet("/event-risk?days=2&minImportance=2");
    const brief = briefRes.data as Record<string, unknown>;
    const risk = riskRes.data as Record<string, unknown>;
    return {
      plan: {
        assets: (brief as any)?.assets ?? (brief as any)?.prices ?? brief,
        riskFlags: (brief as any)?.riskFlags ?? (brief as any)?.risks ?? null,
        next48hKeyEvents: risk,
      },
      settlements: [briefRes.settlement, riskRes.settlement],
      totalCostUsd: 0.06,
    };
  },
});

/** All Blockchain IQ tools as one object, ready for generateText/streamText. */
export const blockchainiqTools = {
  blockchainiq_market_brief: blockchainiqMarketBrief,
  blockchainiq_event_risk: blockchainiqEventRisk,
  blockchainiq_trading_day_plan: blockchainiqTradingDayPlan,
};
