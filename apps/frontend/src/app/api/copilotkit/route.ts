/**
 * CopilotKit Runtime — Next.js App Router API Route
 *
 * This hosts the CopilotKit runtime directly inside the Next.js app,
 * eliminating the need for a separate BFF server on port 4010.
 *
 * The runtime handles the AG-UI protocol: agent context, tool calls,
 * and streaming responses between the frontend and AI agents.
 */
import {
  CopilotRuntime,
  copilotRuntimeNextJSAppRouterEndpoint,
  GoogleGenerativeAIAdapter,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const serviceAdapter = new GoogleGenerativeAIAdapter({
  model: "gemini-2.5-flash",
  // The API key is read from process.env.GOOGLE_GENERATIVE_AI_API_KEY by the adapter
});

const runtime = new CopilotRuntime({
  // No remote actions configured
});

export const POST = async (req: NextRequest) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};
