import type { Hex } from "viem"
import { z } from "zod"

import { envPrivateKeyParam } from "@/evm/modules/common/types.js"

// Common parameters
export const networkParam = z
  .enum(["testnet", "mainnet"])
  .optional()
  .default("testnet")
  .describe("Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet.")

// Falls back to PRIVATE_KEY at call time; see envPrivateKeyParam for why it is not a schema default.
export const privateKeyParam = envPrivateKeyParam(
  "Private key in hex format. Prefer PRIVATE_KEY in the MCP server environment; do not pass in tool parameters when avoidable, as it may be stored in logs or conversation history."
)

export const bucketNameParam = z
  .string()
  .optional()
  .default("created-by-bnbchain-mcp")
  .describe(
    "The bucket name to use. If not provided, will use default 'created-by-bnbchain-mcp'"
  )

/** Positive decimal string for BNB/token amounts (e.g. '0.1', '100'). */
export const positiveAmountParam = z
  .string()
  .regex(
    /^\d+(\.\d+)?$/,
    "Amount must be a positive number (e.g. '0.1' or '100')"
  )
  .refine((v) => Number(v) > 0, "Amount must be greater than zero")
