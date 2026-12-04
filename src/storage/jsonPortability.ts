import type { StatorProject } from '../types/index.js';
import { statorProjectSchema } from '../types/schemas.js';
import { createProjectId } from '../engine/defaults.js';
import {
  exportPlatformFile,
  type ExportFileResult,
} from '../platform/platformBridge.js';

export function serializeProjectJson(project: StatorProject): string {
  return JSON.stringify(project, null, 2);
}

export type ParseProjectResult =
  | { ok: true; project: StatorProject }
  | { ok: false; error: string };

/**
 * Parse and validate an imported JSON project string using strict Zod schema validation.
 */
export function parseProjectJson(
  rawJson: string,
  options: { assignNewId?: boolean } = {},
): ParseProjectResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File does not contain valid JSON.' };
  }

  const result = statorProjectSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const path = firstIssue?.path.join('.') || 'root';
    return {
      ok: false,
      error: `Invalid Stator Designer project (${path}): ${firstIssue?.message ?? 'schema mismatch'}`,
    };
  }

  const now = new Date().toISOString();
  const project: StatorProject = {
    ...result.data,
    id: options.assignNewId ? createProjectId() : result.data.id,
    updatedAt: now,
  };

  return { ok: true, project };
}

export async function triggerFileDownload(
  filename: string,
  content: string | Blob,
  mimeType: string,
): Promise<ExportFileResult> {
  return exportPlatformFile(filename, content, mimeType);
}

/**
 * Rasterize an SVG markup string cleanly into a high-resolution PNG Blob.
 */
export function exportSvgStringToPng(
  svgString: string,
  pixelSize = 2000,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pixelSize;
      canvas.height = pixelSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not acquire 2D canvas context for PNG export.'));
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, pixelSize, pixelSize);
      ctx.drawImage(img, 0, 0, pixelSize, pixelSize);
      URL.revokeObjectURL(url);

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas failed to generate PNG blob.'));
          return;
        }
        resolve(blob);
      }, 'image/png');
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render SVG into PNG image.'));
    };

    img.src = url;
  });
}
