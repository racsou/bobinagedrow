import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createStatorServer } from '../server/index.js';
import { StatorBridgeClient } from '../mcp-server/bridgeClient.js';
import { createStatorMcpServer } from '../mcp-server/index.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stator-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Local API Server + MCP SDK Server Integration', () => {
  it('executes all MCP stator tools cleanly through the live local HTTP bridge', async () => {
    const dir = makeTempDir();
    const { httpServer, wss } = createStatorServer(dir);

    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => resolve());
    });

    const port = (httpServer.address() as AddressInfo).port;
    const bridge = new StatorBridgeClient(`http://127.0.0.1:${port}`, dir);
    const mcpServer = createStatorMcpServer(bridge);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: 'test-client', version: '1.0.0' });

    await Promise.all([
      mcpServer.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    try {
      const listed = await mcpClient.listTools();
      const toolNames = listed.tools.map((t) => t.name);
      expect(toolNames).toEqual(
        expect.arrayContaining([
          'get_current_design',
          'create_stator',
          'update_stator_dimensions',
          'set_slot_count',
          'get_slot_details',
          'create_connection',
          'delete_connection',
          'update_connection_color',
          'create_winding_group',
          'get_winding_groups',
          'export_design',
        ]),
      );

      const createdRes = await mcpClient.callTool({
        name: 'create_stator',
        arguments: {
          name: 'Pump 36-Slot',
          type: 'tapered-radial',
          slotCount: 36,
          outerDiameterMm: 140,
          innerDiameterMm: 86,
        },
      });
      expect(createdRes.isError).toBeFalsy();

      const grpRes = await mcpClient.callTool({
        name: 'create_winding_group',
        arguments: { name: 'Phase U', color: '#EF4444' },
      });
      const grpParsed = JSON.parse(
        (grpRes.content as Array<{ text: string }>)[0].text,
      ) as { group: { id: string } };

      const connRes = await mcpClient.callTool({
        name: 'create_connection',
        arguments: {
          fromSlot: 1,
          toSlot: 28,
          groupId: grpParsed.group.id,
          label: '1-28',
        },
      });
      const connParsed = JSON.parse(
        (connRes.content as Array<{ text: string }>)[0].text,
      ) as { connection: { id: string } };

      // Shrinking slots below 28 without force flag must return error instead of silently deleting wire
      const shrinkFail = await mcpClient.callTool({
        name: 'set_slot_count',
        arguments: { slotCount: 24 },
      });
      expect(shrinkFail.isError).toBe(true);

      // Update wire color
      const colorRes = await mcpClient.callTool({
        name: 'update_connection_color',
        arguments: { connectionId: connParsed.connection.id, color: '#2563EB' },
      });
      expect(colorRes.isError).toBeFalsy();

      // Inspect slot details
      const slotRes = await mcpClient.callTool({
        name: 'get_slot_details',
        arguments: { slot: 1 },
      });
      const slotParsed = JSON.parse(
        (slotRes.content as Array<{ text: string }>)[0].text,
      ) as { connectedWires: Array<{ color: string }> };
      expect(slotParsed.connectedWires[0].color).toBe('#2563EB');

      // Export SVG
      const exportRes = await mcpClient.callTool({
        name: 'export_design',
        arguments: { format: 'svg' },
      });
      const exportParsed = JSON.parse(
        (exportRes.content as Array<{ text: string }>)[0].text,
      ) as { format: string; content: string };
      expect(exportParsed.format).toBe('svg');
      expect(exportParsed.content).toContain('Ø140 mm (OD)');

      // Delete connection
      const delRes = await mcpClient.callTool({
        name: 'delete_connection',
        arguments: { connectionId: connParsed.connection.id },
      });
      expect(delRes.isError).toBeFalsy();
    } finally {
      await mcpClient.close();
      await mcpServer.close();
      wss.close();
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    }
  });
});
