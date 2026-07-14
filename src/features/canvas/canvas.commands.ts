'use client';

import { useMemo } from 'react';
import type {
  CanvasElementPatch,
  CanvasPoint,
  CanvasRect,
  CanvasTool,
} from '@/features/canvas/types/canvas';
import { clampZoom, ZOOM_STEP } from '@/features/canvas/utils/canvasMath';
import { useCanvasStore } from './canvas.store';
import type { SelectionMode } from './leafer/selectionManager';

export function useCanvasCommands() {
  const { state, dispatch } = useCanvasStore();

  return useMemo(
    () => ({
      setActiveTool: (tool: CanvasTool) => {
        dispatch({ type: 'set-active-tool', tool });
      },
      setPan: (pan: CanvasPoint) => {
        dispatch({ type: 'set-pan', pan });
      },
      setZoom: (zoom: number) => {
        dispatch({ type: 'set-zoom', zoom });
      },
      zoomIn: () => {
        dispatch({ type: 'set-zoom', zoom: clampZoom(state.zoom + ZOOM_STEP) });
      },
      zoomOut: () => {
        dispatch({ type: 'set-zoom', zoom: clampZoom(state.zoom - ZOOM_STEP) });
      },
      fitView: () => {
        dispatch({ type: 'fit-view' });
      },
      selectElements: (ids: string[], mode: SelectionMode = 'replace') => {
        dispatch({ type: 'select-elements', ids, mode });
      },
      updateElement: (id: string, patch: CanvasElementPatch) => {
        dispatch({ type: 'update-element', id, patch });
      },
      moveElements: (ids: string[], delta: CanvasPoint) => {
        dispatch({ type: 'move-elements', ids, delta });
      },
      resizeElement: (id: string, size: Partial<CanvasRect>) => {
        dispatch({ type: 'resize-element', id, size });
      },
      resizeSelection: (ids: string[], originBounds: CanvasRect, nextBounds: CanvasRect) => {
        dispatch({ type: 'resize-selection', ids, originBounds, nextBounds });
      },
      rotateElement: (id: string, rotation: number) => {
        dispatch({ type: 'rotate-element', id, rotation });
      },
      deleteSelected: () => {
        dispatch({ type: 'delete-selected' });
      },
      bringToFront: (ids = state.selectedIds) => {
        dispatch({ type: 'bring-to-front', ids });
      },
      sendToBack: (ids = state.selectedIds) => {
        dispatch({ type: 'send-to-back', ids });
      },
      moveForward: (ids = state.selectedIds) => {
        dispatch({ type: 'move-forward', ids });
      },
      moveBackward: (ids = state.selectedIds) => {
        dispatch({ type: 'move-backward', ids });
      },
      toggleVisible: (id: string) => {
        dispatch({ type: 'toggle-visible', id });
      },
      toggleLocked: (id: string) => {
        dispatch({ type: 'toggle-locked', id });
      },
      groupElements: () => {
        dispatch({ type: 'group-selected' });
      },
      ungroupElement: () => {
        dispatch({ type: 'ungroup-selected' });
      },
    }),
    [dispatch, state.selectedIds, state.zoom],
  );
}
