import { useEffect } from 'react';

export const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key, ctrlKey, metaKey, shiftKey } = event;
      const isCmdOrCtrl = ctrlKey || metaKey;

      for (const shortcut of shortcuts) {
        if (
          shortcut.key.toLowerCase() === key.toLowerCase() &&
          (shortcut.ctrl === undefined || shortcut.ctrl === isCmdOrCtrl) &&
          (shortcut.shift === undefined || shortcut.shift === shiftKey) &&
          (shortcut.alt === undefined || shortcut.alt === event.altKey)
        ) {
          event.preventDefault();
          shortcut.action();
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
