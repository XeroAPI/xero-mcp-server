import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

import { CreateTools } from "./create/index.js";
import { DeleteTools } from "./delete/index.js";
import { GetTools } from "./get/index.js";
import { ListTools } from "./list/index.js";
import { UpdateTools } from "./update/index.js";

function formatToolTitle(name: string): string {
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function registerTools(
  server: McpServer,
  tools: Array<() => { name: string; description: string; schema: Record<string, never>; handler: never }>,
  baseAnnotations: Omit<ToolAnnotations, "title">,
) {
  tools.map((tool) => tool()).forEach((tool) =>
    server.tool(
      tool.name,
      tool.description,
      tool.schema,
      { title: formatToolTitle(tool.name), ...baseAnnotations },
      tool.handler,
    ),
  );
}

export function ToolFactory(server: McpServer) {
  registerTools(server, DeleteTools as never, {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: true,
  });
  registerTools(server, GetTools as never, {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  });
  registerTools(server, CreateTools as never, {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  });
  registerTools(server, ListTools as never, {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  });
  registerTools(server, UpdateTools as never, {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  });
}
