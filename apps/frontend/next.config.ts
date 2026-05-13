import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CopilotKit runtime is now hosted directly at /api/copilotkit (see src/app/api/copilotkit/route.ts)
  // No BFF proxy needed.
};

export default nextConfig;
