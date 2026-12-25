import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeStatorGeometry,
  routeWireConnections,
  type Point2D,
} from '../../engine/index.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';
import { StatorSvgDiagram } from './StatorSvgDiagram.js';
import { CircularSchematicDiagram } from './CircularSchematicDiagram.js';

export function StatorCanvas() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const project = useDesignerStore((s) => s.project);
  const activeTool = useDesignerStore((s) => s.activeTool);
  const selectedSlotIds = useDesignerStore((s) => s.selectedSlotIds);
  const selectedConnectionId = useDesignerStore((s) => s.selectedConnectionId);
  const connectSourceSlotId = useDesignerStore((s) => s.connectSourceSlotId);
  const hoveredSlotId = useDesignerStore((s) => s.hoveredSlotId);
  const hoveredConnectionId = useDesignerStore((s) => s.hoveredConnectionId);
  const viewport = useDesignerStore((s) => s.viewport);
  const measurePoints = useDesignerStore((s) => s.measurePoints);
  const activeSchematic = useDesignerStore((s) => s.activeSchematic);

  const handleSlotClick = useDesignerStore((s) => s.handleSlotClick);
  const selectConnection = useDesignerStore((s) => s.selectConnection);
  const clearSelection = useDesignerStore((s) => s.clearSelection);
  const setHoveredSlot = useDesignerStore((s) => s.setHoveredSlot);
  const setHoveredConnection = useDesignerStore((s) => s.setHoveredConnection);
  const zoomBy = useDesignerStore((s) => s.zoomBy);
  const panBy = useDesignerStore((s) => s.panBy);
  const addMeasurePoint = useDesignerStore((s) => s.addMeasurePoint);
  const undo = useDesignerStore((s) => s.undo);
  const redo = useDesignerStore((s) => s.redo);

  const [isPanning, setIsPanning] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [cursorSvgPt, setCursorSvgPt] = useState<Point2D | null>(null);
  const panDragRef = useRef<{ x: number; y: number } | null>(null);
  const touchGestureRef = useRef<
    | { mode: 'pan'; x: number; y: number }
    | { mode: 'pinch'; dist: number; midX: number; midY: number }
    | null
  >(null);

  const geometry = useMemo(
    () => computeStatorGeometry(project.stator, project.slots),
    [project.stator, project.slots],
  );

  const routedWires = useMemo(
    () =>
      project.preferences.showWires
        ? routeWireConnections(geometry, project.connections, project.groups)
        : [],
    [geometry, project.connections, project.groups, project.preferences.showWires],
  );

  // Keyboard shortcuts: Escape to clear selection / cancel connect, Ctrl+Z / Ctrl+Y for undo/redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (e.key === 'Escape') {
        clearSelection();
        return;
      }
      if (e.code === 'Space' && !isInput) {
        setSpacePressed(true);
      }
      if ((e.ctrlKey || e.metaKey) && !isInput) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if (
          e.key.toLowerCase() === 'y' ||
          (e.key.toLowerCase() === 'z' && e.shiftKey)
        ) {
          e.preventDefault();
          redo();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [clearSelection, undo, redo]);

  if (activeSchematic) {
    return <CircularSchematicDiagram schematic={activeSchematic} />;
  }

  const od = project.stator.dimensions.outerDiameterMm;
  const baseExtent = od * 1.08;
  const halfSpan = baseExtent / viewport.zoom;
  const viewBoxStr = `${-halfSpan - viewport.panX} ${-halfSpan - viewport.panY} ${halfSpan * 2} ${halfSpan * 2}`;

  function clientToSvgPoint(clientX: number, clientY: number): Point2D | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const scale = Math.min(rect.width, rect.height) / (halfSpan * 2);
    const offsetX = (rect.width - halfSpan * 2 * scale) / 2;
    const offsetY = (rect.height - halfSpan * 2 * scale) / 2;
    const x = (clientX - rect.left - offsetX) / scale - halfSpan - viewport.panX;
    const y = (clientY - rect.top - offsetY) / scale - halfSpan - viewport.panY;
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
  }

  const previewLine = useMemo(() => {
    if (activeTool !== 'connect' || !connectSourceSlotId || !cursorSvgPt) {
      return null;
    }
    const sourceGeom = geometry.slots.find((s) => s.slot.id === connectSourceSlotId);
    if (!sourceGeom) return null;
    return { from: sourceGeom.innerAnchor, to: cursorSvgPt };
  }, [activeTool, connectSourceSlotId, cursorSvgPt, geometry.slots]);

  const effectivePanMode = activeTool === 'pan' || spacePressed;

  return (
    <div className="relative flex-1 min-h-0 bg-white overflow-hidden select-none">
      {/* Mode hint pill */}
      <div className="pointer-events-none absolute top-3 start-3 z-10 flex items-center gap-2">
        <span className="rounded-md border border-[#E2E8F0] bg-white/95 px-2.5 py-1 text-xs font-medium text-[#475569] shadow-xs">
          {activeTool === 'connect'
            ? connectSourceSlotId
              ? `Connect mode: Origin ${connectSourceSlotId.replace('slot-', 'Slot ')} — click destination slot (Esc to cancel)`
              : 'Connect mode: Click first slot to start wire'
            : activeTool === 'measure'
              ? measurePoints.length === 1
                ? 'Measure: Click second point to measure distance (mm)'
                : 'Measure: Click two points on the diagram'
              : effectivePanMode
                ? 'Pan mode: Drag canvas to pan'
                : 'Select mode: Click slot or wire • Shift+Click for multi-select'}
        </span>
      </div>

      {/* Zoom indicator */}
      <div className="pointer-events-none absolute bottom-3 start-3 z-10 rounded-md border border-[#E2E8F0] bg-white/95 px-2.5 py-1 text-xs font-mono-tech text-[#475569]">
        Zoom: {Math.round(viewport.zoom * 100)}%
      </div>

        <svg
        ref={svgRef}
        id="stator-main-svg"
        viewBox={viewBoxStr}
        style={{ touchAction: 'none' }}
        className={`h-full w-full block ${
          effectivePanMode
            ? isPanning
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : activeTool === 'measure'
              ? 'cursor-crosshair'
              : 'cursor-default'
        }`}
        onWheel={(e) => {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
          zoomBy(factor);
        }}
        onMouseDown={(e) => {
          if (effectivePanMode || e.button === 1) {
            setIsPanning(true);
            panDragRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onMouseMove={(e) => {
          if (isPanning && panDragRef.current && svgRef.current) {
            const rect = svgRef.current.getBoundingClientRect();
            const svgPerPx = (halfSpan * 2) / Math.min(rect.width, rect.height);
            const dx = (e.clientX - panDragRef.current.x) * svgPerPx;
            const dy = (e.clientY - panDragRef.current.y) * svgPerPx;
            panDragRef.current = { x: e.clientX, y: e.clientY };
            panBy(dx, dy);
            return;
          }
          if (activeTool === 'connect' && connectSourceSlotId) {
            const pt = clientToSvgPoint(e.clientX, e.clientY);
            if (pt) setCursorSvgPt(pt);
          }
        }}
        onMouseUp={() => {
          setIsPanning(false);
          panDragRef.current = null;
        }}
        onMouseLeave={() => {
          setIsPanning(false);
          panDragRef.current = null;
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            const [t1, t2] = [e.touches[0], e.touches[1]];
            const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
            touchGestureRef.current = {
              mode: 'pinch',
              dist,
              midX: (t1.clientX + t2.clientX) / 2,
              midY: (t1.clientY + t2.clientY) / 2,
            };
          } else if (e.touches.length === 1 && effectivePanMode) {
            const t = e.touches[0];
            touchGestureRef.current = { mode: 'pan', x: t.clientX, y: t.clientY };
            setIsPanning(true);
          }
        }}
        onTouchMove={(e) => {
          const gesture = touchGestureRef.current;
          if (!gesture || !svgRef.current) return;
          const rect = svgRef.current.getBoundingClientRect();
          const minDim = Math.min(rect.width, rect.height);
          if (minDim === 0) return;
          const svgPerPx = (halfSpan * 2) / minDim;

          if (e.touches.length === 2 && gesture.mode === 'pinch') {
            const [t1, t2] = [e.touches[0], e.touches[1]];
            const nextDist = Math.hypot(
              t2.clientX - t1.clientX,
              t2.clientY - t1.clientY,
            );
            const nextMidX = (t1.clientX + t2.clientX) / 2;
            const nextMidY = (t1.clientY + t2.clientY) / 2;
            if (gesture.dist > 0 && nextDist > 0) {
              zoomBy(nextDist / gesture.dist);
            }
            const dx = (nextMidX - gesture.midX) * svgPerPx;
            const dy = (nextMidY - gesture.midY) * svgPerPx;
            panBy(dx, dy);
            touchGestureRef.current = {
              mode: 'pinch',
              dist: nextDist,
              midX: nextMidX,
              midY: nextMidY,
            };
          } else if (e.touches.length === 1 && gesture.mode === 'pan') {
            const t = e.touches[0];
            const dx = (t.clientX - gesture.x) * svgPerPx;
            const dy = (t.clientY - gesture.y) * svgPerPx;
            touchGestureRef.current = { mode: 'pan', x: t.clientX, y: t.clientY };
            panBy(dx, dy);
          }
        }}
        onTouchEnd={() => {
          touchGestureRef.current = null;
          setIsPanning(false);
        }}
        onTouchCancel={() => {
          touchGestureRef.current = null;
          setIsPanning(false);
        }}
        onClick={(e) => {
          if (effectivePanMode) return;
          if (activeTool === 'measure') {
            const pt = clientToSvgPoint(e.clientX, e.clientY);
            if (pt) addMeasurePoint(pt);
            return;
          }
          // Clicking empty canvas space deselects current object
          clearSelection();
        }}
      >
        <defs>
          <marker
            id="stator-arrow-start"
            viewBox="0 0 10 10"
            refX="2"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 10 1.5 L 0 5 L 10 8.5 z" fill="#0CA3FF" />
          </marker>
          <marker
            id="stator-arrow-end"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0CA3FF" />
          </marker>
        </defs>

        <StatorSvgDiagram
          geometry={geometry}
          dimensions={project.stator.dimensions}
          routedWires={routedWires}
          showCenterlines={project.preferences.showCenterlines}
          showDimensions={project.preferences.showDimensions}
          showSlotNumbers={project.preferences.showSlotNumbers}
          showSlotAngles={project.preferences.showSlotAngles}
          showWires={project.preferences.showWires}
          showConnectionLabels={project.preferences.showConnectionLabels}
          selectedSlotIds={selectedSlotIds}
          selectedConnectionId={selectedConnectionId}
          connectSourceSlotId={connectSourceSlotId}
          hoveredSlotId={hoveredSlotId}
          hoveredConnectionId={hoveredConnectionId}
          interactive={!effectivePanMode && activeTool !== 'measure'}
          previewLine={previewLine}
          measurePoints={measurePoints}
          onSlotClick={handleSlotClick}
          onSlotHover={setHoveredSlot}
          onConnectionClick={selectConnection}
          onConnectionHover={setHoveredConnection}
        />
      </svg>
    </div>
  );
}
