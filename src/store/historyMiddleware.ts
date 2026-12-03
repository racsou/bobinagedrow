export interface HistoryStack<T> {
  past: T[];
  present: T;
  future: T[];
}

const MAX_HISTORY = 80;

export function createHistory<T>(initial: T): HistoryStack<T> {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory<T>(stack: HistoryStack<T>, next: T): HistoryStack<T> {
  const nextPast = [...stack.past, stack.present];
  if (nextPast.length > MAX_HISTORY) {
    nextPast.shift();
  }
  return {
    past: nextPast,
    present: next,
    future: [],
  };
}

export function undoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.past.length === 0) return stack;
  const previous = stack.past[stack.past.length - 1];
  const nextPast = stack.past.slice(0, -1);
  return {
    past: nextPast,
    present: previous,
    future: [stack.present, ...stack.future],
  };
}

export function redoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.future.length === 0) return stack;
  const next = stack.future[0];
  const nextFuture = stack.future.slice(1);
  return {
    past: [...stack.past, stack.present],
    present: next,
    future: nextFuture,
  };
}
