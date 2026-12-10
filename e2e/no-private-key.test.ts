import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import { afterAll, describe, expect, it } from "bun:test"

// The server must list its tools when PRIVATE_KEY is not set at all. The
// private key parameters take their default from that variable, and a default
// of undefined cannot be serialised into a JSON Schema.
describe("tools/list without PRIVATE_KEY", () => {
  const client = new Client({
    name: "bnbchain-mcp-no-private-key-test",
    version: "1.0.0"
  })

  afterAll(async () => {
    await client.close()
  })

  it("lists every tool when PRIVATE_KEY is absent from the environment", async () => {
    const transport = new StdioClientTransport({
      command: process.env.NODE || "node",
      args: ["dist/index.js"],
      env: { LOGLEVEL: "error" }
    })
    await client.connect(transport)

    const { tools } = await client.listTools()
    const names = tools.map((tool) => tool.name)
    expect(tools.length).toBeGreaterThan(0)
    expect(names).toContain("transfer_native_token")
    expect(names).toContain("confirm_transfer")
  })
})
