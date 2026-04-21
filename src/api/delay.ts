/** Задержка с поддержкой AbortSignal (имитация сетевого RTT). */
export function abortableDelay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const finish = () => {
      clearTimeout(id);
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      finish();
      reject(new DOMException("The operation was aborted.", "AbortError"));
    };
    if (signal.aborted) {
      onAbort();
      return;
    }
    const id = setTimeout(() => {
      finish();
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort);
  });
}
