import { useState, useCallback, useRef } from 'react';

export const useUndoRedo = (initialState) => {
  const getInitialValue = () => {
    return typeof initialState === 'function' ? initialState() : initialState;
  };

  const [state, setState] = useState(getInitialValue);
  const [history, setHistory] = useState([getInitialValue()]);
  const [pointer, setPointer] = useState(0);

  const set = useCallback((newState) => {
    const value = typeof newState === 'function' ? newState(state) : newState;
    if (JSON.stringify(value) === JSON.stringify(state)) return;

    const newHistory = history.slice(0, pointer + 1);
    newHistory.push(value);
    if (newHistory.length > 50) newHistory.shift();

    setHistory(newHistory);
    setPointer(newHistory.length - 1);
    setState(value);
  }, [state, history, pointer]);

  const undo = useCallback(() => {
    if (pointer > 0) {
      const newPointer = pointer - 1;
      setPointer(newPointer);
      setState(history[newPointer]);
    }
  }, [pointer, history]);

  const redo = useCallback(() => {
    if (pointer < history.length - 1) {
      const newPointer = pointer + 1;
      setPointer(newPointer);
      setState(history[newPointer]);
    }
  }, [pointer, history]);

  return [
    state,
    set,
    undo,
    redo,
    pointer > 0,
    pointer < history.length - 1
  ];
};
