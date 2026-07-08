'use client';

import { useEffect, useMemo, useRef } from 'react';
import { PointerEvent as LeaferPointerEvent } from 'leafer-ui';
import type { CanvasElement, CanvasPoint, CanvasTool } from '@/features/canvas/types/canvas';
import { createLeaferApp, type LeaferAppHandle } from '@/features/canvas/leafer/createLeaferApp';
import {
  renderMockElements,
  type MockRenderHandle,
} from '@/features/canvas/leafer/renderMockElements';

interface CanvasStageProps {
  activeTool: CanvasTool;
  elements: CanvasElement[];
  selectedElementId: string | null;
  zoom: number;
  pan: CanvasPoint;
  onPanChange: (pan: CanvasPoint) => void;
  onSelectElement: (id: string | null) => void;
  onElementMove: (id: string, patch: Pick<CanvasElement, 'x' | 'y'>) => void;
}

export function CanvasStage({
  activeTool,
  elements,
  selectedElementId,
  zoom,
  pan,
  onPanChange,
  onSelectElement,
  onElementMove,
}: CanvasStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<LeaferAppHandle | null>(null);
  const renderRef = useRef<MockRenderHandle | null>(null);
  const elementsRef = useRef(elements);
  const activeToolRef = useRef(activeTool);
  const panRef = useRef(pan);
  const elementDragRef = useRef<{
    pointerId: number;
    id: string;
    startX: number;
    startY: number;
    origin: CanvasPoint;
  } | null>(null);
  const dragPanRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: CanvasPoint;
  } | null>(null);

  const elementSignature = useMemo(
    () =>
      elements
        .map((element) =>
          [
            element.id,
            element.type,
            element.visible,
            element.locked,
            element.zIndex,
            element.width,
            element.height,
          ].join(':'),
        )
        .join('|'),
    [elements],
  );

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  useEffect(() => {
    panRef.current = pan;
    handleRef.current?.setPan(pan);
  }, [pan]);

  useEffect(() => {
    handleRef.current?.setZoom(zoom);
    renderRef.current?.updateSelection(selectedElementId);
  }, [selectedElementId, zoom]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || handleRef.current) return;

    const handle = createLeaferApp(container);
    handleRef.current = handle;
    handle.setZoom(zoom);
    handle.setPan(panRef.current);

    handle.app.on(LeaferPointerEvent.TAP, (event: LeaferPointerEvent) => {
      if (event.target === handle.app) {
        onSelectElement(null);
        renderRef.current?.updateSelection(null);
      }
    });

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
  }, [onSelectElement, pan, zoom]);

  useEffect(() => {
    const handle = handleRef.current;
    if (!handle) return;

    renderRef.current?.destroy();
    renderRef.current = renderMockElements({
      scene: handle.scene,
      elements: elementsRef.current,
      onSelect: onSelectElement,
    });
    renderRef.current.updateSelection(selectedElementId);
  }, [elementSignature, onElementMove, onSelectElement, selectedElementId]);

  return (
    <div
      className={`absolute inset-0 z-0 overflow-hidden ${
        activeTool === 'hand' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      }`}
      onPointerDown={(event) => {
        if (activeTool === 'hand') {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          dragPanRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            origin: panRef.current,
          };
          return;
        }

        if (activeTool !== 'select') return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const sceneX = (event.clientX - bounds.left - panRef.current.x) / zoom;
        const sceneY = (event.clientY - bounds.top - panRef.current.y) / zoom;
        const hitElement = [...elementsRef.current]
          .filter((element) => element.visible)
          .sort((a, b) => b.zIndex - a.zIndex)
          .find(
            (element) =>
              sceneX >= element.x &&
              sceneX <= element.x + element.width &&
              sceneY >= element.y &&
              sceneY <= element.y + element.height,
          );

        if (!hitElement) {
          onSelectElement(null);
          renderRef.current?.updateSelection(null);
          return;
        }

        onSelectElement(hitElement.id);
        renderRef.current?.updateSelection(hitElement.id);

        if (hitElement.locked) return;

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        elementDragRef.current = {
          pointerId: event.pointerId,
          id: hitElement.id,
          startX: event.clientX,
          startY: event.clientY,
          origin: { x: hitElement.x, y: hitElement.y },
        };
      }}
      onPointerMove={(event) => {
        const elementDrag = elementDragRef.current;
        if (elementDrag && elementDrag.pointerId === event.pointerId) {
          const patch = {
            x: Math.round(elementDrag.origin.x + (event.clientX - elementDrag.startX) / zoom),
            y: Math.round(elementDrag.origin.y + (event.clientY - elementDrag.startY) / zoom),
          };
          renderRef.current?.moveElement(elementDrag.id, patch);
          onElementMove(elementDrag.id, patch);
          return;
        }

        const drag = dragPanRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        onPanChange({
          x: drag.origin.x + event.clientX - drag.startX,
          y: drag.origin.y + event.clientY - drag.startY,
        });
      }}
      onPointerUp={(event) => {
        if (elementDragRef.current?.pointerId === event.pointerId) {
          elementDragRef.current = null;
          event.currentTarget.releasePointerCapture(event.pointerId);
          return;
        }

        if (dragPanRef.current?.pointerId === event.pointerId) {
          dragPanRef.current = null;
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
      onPointerCancel={() => {
        elementDragRef.current = null;
        dragPanRef.current = null;
      }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
