// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  exportPlatformFile,
  getRuntimePlatform,
  printA4Document,
} from '../src/platform/platformBridge.js';

describe('Platform Bridge', () => {
  afterEach(() => {
    delete (window as { statorDesktop?: unknown }).statorDesktop;
    vi.restoreAllMocks();
  });

  it('defaults to web platform when no native bridge is attached', () => {
    expect(getRuntimePlatform()).toBe('web');
  });

  it('detects electron platform and routes saveFile + printA4 through statorDesktop bridge', async () => {
    const saveFile = vi.fn().mockResolvedValue({ saved: true, filePath: '/tmp/test.svg' });
    const printA4 = vi.fn().mockResolvedValue({ printed: true });
    const exportA4Pdf = vi.fn().mockResolvedValue({ saved: true, filePath: '/tmp/test.pdf' });

    window.statorDesktop = {
      platform: 'linux',
      saveFile,
      printA4,
      exportA4Pdf,
    };

    expect(getRuntimePlatform()).toBe('electron');

    const res = await exportPlatformFile('stator.svg', '<svg />', 'image/svg+xml');
    expect(res.saved).toBe(true);
    expect(saveFile).toHaveBeenCalledWith({
      filename: 'stator.svg',
      data: '<svg />',
      encoding: 'utf8',
      mimeType: 'image/svg+xml',
    });

    await printA4Document('landscape', 'Pump Stator');
    expect(printA4).toHaveBeenCalledWith('landscape');
  });
});
