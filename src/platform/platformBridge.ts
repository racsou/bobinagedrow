import { Capacitor, registerPlugin } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export type RuntimePlatform = 'web' | 'electron' | 'android';

export interface DesktopBridge {
  platform: string;
  saveFile: (payload: {
    filename: string;
    data: string;
    encoding: 'utf8' | 'base64';
    mimeType: string;
  }) => Promise<{ saved: boolean; cancelled?: boolean; filePath?: string }>;
  printA4: (orientation: 'portrait' | 'landscape') => Promise<{ printed: boolean }>;
  exportA4Pdf: (payload: {
    orientation: 'portrait' | 'landscape';
    filename: string;
  }) => Promise<{ saved: boolean; cancelled?: boolean; filePath?: string }>;
}

interface StatorPrintPlugin {
  printA4(options: {
    orientation: 'portrait' | 'landscape';
    jobName: string;
  }): Promise<{ started: boolean }>;
}

const StatorPrint = registerPlugin<StatorPrintPlugin>('StatorPrint');

declare global {
  interface Window {
    statorDesktop?: DesktopBridge;
  }
}

export function getRuntimePlatform(): RuntimePlatform {
  if (typeof window !== 'undefined' && window.statorDesktop) {
    return 'electron';
  }
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    return 'android';
  }
  return 'web';
}

export function isMobileNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function contentToBase64(content: string | Blob): Promise<string> {
  if (content instanceof Blob) {
    const buf = await content.arrayBuffer();
    return arrayBufferToBase64(buf);
  }
  const bytes = new TextEncoder().encode(content);
  return arrayBufferToBase64(bytes.buffer);
}

function triggerWebBlobDownload(
  filename: string,
  content: string | Blob,
  mimeType: string,
): void {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ExportFileResult {
  saved: boolean;
  cancelled?: boolean;
  filePath?: string;
}

/**
 * Export a file cleanly across Web (Blob download), Desktop (native Save dialog),
 * and Android (Capacitor Cache write + native Share/Save sheet).
 */
export async function exportPlatformFile(
  filename: string,
  content: string | Blob,
  mimeType: string,
): Promise<ExportFileResult> {
  const platform = getRuntimePlatform();

  if (platform === 'electron' && window.statorDesktop) {
    if (content instanceof Blob) {
      const base64 = await contentToBase64(content);
      return window.statorDesktop.saveFile({
        filename,
        data: base64,
        encoding: 'base64',
        mimeType,
      });
    }
    return window.statorDesktop.saveFile({
      filename,
      data: content,
      encoding: 'utf8',
      mimeType,
    });
  }

  if (platform === 'android') {
    const base64 = await contentToBase64(content);
    await Filesystem.writeFile({
      path: filename,
      data: base64,
      directory: Directory.Cache,
    });
    const uriResult = await Filesystem.getUri({
      path: filename,
      directory: Directory.Cache,
    });
    await Share.share({
      title: filename,
      url: uriResult.uri,
      dialogTitle: `Save or Share ${filename}`,
    });
    return { saved: true, filePath: uriResult.uri };
  }

  triggerWebBlobDownload(filename, content, mimeType);
  return { saved: true };
}

/**
 * Print the current A4 PrintSheet across Web, Desktop (Electron), and Android PrintManager.
 */
export async function printA4Document(
  orientation: 'portrait' | 'landscape',
  jobName = 'Stator_Designer_A4',
): Promise<void> {
  const platform = getRuntimePlatform();

  if (platform === 'electron' && window.statorDesktop) {
    await window.statorDesktop.printA4(orientation);
    return;
  }

  if (platform === 'android') {
    await StatorPrint.printA4({ orientation, jobName });
    return;
  }

  window.print();
}

/**
 * Export A4 sheet directly as an A4 PDF on Electron Desktop.
 */
export async function exportA4PdfDocument(
  orientation: 'portrait' | 'landscape',
  filename: string,
): Promise<ExportFileResult> {
  if (typeof window !== 'undefined' && window.statorDesktop) {
    return window.statorDesktop.exportA4Pdf({ orientation, filename });
  }
  window.print();
  return { saved: true };
}
