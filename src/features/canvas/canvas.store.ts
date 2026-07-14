'use client';

import {
  createContext,
  createElement,
  type Dispatch,
  type ReactNode,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import type {
  CanvasElement,
  CanvasElementPatch,
  CanvasPoint,
  CanvasRect,
  CanvasState,
  CanvasTool,
} from '@/features/canvas/types/canvas';
import {
  mockCanvasElements,
  SHOW_MOCK_ELEMENTS,
} from '@/features/canvas/mock/canvasMockData';
import { clampZoom } from '@/features/canvas/utils/canvasMath';
import { applySelectionMode, type SelectionMode } from './leafer/selectionManager';
import {
  bringElementsToFront,
  moveElementsBackward,
  moveElementsForward,
  sendElementsToBack,
  sortElementsForRender,
  updateLayerFlag,
} from './leafer/layerManager';
import { groupCanvasElements, ungroupCanvasElement } from './leafer/groupManager';
import {
  moveElementsByDelta,
  resizeElementByPatch,
  resizeSelectionToBounds,
  rotateElementTo,
} from './leafer/transformManager';

export type CanvasAction =
  | { type: 'set-active-tool'; tool: CanvasTool }
  | { type: 'set-pan'; pan: CanvasPoint }
  | { type: 'set-zoom'; zoom: number }
  | { type: 'fit-view' }
  | { type: 'select-elements'; ids: string[]; mode?: SelectionMode }
  | { type: 'update-element'; id: string; patch: CanvasElementPatch }
  | { type: 'move-elements'; ids: string[]; delta: CanvasPoint }
  | { type: 'resize-element'; id: string; size: Partial<CanvasRect> }
  | { type: 'resize-selection'; ids: string[]; originBounds: CanvasRect; nextBounds: CanvasRect }
  | { type: 'rotate-element'; id: string; rotation: number }
  | { type: 'delete-selected' }
  | { type: 'bring-to-front'; ids: string[] }
  | { type: 'send-to-back'; ids: string[] }
  | { type: 'move-forward'; ids: string[] }
  | { type: 'move-backward'; ids: string[] }
  | { type: 'toggle-visible'; id: string }
  | { type: 'toggle-locked'; id: string }
  | { type: 'group-selected' }
  | { type: 'ungroup-selected' };

interface CanvasStoreContextValue {
  state: CanvasState;
  dispatch: Dispatch<CanvasAction>;
}

const initialState: CanvasState = {
  elements: SHOW_MOCK_ELEMENTS ? sortElementsForRender(mockCanvasElements) : [],
  selectedIds: [],
  activeTool: 'select',
  zoom: 0.5,
  pan: { x: 96, y: 96 },
  layerTreeExpandedIds: [],
};

const CanvasStoreContext = createContext<CanvasStoreContextValue | null>(null);

function getDescendantIds(elements: CanvasElement[], ids: string[]) {
  const roots = new Set(ids);
  const descendants = new Set<string>();
  let changed = true;

  while (changed) {
    changed = false;
    elements.forEach((element) => {
      const parentMatched = element.parentId && (roots.has(element.parentId) || descendants.has(element.parentId));
      if (parentMatched && !descendants.has(element.id)) {
        descendants.add(element.id);
        changed = true;
      }
    });
  }

  return descendants;
}

function getAncestorIds(elements: CanvasElement[], ids: string[]) {
  const ancestors = new Set<string>();

  ids.forEach((id) => {
    let parentId = elements.find((element) => element.id === id)?.parentId;

    while (parentId) {
      ancestors.add(parentId);
      parentId = elements.find((element) => element.id === parentId)?.parentId;
    }
  });

  return ancestors;
}

function getLayerCommandIds(elements: CanvasElement[], ids: string[]) {
  return Array.from(new Set([...ids, ...getAncestorIds(elements, ids)]));
}

function removeElementsByIds(elements: CanvasElement[], ids: string[]) {
  const descendants = getDescendantIds(elements, ids);
  const removed = new Set([...ids, ...descendants]);

  return elements.filter((element) => !removed.has(element.id));
}

function canvasReducer(state: CanvasState, action: CanvasAction): CanvasState {
  switch (action.type) {
    case 'set-active-tool':
      return { ...state, activeTool: action.tool };

    case 'set-pan':
      return { ...state, pan: action.pan };

    case 'set-zoom':
      return { ...state, zoom: clampZoom(action.zoom) };

    case 'fit-view':
      return { ...state, zoom: 0.5, pan: { x: 96, y: 96 } };

    case 'select-elements':
      return {
        ...state,
        selectedIds: applySelectionMode(state.selectedIds, action.ids, action.mode ?? 'replace'),
      };

    case 'update-element':
      return {
        ...state,
        elements: state.elements.map((element) =>
          element.id === action.id ? ({ ...element, ...action.patch } as CanvasElement) : element,
        ),
      };

    case 'move-elements':
      return {
        ...state,
        elements: moveElementsByDelta(state.elements, action.ids, action.delta),
      };

    case 'resize-element':
      return {
        ...state,
        elements: resizeElementByPatch(state.elements, action.id, action.size),
      };

    case 'resize-selection':
      return {
        ...state,
        elements: resizeSelectionToBounds(
          state.elements,
          action.ids,
          action.originBounds,
          action.nextBounds,
        ),
      };

    case 'rotate-element':
      return {
        ...state,
        elements: rotateElementTo(state.elements, action.id, action.rotation),
      };

    case 'delete-selected':
      return {
        ...state,
        elements: removeElementsByIds(state.elements, state.selectedIds),
        selectedIds: [],
      };

    case 'bring-to-front':
      return {
        ...state,
        elements: bringElementsToFront(
          state.elements,
          getLayerCommandIds(state.elements, action.ids),
        ),
      };

    case 'send-to-back':
      return {
        ...state,
        elements: sendElementsToBack(
          state.elements,
          getLayerCommandIds(state.elements, action.ids),
        ),
      };

    case 'move-forward':
      return {
        ...state,
        elements: moveElementsForward(
          state.elements,
          getLayerCommandIds(state.elements, action.ids),
        ),
      };

    case 'move-backward':
      return {
        ...state,
        elements: moveElementsBackward(
          state.elements,
          getLayerCommandIds(state.elements, action.ids),
        ),
      };

    case 'toggle-visible': {
      const elements = updateLayerFlag(state.elements, action.id, 'visible');
      const element = elements.find((item) => item.id === action.id);
      return {
        ...state,
        elements,
        selectedIds: element?.visible === false
          ? state.selectedIds.filter((id) => id !== action.id)
          : state.selectedIds,
      };
    }

    case 'toggle-locked':
      return { ...state, elements: updateLayerFlag(state.elements, action.id, 'locked') };

    case 'group-selected': {
      const previousIds = new Set(state.elements.map((element) => element.id));
      const elements = groupCanvasElements(state.elements, state.selectedIds);
      const group = elements.find((element) => !previousIds.has(element.id) && element.type === 'group');

      return {
        ...state,
        elements,
        selectedIds: group ? [group.id] : state.selectedIds,
        layerTreeExpandedIds: group
          ? Array.from(new Set([...state.layerTreeExpandedIds, group.id]))
          : state.layerTreeExpandedIds,
      };
    }

    case 'ungroup-selected': {
      const groups = state.selectedIds.filter(
        (id) => state.elements.find((element) => element.id === id)?.type === 'group',
      );
      const children = state.elements
        .filter((element) => element.parentId && groups.includes(element.parentId))
        .map((element) => element.id);
      const elements = groups.reduce(
        (currentElements, groupId) => ungroupCanvasElement(currentElements, groupId),
        state.elements,
      );

      return {
        ...state,
        elements,
        selectedIds: children,
        layerTreeExpandedIds: state.layerTreeExpandedIds.filter((id) => !groups.includes(id)),
      };
    }

    default:
      return state;
  }
}

export function CanvasStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(canvasReducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return createElement(CanvasStoreContext.Provider, { value }, children);
}

export function useCanvasStore() {
  const context = useContext(CanvasStoreContext);
  if (!context) {
    throw new Error('useCanvasStore must be used inside CanvasStoreProvider');
  }

  return context;
}
