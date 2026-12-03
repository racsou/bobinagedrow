import type { PrintLayoutConfig, StatorProject } from '../types/index.js';

export interface A4ComputedLayout {
  pageWidthMm: number;
  pageHeightMm: number;
  areaXMm: number;
  areaYMm: number;
  areaWidthMm: number;
  areaHeightMm: number;
  diagramRawExtentMm: number;
  scale: number;
  renderedDiagramSizeMm: number;
  renderedOuterDiameterMm: number;
  centerXMm: number;
  centerYMm: number;
  fitsInPrintableArea: boolean;
  verified1to1: boolean;
  warnings: string[];
}

export function computeA4Layout(
  project: StatorProject,
  layout: PrintLayoutConfig,
): A4ComputedLayout {
  const pageWidthMm = layout.orientation === 'portrait' ? 210 : 297;
  const pageHeightMm = layout.orientation === 'portrait' ? 297 : 210;
  const margin = Math.max(0, Math.min(40, layout.marginMm));

  const topReserved =
    layout.showHeader || layout.showSpecifications ? 34 : 4;
  const bottomReserved =
    layout.showSlotDetail || layout.showCalculations || layout.showNotes
      ? 48
      : layout.showCalibrationRuler
        ? 14
        : 4;

  const areaXMm = margin;
  const areaYMm = margin + topReserved;
  const areaWidthMm = Math.max(40, pageWidthMm - margin * 2);
  const areaHeightMm = Math.max(
    40,
    pageHeightMm - margin * 2 - topReserved - bottomReserved,
  );

  const od = project.stator.dimensions.outerDiameterMm;
  const padMm = layout.showDimensions ? Math.max(22, od * 0.28) : Math.max(10, od * 0.14);
  const diagramRawExtentMm = od + padMm * 2;

  const minAreaSide = Math.min(areaWidthMm, areaHeightMm);
  const warnings: string[] = [];

  let scale = 1;
  if (layout.scaleMode === 'actual-1-1') {
    scale = 1;
  } else if (layout.scaleMode === 'custom-scale') {
    scale = Math.max(0.1, Math.min(4, layout.customScalePercent / 100));
  } else {
    // Fit mode respects customizable page occupancy preset (full, half, third, quarter, custom-mm)
    if (layout.sizePreset === 'custom-mm') {
      scale = layout.customTargetDiameterMm / Math.max(10, od);
    } else {
      const presetFactor =
        layout.sizePreset === 'full'
          ? 1.0
          : layout.sizePreset === 'half'
            ? 0.5
            : layout.sizePreset === 'third'
              ? 1 / 3
              : 0.25;
      const targetBoxMm = minAreaSide * presetFactor;
      scale = targetBoxMm / diagramRawExtentMm;
    }
  }

  const renderedDiagramSizeMm = Number((diagramRawExtentMm * scale).toFixed(2));
  const renderedOuterDiameterMm = Number((od * scale).toFixed(2));
  const halfRendered = renderedDiagramSizeMm / 2;

  // Compute anchor center inside printable area
  let centerXMm = areaXMm + areaWidthMm / 2;
  let centerYMm = areaYMm + areaHeightMm / 2;

  const p = layout.placement;
  if (p === 'left' || p === 'top-left' || p === 'bottom-left') {
    centerXMm = areaXMm + halfRendered;
  } else if (p === 'right' || p === 'top-right' || p === 'bottom-right') {
    centerXMm = areaXMm + areaWidthMm - halfRendered;
  }

  if (p === 'top' || p === 'top-left' || p === 'top-right') {
    centerYMm = areaYMm + halfRendered;
  } else if (p === 'bottom' || p === 'bottom-left' || p === 'bottom-right') {
    centerYMm = areaYMm + areaHeightMm - halfRendered;
  }

  centerXMm = Number((centerXMm + layout.offsetXMm).toFixed(2));
  centerYMm = Number((centerYMm + layout.offsetYMm).toFixed(2));

  const fitsInPrintableArea =
    renderedOuterDiameterMm <= areaWidthMm + 0.5 &&
    renderedOuterDiameterMm <= areaHeightMm + 0.5 &&
    centerXMm - renderedOuterDiameterMm / 2 >= margin - 0.5 &&
    centerXMm + renderedOuterDiameterMm / 2 <= pageWidthMm - margin + 0.5 &&
    centerYMm - renderedOuterDiameterMm / 2 >= margin - 0.5 &&
    centerYMm + renderedOuterDiameterMm / 2 <= pageHeightMm - margin + 0.5;

  if (!fitsInPrintableArea) {
    warnings.push(
      `Scaled stator OD (${renderedOuterDiameterMm} mm) exceeds the printable A4 region (${areaWidthMm.toFixed(0)} × ${areaHeightMm.toFixed(0)} mm) at the current placement.`,
    );
  }

  const isExactScaleOne = Math.abs(scale - 1) < 0.0001;
  const verified1to1 = isExactScaleOne && fitsInPrintableArea;

  if (layout.scaleMode === 'actual-1-1' && !verified1to1) {
    warnings.push(
      '1:1 Actual Size cannot be guaranteed because the stator exceeds the printable A4 area. Switch to Landscape, hide optional blocks, or use Fit to Page.',
    );
  }

  return {
    pageWidthMm,
    pageHeightMm,
    areaXMm,
    areaYMm,
    areaWidthMm,
    areaHeightMm,
    diagramRawExtentMm,
    scale: Number(scale.toFixed(4)),
    renderedDiagramSizeMm,
    renderedOuterDiameterMm,
    centerXMm,
    centerYMm,
    fitsInPrintableArea,
    verified1to1,
    warnings,
  };
}
