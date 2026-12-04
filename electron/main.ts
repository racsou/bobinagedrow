import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type http from 'node:http';
import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from 'electron';
import { createStatorServer } from '../server/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.ELECTRON_DEV === '1';
const devServerUrl = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173';

let mainWindow: BrowserWindow | null = null;
let localHttpServer: http.Server | null = null;

function startOptionalLocalSyncServer(): void {
  const port = Number(process.env.STATOR_SERVER_PORT || 43110);
  const workspaceDir = path.join(app.getPath('userData'), 'stator-workspace');

  try {
    const { httpServer } = createStatorServer(workspaceDir);
    httpServer.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        // Another local sync server (e.g. npm run dev:server) is already running.
        localHttpServer = null;
        return;
      }
      console.error('[stator-desktop] Local sync server error:', err.message);
    });
    httpServer.listen(port, '127.0.0.1', () => {
      localHttpServer = httpServer;
    });
  } catch (err) {
    console.error('[stator-desktop] Could not start local sync server:', err);
  }
}

function createMainWindow(): BrowserWindow {
  const preloadPath = path.join(__dirname, 'preload.cjs');
  const win = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 880,
    minHeight: 620,
    backgroundColor: '#081426',
    title: 'Stator Designer — 2D Motor Stator & Bobinage Study',
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return { action: 'allow' };
    }
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    void win.loadURL(devServerUrl);
  } else {
    const distHtml = path.resolve(__dirname, '../../dist/index.html');
    void win.loadFile(distHtml);
  }

  return win;
}

function registerIpcHandlers(): void {
  ipcMain.handle(
    'stator:save-file',
    async (
      _event,
      payload: {
        filename: string;
        data: string;
        encoding: 'utf8' | 'base64';
        mimeType: string;
      },
    ) => {
      const targetWindow = BrowserWindow.getFocusedWindow() ?? mainWindow;
      const ext = path.extname(payload.filename).replace(/^\./, '');
      const filters = ext
        ? [{ name: `${ext.toUpperCase()} File`, extensions: [ext] }]
        : undefined;

      const saveOptions: Electron.SaveDialogOptions = {
        defaultPath: path.join(app.getPath('documents'), payload.filename),
        filters,
      };
      const result = targetWindow
        ? await dialog.showSaveDialog(targetWindow, saveOptions)
        : await dialog.showSaveDialog(saveOptions);

      if (result.canceled || !result.filePath) {
        return { saved: false, cancelled: true };
      }

      const content =
        payload.encoding === 'base64'
          ? Buffer.from(payload.data, 'base64')
          : Buffer.from(payload.data, 'utf8');
      await fs.writeFile(result.filePath, content);
      return { saved: true, filePath: result.filePath };
    },
  );

  ipcMain.handle(
    'stator:print-a4',
    async (_event, orientation: 'portrait' | 'landscape') => {
      const targetWindow = BrowserWindow.getFocusedWindow() ?? mainWindow;
      if (!targetWindow) return { printed: false };

      return new Promise<{ printed: boolean }>((resolve) => {
        targetWindow.webContents.print(
          {
            silent: false,
            printBackground: true,
            landscape: orientation === 'landscape',
            pageSize: 'A4',
          },
          (success) => {
            resolve({ printed: success });
          },
        );
      });
    },
  );

  ipcMain.handle(
    'stator:export-a4-pdf',
    async (
      _event,
      payload: { orientation: 'portrait' | 'landscape'; filename: string },
    ) => {
      const targetWindow = BrowserWindow.getFocusedWindow() ?? mainWindow;
      if (!targetWindow) return { saved: false };

      const saveOptions: Electron.SaveDialogOptions = {
        defaultPath: path.join(app.getPath('documents'), payload.filename),
        filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
      };
      const result = await dialog.showSaveDialog(targetWindow, saveOptions);
      if (result.canceled || !result.filePath) {
        return { saved: false, cancelled: true };
      }

      const pdfBuffer = await targetWindow.webContents.printToPDF({
        pageSize: 'A4',
        landscape: payload.orientation === 'landscape',
        printBackground: true,
        margins: {
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
        },
      });
      await fs.writeFile(result.filePath, pdfBuffer);
      return { saved: true, filePath: result.filePath };
    },
  );
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  startOptionalLocalSyncServer();
  registerIpcHandlers();
  mainWindow = createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

app.on('before-quit', () => {
  if (localHttpServer) {
    localHttpServer.close();
    localHttpServer = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
