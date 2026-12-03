import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { DesignServiceError } from '../server/designService.js';
import {
  connectionTypeSchema,
  hexColorSchema,
  statorTypeSchema,
  wireRoutingSideSchema,
} from '../src/types/schemas.js';
import { StatorBridgeClient } from './bridgeClient.js';

function okResult(data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(err: unknown) {
  const payload =
    err instanceof DesignServiceError
      ? { error: err.message, statusCode: err.statusCode, details: err.details }
      : { error: err instanceof Error ? err.message : 'Unknown error' };
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

export function createStatorMcpServer(bridge = new StatorBridgeClient()): McpServer {
  const server = new McpServer({
    name: 'stator-designer-mcp',
    version: '1.0.0',
  });

  server.registerTool(
    'get_current_design',
    {
      title: 'Get Current Stator Design',
      description:
        'Read the full active stator design, computed geometry metrics, and validation issues.',
    },
    async () => {
      try {
        return okResult(await bridge.getCurrentDesign());
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'create_stator',
    {
      title: 'Create Stator Design',
      description:
        'Create a new stator project (archiving the previous design so nothing is silently overwritten).',
      inputSchema: {
        name: z.string().min(1).max(120).optional(),
        type: statorTypeSchema.optional(),
        slotCount: z.number().int().min(2).max(120).optional(),
        outerDiameterMm: z.number().finite().min(20).max(1500).optional(),
        innerDiameterMm: z.number().finite().min(10).max(1400).optional(),
        slotDepthMm: z.number().finite().min(2).max(300).optional(),
        slotWidthMm: z.number().finite().min(1).max(100).optional(),
        slotOpeningMm: z.number().finite().min(0.5).max(80).optional(),
        coreThicknessMm: z.number().finite().min(1).max(1000).optional(),
        savePreviousInArchive: z.boolean().optional(),
      },
    },
    async (args) => {
      try {
        const project = await bridge.createStator({
          name: args.name,
          type: args.type,
          slotCount: args.slotCount,
          savePreviousInArchive: args.savePreviousInArchive,
          dimensions: {
            ...(args.outerDiameterMm !== undefined
              ? { outerDiameterMm: args.outerDiameterMm }
              : {}),
            ...(args.innerDiameterMm !== undefined
              ? { innerDiameterMm: args.innerDiameterMm }
              : {}),
            ...(args.slotDepthMm !== undefined
              ? { slotDepthMm: args.slotDepthMm }
              : {}),
            ...(args.slotWidthMm !== undefined
              ? { slotWidthMm: args.slotWidthMm }
              : {}),
            ...(args.slotOpeningMm !== undefined
              ? { slotOpeningMm: args.slotOpeningMm }
              : {}),
            ...(args.coreThicknessMm !== undefined
              ? { coreThicknessMm: args.coreThicknessMm }
              : {}),
          },
        });
        return okResult({ project });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'update_stator_dimensions',
    {
      title: 'Update Stator Dimensions',
      description:
        'Update millimeter dimensions (OD, ID, slotDepth, slotWidth, slotOpening, coreThickness) with geometry validation.',
      inputSchema: {
        outerDiameterMm: z.number().finite().min(20).max(1500).optional(),
        innerDiameterMm: z.number().finite().min(10).max(1400).optional(),
        slotDepthMm: z.number().finite().min(2).max(300).optional(),
        slotWidthMm: z.number().finite().min(1).max(100).optional(),
        slotOpeningMm: z.number().finite().min(0.5).max(80).optional(),
        coreThicknessMm: z.number().finite().min(1).max(1000).optional(),
      },
    },
    async (args) => {
      try {
        return okResult(await bridge.updateStatorDimensions(args));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'set_slot_count',
    {
      title: 'Set Slot Count',
      description:
        'Change the number of stator slots. Refuses silently removing invalid connections unless forceRemoveInvalidConnections is true.',
      inputSchema: {
        slotCount: z.number().int().min(2).max(120),
        forceRemoveInvalidConnections: z.boolean().optional(),
      },
    },
    async ({ slotCount, forceRemoveInvalidConnections }) => {
      try {
        const project = await bridge.setSlotCount(
          slotCount,
          Boolean(forceRemoveInvalidConnections),
        );
        return okResult({ project });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'get_slot_details',
    {
      title: 'Get Slot Details',
      description:
        'Retrieve a slot’s stable ID, angle, connected wires, and winding groups by slot number (e.g. 1) or slot ID (e.g. "slot-1").',
      inputSchema: {
        slot: z.union([z.number().int().min(1), z.string().min(1)]),
      },
    },
    async ({ slot }) => {
      try {
        return okResult(await bridge.getSlotDetails(slot));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'create_connection',
    {
      title: 'Create Wire Connection',
      description: 'Create an independent slot-to-slot winding wire connection.',
      inputSchema: {
        fromSlot: z.union([z.number().int().min(1), z.string().min(1)]),
        toSlot: z.union([z.number().int().min(1), z.string().min(1)]),
        color: hexColorSchema.optional(),
        thickness: z.number().finite().min(0.4).max(12).optional(),
        connectionType: connectionTypeSchema.optional(),
        groupId: z.string().min(1).nullable().optional(),
        label: z.string().max(40).optional(),
        routingSide: wireRoutingSideSchema.optional(),
      },
    },
    async (args) => {
      try {
        const connection = await bridge.createConnection(args);
        return okResult({ connection });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'delete_connection',
    {
      title: 'Delete Wire Connection',
      description: 'Delete a specific wire connection by its connection ID.',
      inputSchema: {
        connectionId: z.string().min(1),
      },
    },
    async ({ connectionId }) => {
      try {
        return okResult(await bridge.deleteConnection(connectionId));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'update_connection_color',
    {
      title: 'Update Connection Color',
      description: 'Update the HEX color of a single wire connection.',
      inputSchema: {
        connectionId: z.string().min(1),
        color: hexColorSchema,
      },
    },
    async ({ connectionId, color }) => {
      try {
        const connection = await bridge.updateConnectionColor(connectionId, color);
        return okResult({ connection });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'create_winding_group',
    {
      title: 'Create Winding Group',
      description: 'Create a new color-coded winding group (e.g. "Phase U", "#EF4444").',
      inputSchema: {
        name: z.string().min(1).max(60),
        color: hexColorSchema,
      },
    },
    async ({ name, color }) => {
      try {
        const group = await bridge.createWindingGroup(name, color);
        return okResult({ group });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'get_winding_groups',
    {
      title: 'Get Winding Groups',
      description: 'List all winding groups with their connected slots and wire connection IDs.',
    },
    async () => {
      try {
        return okResult({ groups: await bridge.getWindingGroups() });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'export_design',
    {
      title: 'Export Design',
      description: 'Export the active stator design as portable JSON or standalone vector SVG.',
      inputSchema: {
        format: z.enum(['json', 'svg']).default('json'),
      },
    },
    async ({ format }) => {
      try {
        return okResult(await bridge.exportDesign(format));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  return server;
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').slice(-2).join('/'));

if (isMain) {
  const mcpServer = createStatorMcpServer();
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
}
