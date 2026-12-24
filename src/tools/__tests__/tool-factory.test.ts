import { describe, expect, it, vi } from "vitest";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

vi.mock("../../clients/xero-client.js", () => ({
  xeroClient: {},
}));

import { ToolFactory } from "../tool-factory.js";

describe("ToolFactory", () => {
  it("registers MCP ToolAnnotations for every CRUD tool group", () => {
    const calls: Array<{ name: string; annotations: ToolAnnotations }> = [];
    const mockServer = {
      tool: vi.fn((name: string, _desc: string, _schema: unknown, annotations: ToolAnnotations) => {
        calls.push({ name, annotations });
      }),
    } as unknown as McpServer;

    ToolFactory(mockServer);

    expect(calls.length).toBeGreaterThan(20);
    for (const { name, annotations } of calls) {
      expect(typeof annotations.title).toBe("string");
      expect(annotations.title!.length).toBeGreaterThan(0);
      expect(typeof annotations.readOnlyHint).toBe("boolean");
      expect(typeof annotations.destructiveHint).toBe("boolean");
      expect(typeof annotations.idempotentHint).toBe("boolean");
      expect(annotations.openWorldHint).toBe(true);

      if (name.startsWith("list-") || name.startsWith("get-")) {
        expect(annotations.readOnlyHint).toBe(true);
        expect(annotations.destructiveHint).toBe(false);
        expect(annotations.idempotentHint).toBe(true);
      } else if (name.startsWith("delete-")) {
        expect(annotations.readOnlyHint).toBe(false);
        expect(annotations.destructiveHint).toBe(true);
      } else if (name.startsWith("create-")) {
        expect(annotations.readOnlyHint).toBe(false);
        expect(annotations.destructiveHint).toBe(false);
        expect(annotations.idempotentHint).toBe(false);
      } else if (name.startsWith("update-")) {
        expect(annotations.readOnlyHint).toBe(false);
        expect(annotations.destructiveHint).toBe(false);
        expect(annotations.idempotentHint).toBe(true);
      }
    }
  });
});
