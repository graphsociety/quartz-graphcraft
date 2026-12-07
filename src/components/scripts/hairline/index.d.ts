/** Mounts the loupe figure in `stage`; returns its tear-down. `idle` before a query, `empty` when it matched nothing. */
export function mountLoupe(
  stage: HTMLElement,
  onRead: (text: string) => void,
  mode: "idle" | "empty",
): () => void
/** Mounts the latch figure in `stage` (an inquiry a guest may not open); returns its tear-down. */
export function mountLatch(stage: HTMLElement, onRead: (text: string) => void): () => void
