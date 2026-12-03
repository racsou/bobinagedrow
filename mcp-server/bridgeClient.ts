import { DesignService, DesignServiceError } from '../server/designService.js';
import type {
  ConnectionType,
  StatorDimensions,
  StatorType,
  WireRoutingSide,
} from '../src/types/index.js';

/**
 * Connects MCP tools to the running local sync HTTP server (`127.0.0.1:43110`)
 * so changes broadcast live to open React UI clients, with automatic fallback
 * to the shared local disk `DesignService` if the HTTP server is not running.
 */
export class StatorBridgeClient {
  private serverUrl: string;
  private localFallback: DesignService;

  constructor(
    serverUrl = process.env.STATOR_SERVER_URL || 'http://127.0.0.1:43110',
    dataDir?: string,
  ) {
    this.serverUrl = serverUrl.replace(/\/+$/, '');
    this.localFallback = new DesignService(dataDir);
  }

  private async callRemote<T>(
    method: string,
    endpoint: string,
    body?: unknown,
  ): Promise<{ usedRemote: true; data: T } | { usedRemote: false }> {
    try {
      const res = await fetch(`${this.serverUrl}${endpoint}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });

      const payload = (await res.json()) as { error?: string; details?: unknown } & T;
      if (!res.ok) {
        throw new DesignServiceError(
          payload.error || `Server error (${res.status})`,
          res.status,
          payload.details,
        );
      }
      return { usedRemote: true, data: payload };
    } catch (err) {
      if (err instanceof DesignServiceError) {
        throw err;
      }
      return { usedRemote: false };
    }
  }

  async getCurrentDesign() {
    const remote = await this.callRemote<ReturnType<DesignService['getCurrentDesign']>>(
      'GET',
      '/api/design/current',
    );
    return remote.usedRemote ? remote.data : this.localFallback.getCurrentDesign();
  }

  async createStator(input: {
    name?: string;
    type?: StatorType;
    slotCount?: number;
    dimensions?: Partial<StatorDimensions>;
    savePreviousInArchive?: boolean;
  }) {
    const remote = await this.callRemote<{ project: ReturnType<DesignService['createStator']> }>(
      'POST',
      '/api/design/stator',
      input,
    );
    return remote.usedRemote
      ? remote.data.project
      : this.localFallback.createStator(input);
  }

  async updateStatorDimensions(patch: Partial<StatorDimensions>) {
    const remote = await this.callRemote<ReturnType<DesignService['updateStatorDimensions']>>(
      'PATCH',
      '/api/design/dimensions',
      patch,
    );
    return remote.usedRemote
      ? remote.data
      : this.localFallback.updateStatorDimensions(patch);
  }

  async setSlotCount(slotCount: number, forceRemoveInvalidConnections = false) {
    const remote = await this.callRemote<{ project: ReturnType<DesignService['setSlotCount']> }>(
      'PATCH',
      '/api/design/slots',
      { slotCount, forceRemoveInvalidConnections },
    );
    return remote.usedRemote
      ? remote.data.project
      : this.localFallback.setSlotCount(slotCount, forceRemoveInvalidConnections);
  }

  async getSlotDetails(slotRef: string | number) {
    const remote = await this.callRemote<ReturnType<DesignService['getSlotDetails']>>(
      'GET',
      `/api/design/slots/${encodeURIComponent(String(slotRef))}`,
    );
    return remote.usedRemote
      ? remote.data
      : this.localFallback.getSlotDetails(slotRef);
  }

  async createConnection(input: {
    fromSlot: string | number;
    toSlot: string | number;
    color?: string;
    thickness?: number;
    connectionType?: ConnectionType;
    groupId?: string | null;
    label?: string;
    routingSide?: WireRoutingSide;
  }) {
    const remote = await this.callRemote<{ connection: ReturnType<DesignService['createConnection']> }>(
      'POST',
      '/api/design/connections',
      input,
    );
    return remote.usedRemote
      ? remote.data.connection
      : this.localFallback.createConnection(input);
  }

  async deleteConnection(connectionId: string) {
    const remote = await this.callRemote<ReturnType<DesignService['deleteConnection']>>(
      'DELETE',
      `/api/design/connections/${encodeURIComponent(connectionId)}`,
    );
    return remote.usedRemote
      ? remote.data
      : this.localFallback.deleteConnection(connectionId);
  }

  async updateConnectionColor(connectionId: string, color: string) {
    const remote = await this.callRemote<{ connection: ReturnType<DesignService['updateConnectionColor']> }>(
      'PATCH',
      `/api/design/connections/${encodeURIComponent(connectionId)}/color`,
      { color },
    );
    return remote.usedRemote
      ? remote.data.connection
      : this.localFallback.updateConnectionColor(connectionId, color);
  }

  async createWindingGroup(name: string, color: string) {
    const remote = await this.callRemote<{ group: ReturnType<DesignService['createWindingGroup']> }>(
      'POST',
      '/api/design/groups',
      { name, color },
    );
    return remote.usedRemote
      ? remote.data.group
      : this.localFallback.createWindingGroup(name, color);
  }

  async getWindingGroups() {
    const remote = await this.callRemote<{ groups: ReturnType<DesignService['getWindingGroups']> }>(
      'GET',
      '/api/design/groups',
    );
    return remote.usedRemote
      ? remote.data.groups
      : this.localFallback.getWindingGroups();
  }

  async exportDesign(format: 'json' | 'svg') {
    const remote = await this.callRemote<ReturnType<DesignService['exportDesign']>>(
      'GET',
      `/api/design/export?format=${format}`,
    );
    return remote.usedRemote
      ? remote.data
      : this.localFallback.exportDesign(format);
  }
}
