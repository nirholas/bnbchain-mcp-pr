import { describe, expect, it } from "bun:test"

import { getClient, parseText } from "../util"

describe("EVM Contracts Test", async () => {
  const client = await getClient()

  // WBNB contract on BSC
  const WBNB_ADDRESS = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"

  it("read_contract schema is OpenAI-compatible (abi and args have items)", async () => {
    const { tools } = await client.listTools()
    const tool = tools.find((t) => t.name === "read_contract")
    expect(tool).toBeDefined()
    const props = tool?.inputSchema?.properties as Record<string, unknown>
    // OpenAI-compatible validators require array schemas to have an items field
    expect(props?.abi).toHaveProperty("items")
    expect((props?.abi as Record<string, unknown>)?.items).toBeDefined()
    expect(props?.args).toHaveProperty("items")
    expect((props?.args as Record<string, unknown>)?.items).toBeDefined()
  })

  for (const toolName of ["read_contract", "write_contract"]) {
    it(`${toolName} accepts ABI entries and object arguments without a validation error`, async () => {
      const res = await client.callTool({
        name: toolName,
        arguments: {
          contractAddress: WBNB_ADDRESS,
          abi: [
            {
              type: "function",
              name: "balanceOf",
              stateMutability: "view",
              inputs: [{ name: "owner", type: "address" }],
              outputs: [{ name: "", type: "uint256" }]
            }
          ],
          functionName: "balanceOf",
          args: [{ owner: WBNB_ADDRESS }, ["nested"], "plain", 1, true, null],
          network: "not-a-supported-network",
          privateKey: `0x${"11".repeat(32)}`
        }
      })
      const text = JSON.stringify(res.content)
      expect(text).not.toMatch(/Input validation error|Invalid arguments/i)
    })
  }

  it("write_contract schema is OpenAI-compatible (abi and args have items)", async () => {
    const { tools } = await client.listTools()
    const tool = tools.find((t) => t.name === "write_contract")
    expect(tool).toBeDefined()
    const props = tool?.inputSchema?.properties as Record<string, unknown>
    expect(props?.abi).toHaveProperty("items")
    expect((props?.abi as Record<string, unknown>)?.items).toBeDefined()
    expect(props?.args).toHaveProperty("items")
    expect((props?.args as Record<string, unknown>)?.items).toBeDefined()
  })

  it("check if address is contract", async () => {
    const res = await client.callTool({
      name: "is_contract",
      arguments: {
        address: WBNB_ADDRESS,
        network: "bsc"
      }
    })
    const text = res.content?.[0]?.text
    const obj = parseText<{
      isContract: boolean
    }>(text)
    expect(obj.isContract).toBe(true)
  })

  it("read contract name", async () => {
    const res = await client.callTool({
      name: "read_contract",
      arguments: {
        contractAddress: WBNB_ADDRESS,
        abi: [
          {
            constant: true,
            inputs: [],
            name: "name",
            outputs: [{ name: "", type: "string" }],
            payable: false,
            stateMutability: "view",
            type: "function"
          }
        ],
        functionName: "name",
        network: "bsc"
      }
    })
    const text = res.content?.[0]?.text
    const obj = parseText<string>(text)
    expect(obj).toBe("Wrapped BNB")
  })

  it("read contract totalSupply", async () => {
    const res = await client.callTool({
      name: "read_contract",
      arguments: {
        contractAddress: WBNB_ADDRESS,
        abi: [
          {
            constant: true,
            inputs: [],
            name: "totalSupply",
            outputs: [{ name: "", type: "uint256" }],
            payable: false,
            stateMutability: "view",
            type: "function"
          }
        ],
        functionName: "totalSupply",
        network: "bsc"
      }
    })
    const text = res.content?.[0]?.text
    const totalSupply = parseText<bigint>(text)
    expect(BigInt(totalSupply)).toBeTypeOf("bigint")
  })
})
