'use client';

import { useEffect } from 'react';
import { useCanvasCommands } from './canvas.commands';

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;

  return Boolean(
    target.closest('input, textarea, select, [contenteditable="true"]'),
  );
}

export function useCanvasHotkeys() {
  const commands = useCanvasCommands();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;

      const meta = event.metaKey || event.ctrlKey;

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        commands.deleteSelected();
        return;
      }

      if (!meta) return;

      if (event.key.toLowerCase() === 'g') {
        event.preventDefault();
        if (event.shiftKey) {
          commands.ungroupElement();
        } else {
          commands.groupElements();
        }
        return;
      }

      if (event.key === ']') {
        event.preventDefault();
        commands.moveForward();
        return;
      }

      if (event.key === '[') {
        event.preventDefault();
        commands.moveBackward();
        return;
      }

      if (event.key === '0') {
        event.preventDefault();
        commands.fitView();
        return;
      }

      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        commands.zoomIn();
        return;
      }

      if (event.key === '-') {
        event.preventDefault();
        commands.zoomOut();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commands]);
}
