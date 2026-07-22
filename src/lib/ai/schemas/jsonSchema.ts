import { zodToJsonSchema } from "zod-to-json-schema";
import type { ZodType } from "zod/v3";

/**
 * `zod-to-json-schema` only understands the "v3 first-party" internal schema
 * representation (`_def.typeName`). The `zod` package installed in this repo
 * is Zod v4, and importing from the root `"zod"` module gives you the v4
 * schema classes, whose internals `zod-to-json-schema` cannot read (it
 * silently produces an empty `{}` schema). Zod v4 ships a bundled v3-compatible
 * build at the `"zod/v3"` subpath specifically for interop cases like this,
 * so every schema in `src/lib/ai/schemas/*` is built with `import { z } from
 * "zod/v3"` and converted here. These schemas only describe raw LLM JSON
 * output shapes for validation — the real `Resume` type (built with the
 * root, v4 `zod`) is unaffected.
 *
 * We ask for the `"openAi"` target (which OpenAI's Structured Outputs mode
 * requires: every property required, optional fields become nullable,
 * `additionalProperties: false` on every object) and `$refStrategy: "none"`
 * so the schema is fully inlined with no `$ref`/`definitions` indirection.
 */
export function toOpenAIJsonSchema(schema: ZodType): Record<string, unknown> {
  const json = zodToJsonSchema(schema, {
    target: "openAi",
    $refStrategy: "none",
  }) as Record<string, unknown>;

  // Strip the `$schema` meta-key; OpenAI's schema param doesn't expect it.
  const { $schema: _drop, ...rest } = json;
  return rest;
}
