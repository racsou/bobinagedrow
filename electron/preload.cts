import { contextBridge, ipcRenderer } from 'electron';

export interface SaveFilePayload {
  filename: string;
  data: string;
  encoding: 'utf8' | 'base64';
  mimeType: string;
}

export interface ExportPdfPayload {
  orientation: 'portrait' | 'landscape';
  filename: string;
}

contextBridge.exposeInMainWorld('statorDesktop', {
  platform: process.platform,
  saveFile: (payload: SaveFilePayload) =>
    ipcRenderer.invoke('stator:save-file', payload),
  printA4: (orientation: 'portrait' | 'landscape') =>
    ipcRenderer.invoke('stator:print-a4', orientation),
  exportA4Pdf: (payload: ExportPdfPayload) =>
    ipcRenderer.invoke('stator:export-a4-pdf', payload),
});
