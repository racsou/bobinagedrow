import type { StatorProject } from '../types/index.js';
import { computeStatorGeometry } from './statorGeometry.js';
import { routeWireConnections } from './connections/wireRouting.js';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Serialize a StatorProject into a standalone, valid SVG string (`1 unit = 1 mm`).
 * Used by both browser SVG export and the MCP `export_design` tool.
 */
export function buildStandaloneStatorSvg(project: StatorProject): string {
  const geom = computeStatorGeometry(project.stator, project.slots);
  const routedWires = project.preferences.showWires
    ? routeWireConnections(geom, project.connections, project.groups)
    : [];

  const od = project.stator.dimensions.outerDiameterMm;
  const id = project.stator.dimensions.innerDiameterMm;
  const pad = Math.max(22, od * 0.28);
  const halfExtent = geom.outerRadiusMm + pad;
  const size = halfExtent * 2;

  const lines: string[] = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-halfExtent} ${-halfExtent} ${size} ${size}" width="${size}mm" height="${size}mm">`,
  );
  lines.push(`<title>${escapeXml(project.name)}</title>`);
  lines.push(
    `<rect x="${-halfExtent}" y="${-halfExtent}" width="${size}" height="${size}" fill="#FFFFFF" />`,
  );

  // Centerlines
  if (project.preferences.showCenterlines) {
    const clExt = geom.outerRadiusMm + pad * 0.45;
    lines.push(
      `<g stroke="#0CA3FF" stroke-width="0.35" stroke-dasharray="2.5 1.8" opacity="0.75">`,
    );
    lines.push(`<line x1="${-clExt}" y1="0" x2="${clExt}" y2="0" />`);
    lines.push(`<line x1="0" y1="${-clExt}" x2="0" y2="${clExt}" />`);
    lines.push(`</g>`);
    lines.push(`<circle cx="0" cy="0" r="1.2" fill="#0CA3FF" />`);
  }

  // Outer & Inner stator circles
  lines.push(
    `<circle cx="0" cy="0" r="${geom.outerRadiusMm}" fill="none" stroke="#0F172A" stroke-width="0.9" />`,
  );
  lines.push(
    `<circle cx="0" cy="0" r="${geom.innerRadiusMm}" fill="none" stroke="#0F172A" stroke-width="0.9" />`,
  );

  // Slots
  lines.push(`<g stroke="#1E293B" stroke-width="0.65" fill="#FFFFFF">`);
  for (const s of geom.slots) {
    lines.push(`<path d="${s.pathD}" />`);
  }
  lines.push(`</g>`);

  // Slot numbers & optional angles
  if (project.preferences.showSlotNumbers || project.preferences.showSlotAngles) {
    const numFontSize = Math.max(2.2, Math.min(4.2, od * 0.032));
    lines.push(
      `<g font-family="Inter, Arial, sans-serif" text-anchor="middle" dominant-baseline="central">`,
    );
    for (const s of geom.slots) {
      if (project.preferences.showSlotNumbers) {
        lines.push(
          `<text x="${s.labelPoint.x}" y="${s.labelPoint.y}" font-size="${numFontSize}" font-weight="600" fill="#0F172A">${s.slot.number}</text>`,
        );
      }
      if (project.preferences.showSlotAngles) {
        lines.push(
          `<text x="${s.angleLabelPoint.x}" y="${s.angleLabelPoint.y}" font-size="${numFontSize * 0.8}" fill="#475569">${s.slot.displayAngleDeg.toFixed(1)}°</text>`,
        );
      }
    }
    lines.push(`</g>`);
  }

  // Wire connections
  if (routedWires.length > 0) {
    lines.push(`<g fill="none" stroke-linecap="round">`);
    for (const w of routedWires) {
      lines.push(
        `<path d="${w.pathD}" stroke="${escapeXml(w.connection.color)}" stroke-width="${w.connection.thickness}" opacity="0.92" />`,
      );
      lines.push(
        `<circle cx="${w.startPoint.x}" cy="${w.startPoint.y}" r="${Math.max(0.8, w.connection.thickness * 0.55)}" fill="${escapeXml(w.connection.color)}" />`,
      );
      lines.push(
        `<circle cx="${w.endPoint.x}" cy="${w.endPoint.y}" r="${Math.max(0.8, w.connection.thickness * 0.55)}" fill="${escapeXml(w.connection.color)}" />`,
      );
    }
    lines.push(`</g>`);

    if (project.preferences.showConnectionLabels) {
      const lblFont = Math.max(2.1, Math.min(3.4, od * 0.026));
      lines.push(
        `<g font-family="JetBrains Mono, monospace" font-size="${lblFont}" text-anchor="middle" dominant-baseline="central">`,
      );
      for (const w of routedWires) {
        if (!w.connection.label.trim()) continue;
        lines.push(
          `<text x="${w.labelPoint.x}" y="${w.labelPoint.y}" fill="${escapeXml(w.connection.color)}" font-weight="600">${escapeXml(w.connection.label)}</text>`,
        );
      }
      lines.push(`</g>`);
    }
  }

  // Dimensions
  if (project.preferences.showDimensions) {
    const dimFont = Math.max(3.2, od * 0.04);
    const odLineY = -(geom.outerRadiusMm + pad * 0.52);
    const idLineY = geom.outerRadiusMm + pad * 0.52;
    lines.push(`<g stroke="#0CA3FF" stroke-width="0.4" fill="#0CA3FF">`);
    // OD extension lines & dimension bar
    lines.push(
      `<line x1="${-geom.outerRadiusMm}" y1="0" x2="${-geom.outerRadiusMm}" y2="${odLineY - 2}" stroke-dasharray="1.6 1.2" opacity="0.7" />`,
    );
    lines.push(
      `<line x1="${geom.outerRadiusMm}" y1="0" x2="${geom.outerRadiusMm}" y2="${odLineY - 2}" stroke-dasharray="1.6 1.2" opacity="0.7" />`,
    );
    lines.push(
      `<line x1="${-geom.outerRadiusMm}" y1="${odLineY}" x2="${geom.outerRadiusMm}" y2="${odLineY}" />`,
    );
    // ID extension lines & dimension bar
    lines.push(
      `<line x1="${-geom.innerRadiusMm}" y1="0" x2="${-geom.innerRadiusMm}" y2="${idLineY + 2}" stroke-dasharray="1.6 1.2" opacity="0.7" />`,
    );
    lines.push(
      `<line x1="${geom.innerRadiusMm}" y1="0" x2="${geom.innerRadiusMm}" y2="${idLineY + 2}" stroke-dasharray="1.6 1.2" opacity="0.7" />`,
    );
    lines.push(
      `<line x1="${-geom.innerRadiusMm}" y1="${idLineY}" x2="${geom.innerRadiusMm}" y2="${idLineY}" />`,
    );
    lines.push(`</g>`);
    lines.push(
      `<text x="0" y="${odLineY - 2.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${dimFont}" font-weight="700" fill="#081426">Ø${od} mm (OD)</text>`,
    );
    lines.push(
      `<text x="0" y="${idLineY + dimFont + 2}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${dimFont}" font-weight="700" fill="#081426">Ø${id} mm (ID)</text>`,
    );
  }

  lines.push(`</svg>`);
  return lines.join('\n');
}
