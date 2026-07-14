'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useCanvasCommands } from '@/features/canvas/canvas.commands';
import type {
  CanvasElement,
  CanvasElementDragSession,
  CanvasPoint,
  CanvasRect,
  CanvasResizeSession,
  CanvasRotateSession,
  CanvasSelectionBox,
  CanvasSelectionBoxSession,
  CanvasTool,
} from '@/features/canvas/types/canvas';
import { createLeaferApp, type LeaferAppHandle } from '@/features/canvas/leafer/createLeaferApp';
import {
  renderMockElements,
  type MockRenderHandle,
} from '@/features/canvas/leafer/renderMockElements';
import {
  getElementById,
  getSelectionBounds,
  hitTestElement,
  normalizeRect,
  selectElementsInRect,
} from '@/features/canvas/leafer/selectionManager';
import {
  canTransformSelection,
  getResizeBounds,
  getRotationFromPoint,
} from '@/features/canvas/leafer/transformManager';

interface CanvasStageProps {
  activeTool: CanvasTool;
  elements: CanvasElement[];
  selectedIds: string[];
  zoom: number;
  pan: CanvasPoint;
}

export function CanvasStage({
  activeTool,
  elements,
  selectedIds,
  zoom,
  pan,
}: CanvasStageProps) {
  const commands = useCanvasCommands();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<LeaferAppHandle | null>(null);
  const renderRef = useRef<MockRenderHandle | null>(null);
  const elementsRef = useRef(elements);
  const selectedIdsRef = useRef(selectedIds);
  const activeToolRef = useRef(activeTool);
  const panRef = useRef(pan);
  const zoomRef = useRef(zoom);
  const commandsRef = useRef(commands);
  const [selectionBox, setSelectionBox] = useState<CanvasSelectionBox>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    visible: false,
  });
  const [resizePreviewBounds, setResizePreviewBounds] = useState<CanvasRect | null>(null);
  const elementDragRef = useRef<CanvasElementDragSession | null>(null);
  const dragPanRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: CanvasPoint;
  } | null>(null);
  const selectionBoxRef = useRef<CanvasSelectionBoxSession | null>(null);
  const resizeRef = useRef<CanvasResizeSession | null>(null);
  const rotateRef = useRef<CanvasRotateSession | null>(null);

  const elementSignature = useMemo(
    () =>
      elements
        .map((element) =>
          [
            element.id,
            element.parentId ?? '',
            element.type,
            element.visible,
            element.locked,
            element.zIndex,
            element.x,
            element.y,
            element.width,
            element.height,
            element.rotation,
            element.opacity,
          ].join(':'),
        )
        .join('|'),
    [elements],
  );

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  useEffect(() => {
    selectedIdsRef.current = selectedIds;
    renderRef.current?.updateSelection(selectedIds);
  }, [selectedIds]);

  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  useEffect(() => {
    commandsRef.current = commands;
  }, [commands]);

  useEffect(() => {
    panRef.current = pan;
    handleRef.current?.setPan(pan);
  }, [pan]);

  useEffect(() => {
    zoomRef.current = zoom;
    handleRef.current?.setZoom(zoom);
    renderRef.current?.updateSelection(selectedIds);
  }, [selectedIds, zoom]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || handleRef.current) return;

    const handle = createLeaferApp(container);
    handleRef.current = handle;
    handle.setZoom(zoomRef.current);
    handle.setPan(panRef.current);

    const animationFrame = window.requestAnimationFrame(() => {
      handle.resize();
    });
    const resize = () => {
      handle.resize();
    };
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      renderRef.current?.destroy();
      renderRef.current = null;
      handle.destroy();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handle = handleRef.current;
    if (!handle) return;

    renderRef.current?.destroy();
    renderRef.current = renderMockElements({
      scene: handle.scene,
      elements: elementsRef.current,
      onSelect: (id, additive) => {
        commandsRef.current.selectElements([id], additive ? 'toggle' : 'replace');
      },
    });
    renderRef.current.updateSelection(selectedIdsRef.current);
  }, [elementSignature]);

  const selectedBounds = useMemo(
    () => getSelectionBounds(elements, selectedIds),
    [elements, selectedIds],
  );
  const visibleBounds = resizePreviewBounds ?? selectedBounds;

  const getScenePoint = (event: React.PointerEvent<HTMLElement>): CanvasPoint => {
    const bounds = rootRef.current?.getBoundingClientRect();
    const left = bounds?.left ?? 0;
    const top = bounds?.top ?? 0;

    return {
      x: (event.clientX - left - panRef.current.x) / zoom,
      y: (event.clientY - top - panRef.current.y) / zoom,
    };
  };

  const sceneRectToStyle = (rect: CanvasRect) => ({
    left: pan.x + rect.x * zoom,
    top: pan.y + rect.y * zoom,
    width: rect.width * zoom,
    height: rect.height * zoom,
  });

  const releasePointer = (pointerId: number) => {
    if (!rootRef.current?.hasPointerCapture(pointerId)) return;
    rootRef.current.releasePointerCapture(pointerId);
  };

  return (
    <div
      ref={rootRef}
      className={`absolute inset-0 z-0 overflow-hidden ${
        activeTool === 'hand' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      }`}
      onPointerDown={(event) => {
        if (activeTool === 'hand') {
          event.preventDefault();
          rootRef.current?.setPointerCapture(event.pointerId);
          dragPanRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            origin: panRef.current,
          };
          return;
        }

        if (activeTool !== 'select') return;

        const point = getScenePoint(event);
        const hitElement = hitTestElement(elementsRef.current, point);
        const additive = event.shiftKey || event.ctrlKey || event.metaKey;

        if (!hitElement) {
          rootRef.current?.setPointerCapture(event.pointerId);
          selectionBoxRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            origin: point,
            additive,
          };
          setSelectionBox({ x: point.x, y: point.y, width: 0, height: 0, visible: true });
          if (!additive) commands.selectElements([]);
          return;
        }

        if (additive) {
          commands.selectElements([hitElement.id], 'toggle');
          return;
        }

        const nextIds = selectedIdsRef.current.includes(hitElement.id)
          ? selectedIdsRef.current
          : [hitElement.id];
        commands.selectElements([hitElement.id], 'replace');

        if (!canTransformSelection(elementsRef.current, nextIds)) return;

        event.preventDefault();
        rootRef.current?.setPointerCapture(event.pointerId);
        elementDragRef.current = {
          pointerId: event.pointerId,
          ids: nextIds,
          startX: event.clientX,
          startY: event.clientY,
          origin: point,
        };
      }}
      onPointerMove={(event) => {
        const elementDrag = elementDragRef.current;
        if (elementDrag && elementDrag.pointerId === event.pointerId) {
          const point = getScenePoint(event);
          const delta = {
            x: point.x - elementDrag.origin.x,
            y: point.y - elementDrag.origin.y,
          };
          commands.moveElements(elementDrag.ids, delta);
          elementDrag.origin = point;
          return;
        }

        const selectionDrag = selectionBoxRef.current;
        if (selectionDrag && selectionDrag.pointerId === event.pointerId) {
          setSelectionBox({
            ...normalizeRect(selectionDrag.origin, getScenePoint(event)),
            visible: true,
          });
          return;
        }

        const resize = resizeRef.current;
        if (resize && resize.pointerId === event.pointerId) {
          setResizePreviewBounds(getResizeBounds(resize.originBounds, resize.handle, getScenePoint(event)));
          return;
        }

        const rotate = rotateRef.current;
        if (rotate && rotate.pointerId === event.pointerId) {
          commands.rotateElement(rotate.id, getRotationFromPoint(rotate.center, getScenePoint(event)));
          return;
        }

        const drag = dragPanRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        commands.setPan({
          x: drag.origin.x + event.clientX - drag.startX,
          y: drag.origin.y + event.clientY - drag.startY,
        });
      }}
      onPointerUp={(event) => {
        if (elementDragRef.current?.pointerId === event.pointerId) {
          elementDragRef.current = null;
          releasePointer(event.pointerId);
          return;
        }

        if (selectionBoxRef.current?.pointerId === event.pointerId) {
          const finalBox = normalizeRect(selectionBoxRef.current.origin, getScenePoint(event));
          const selected = selectElementsInRect(elementsRef.current, finalBox);
          commands.selectElements(selected, selectionBoxRef.current.additive ? 'add' : 'replace');
          selectionBoxRef.current = null;
          setSelectionBox({ x: 0, y: 0, width: 0, height: 0, visible: false });
          releasePointer(event.pointerId);
          return;
        }

        if (resizeRef.current?.pointerId === event.pointerId) {
          if (resizePreviewBounds) {
            commands.resizeSelection(selectedIdsRef.current, resizeRef.current.originBounds, resizePreviewBounds);
          }
          resizeRef.current = null;
          setResizePreviewBounds(null);
          releasePointer(event.pointerId);
          return;
        }

        if (rotateRef.current?.pointerId === event.pointerId) {
          rotateRef.current = null;
          releasePointer(event.pointerId);
          return;
        }

        if (dragPanRef.current?.pointerId === event.pointerId) {
          dragPanRef.current = null;
          releasePointer(event.pointerId);
        }
      }}
      onPointerCancel={() => {
        elementDragRef.current = null;
        dragPanRef.current = null;
        selectionBoxRef.current = null;
        resizeRef.current = null;
        rotateRef.current = null;
        setResizePreviewBounds(null);
        setSelectionBox({ x: 0, y: 0, width: 0, height: 0, visible: false });
      }}
    >
      <div ref={containerRef} className="h-full w-full" />
      {selectionBox.visible && (
        <div
          className="pointer-events-none absolute z-30 border border-blue-500 bg-blue-500/10"
          style={sceneRectToStyle(selectionBox)}
        />
      )}
      {visibleBounds && (
        <div
          className="pointer-events-none absolute z-30 border-2 border-blue-600 bg-blue-500/5"
          style={sceneRectToStyle(visibleBounds)}
        >
          {(['nw', 'ne', 'sw', 'se'] as const).map((handle) => (
            <button
              key={handle}
              type="button"
              title="缩放"
              className={`pointer-events-auto absolute h-3 w-3 rounded-full border border-blue-600 bg-white ${
                handle.includes('n') ? '-top-1.5' : '-bottom-1.5'
              } ${handle.includes('w') ? '-left-1.5' : '-right-1.5'}`}
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (!selectedBounds || !canTransformSelection(elementsRef.current, selectedIdsRef.current)) return;
                rootRef.current?.setPointerCapture(event.pointerId);
                resizeRef.current = {
                  pointerId: event.pointerId,
                  startX: event.clientX,
                  startY: event.clientY,
                  origin: getScenePoint(event),
                  handle,
                  originBounds: selectedBounds,
                };
              }}
            />
          ))}
          {selectedIds.length === 1 && (
            <button
              type="button"
              title="旋转"
              className="pointer-events-auto absolute left-1/2 top-[-34px] h-4 w-4 -translate-x-1/2 rounded-full border border-blue-600 bg-white"
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                const id = selectedIdsRef.current[0];
                const element = getElementById(elementsRef.current, id);
                if (!selectedBounds || !element || element.locked) return;
                rootRef.current?.setPointerCapture(event.pointerId);
                rotateRef.current = {
                  pointerId: event.pointerId,
                  id,
                  center: {
                    x: selectedBounds.x + selectedBounds.width / 2,
                    y: selectedBounds.y + selectedBounds.height / 2,
                  },
                };
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
