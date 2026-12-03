import type { StatorProject } from '../types/index.js';
import { statorProjectSchema } from '../types/schemas.js';

export type SyncStatus = 'offline' | 'connecting' | 'connected';

export interface SyncClientCallbacks {
  onStatusChange: (status: SyncStatus) => void;
  onRemoteDesign: (project: StatorProject) => void;
}

/**
 * Optional localhost REST + WebSocket client bridging the React app with `server/`
 * so MCP agents and browser stay synchronized without blocking standalone offline usage.
 */
export class LocalSyncClient {
  private ws: WebSocket | null = null;
  private serverUrl = 'http://127.0.0.1:43110';
  private enabled = true;
  private reconnectTimer: number | null = null;
  private pushDebounceTimer: number | null = null;
  private lastSyncedStamp = '';
  private callbacks: SyncClientCallbacks;

  constructor(callbacks: SyncClientCallbacks) {
    this.callbacks = callbacks;
  }

  configure(serverUrl: string, enabled: boolean): void {
    const cleanUrl = serverUrl.replace(/\/+$/, '');
    const changed = cleanUrl !== this.serverUrl || enabled !== this.enabled;
    this.serverUrl = cleanUrl;
    this.enabled = enabled;
    if (changed) {
      this.disconnect();
      if (this.enabled) {
        this.connect();
      }
    }
  }

  connect(): void {
    if (!this.enabled || typeof window === 'undefined') {
      this.callbacks.onStatusChange('offline');
      return;
    }

    this.callbacks.onStatusChange('connecting');
    const wsUrl = this.serverUrl.replace(/^http/, 'ws');

    try {
      const socket = new WebSocket(wsUrl);
      this.ws = socket;

      socket.onopen = () => {
        this.callbacks.onStatusChange('connected');
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            project?: unknown;
          };
          if (msg.type === 'design:updated' && msg.project) {
            const parsed = statorProjectSchema.safeParse(msg.project);
            if (parsed.success) {
              const stamp = `${parsed.data.id}::${parsed.data.updatedAt}`;
              if (stamp !== this.lastSyncedStamp) {
                this.lastSyncedStamp = stamp;
                this.callbacks.onRemoteDesign(parsed.data);
              }
            }
          }
        } catch {
          // Ignore malformed non-JSON frames
        }
      };

      socket.onerror = () => {
        this.callbacks.onStatusChange('offline');
      };

      socket.onclose = () => {
        this.ws = null;
        this.callbacks.onStatusChange('offline');
        if (this.enabled && this.reconnectTimer === null) {
          this.reconnectTimer = window.setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
          }, 4000);
        }
      };
    } catch {
      this.callbacks.onStatusChange('offline');
    }
  }

  disconnect(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pushDebounceTimer !== null) {
      window.clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.onStatusChange('offline');
  }

  schedulePush(project: StatorProject): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const stamp = `${project.id}::${project.updatedAt}`;
    if (stamp === this.lastSyncedStamp) return;

    if (this.pushDebounceTimer !== null) {
      window.clearTimeout(this.pushDebounceTimer);
    }

    this.pushDebounceTimer = window.setTimeout(() => {
      this.pushDebounceTimer = null;
      void this.pushNow(project);
    }, 220);
  }

  async pushNow(project: StatorProject): Promise<void> {
    if (!this.enabled) return;
    const stamp = `${project.id}::${project.updatedAt}`;
    this.lastSyncedStamp = stamp;

    try {
      await fetch(`${this.serverUrl}/api/design/current`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
    } catch {
      // Standalone mode: server offline is completely fine
    }
  }
}
