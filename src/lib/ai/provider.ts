import type { AIProvider } from "@/lib/ai/types";
import { OpenAIProvider } from "@/lib/ai/providers/openai";

/**
 * The only supported way to obtain an `AIProvider`. Call sites must import
 * this factory — never a concrete provider class — so swapping/adding
 * providers never requires touching call sites.
 */
export function getAIProvider(): AIProvider {
  const providerName = process.env.AI_PROVIDER ?? "openai";

  switch (providerName) {
    case "openai":
      return new OpenAIProvider();
    default:
      throw new Error(
        `Unknown AI_PROVIDER "${providerName}". Supported providers: "openai".`,
      );
  }
}
