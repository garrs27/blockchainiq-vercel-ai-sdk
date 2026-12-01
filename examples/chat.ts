// Optional end-to-end LLM demo: an agent that can call the Blockchain IQ
// tools while answering. Requires OPENAI_API_KEY in addition to
// AGENT_PRIVATE_KEY.
//
//   AGENT_PRIVATE_KEY=0x... OPENAI_API_KEY=sk-... npm run example:chat
import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { blockchainiqTools } from "../src/tools.js";

if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY is not set — skipping chat demo.");
  process.exit(2);
}

const { text } = await generateText({
  model: openai("gpt-4o-mini"),
  tools: blockchainiqTools,
  stopWhen: stepCountIs(5),
  prompt:
    "Using the Blockchain IQ tools, summarize today's crypto market: prices, the most important events in the next 48 hours, and the top risk flags. Mention what the data cost.",
});
console.log(text);
