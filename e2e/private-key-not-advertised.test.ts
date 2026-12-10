import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import { afterAll, describe, expect, it } from "bun:test"

// Hardhat's well-known first development key: public test material, never funded on a real chain.
const DEV_KEY =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
const DEV_ADDRESS = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"

// tools/list is sent to every connected client (and from there into model
// context and logs). The PRIVATE_KEY environment variable must never appear in
// it, but tools must still sign with it when the caller omits privateKey.
describe("PRIVATE_KEY stays out of tool schemas", () => {
  const client = new Client({
    name: "bnbchain-mcp-private-key-test",
    version: "1.0.0"
  })

  afterAll(async () => {
    await client.close()
  })

  it("never advertises the environment key and still uses it as the fallback", async () => {
    const transport = new StdioClientTransport({
      command: process.env.NODE || "node",
      args: ["dist/index.js"],
      env: { LOGLEVEL: "error", PRIVATE_KEY: DEV_KEY }
    })
    await client.connect(transport)

    const { tools } = await client.listTools()
    expect(tools.length).toBeGreaterThan(0)
    const listed = JSON.stringify(tools).toLowerCase()
    expect(listed).not.toContain(DEV_KEY.slice(2).toLowerCase())

    const result = await client.callTool({
      name: "get_address_from_private_key",
      arguments: {}
    })
    expect(result.isError).toBeFalsy()
    expect(JSON.stringify(result.content)).toContain(DEV_ADDRESS)
  })
})
