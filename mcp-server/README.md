# Stator Designer — Local MCP Server

This standalone **Model Context Protocol (MCP)** server exposes the **Stator Designer** geometry engine and active project workspace to compatible AI agents (Antigravity, Claude Desktop, Cursor, etc.) over stdio transport using the official `@modelcontextprotocol/sdk`.

## Available MCP Tools

| Tool | Description |
| --- | --- |
| `get_current_design` | Reads the active project, computed slot geometry, and validation issues. |
| `create_stator` | Creates a new stator project (archives the previous project so nothing is silently overwritten). |
| `update_stator_dimensions` | Updates `outerDiameterMm`, `innerDiameterMm`, `slotDepthMm`, `slotWidthMm`, `slotOpeningMm`, or `coreThicknessMm`. |
| `set_slot_count` | Changes slot count safely; rejects shrinking if existing wires would become invalid unless `forceRemoveInvalidConnections: true`. |
| `get_slot_details` | Inspects a slot by number (`1`) or ID (`"slot-1"`), including angle and connected wires. |
| `create_connection` | Draws an independent wire connection between two slots with color, thickness, type, group, and routing side. |
| `delete_connection` | Deletes a wire connection by ID. |
| `update_connection_color` | Updates a single wire connection's HEX color. |
| `create_winding_group` | Creates a new color-coded winding group. |
| `get_winding_groups` | Lists all winding groups with their connected slots and wires. |
| `export_design` | Exports the current design as `json` or standalone `svg`. |

## Client Configuration

Add this entry to your MCP client configuration (e.g., `mcp_config.json` or `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "stator-designer": {
      "command": "npx",
      "args": ["tsx", "/home/parzival/Desktop/projects/bobinagedrow/mcp-server/index.ts"],
      "env": {
        "STATOR_SERVER_URL": "http://127.0.0.1:43110"
      }
    }
  }
}
```

## Live UI Sync vs Standalone Mode

- When `npm run dev:server` (or `npm run dev:all`) is running, MCP tool mutations push through `http://127.0.0.1:43110` and update any open **Stator Designer** browser tab live via WebSocket.
- When the sync HTTP server is not running, the MCP server transparently operates against the shared local workspace file (`.stator-designer/workspace.json`).
