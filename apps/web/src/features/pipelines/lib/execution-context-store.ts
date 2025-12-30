type ExecutionContext = Record<string, unknown> | undefined;

type Listener = () => void;

const store = new Map<string, ExecutionContext>();
const listeners = new Set<Listener>();
let notifyScheduled = false;

function shallowEqual(a: ExecutionContext, b: ExecutionContext) {
  if (a === b) {
    return true;
  }
  if (a === undefined || b === undefined) {
    return false;
  }
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) {
    return false;
  }
  for (const k of aKeys) {
    if (!Object.hasOwn(b, k)) {
      return false;
    }
    const aVal = (a as Record<string, unknown>)[k];
    const bVal = (b as Record<string, unknown>)[k];
    if (aVal !== bVal) {
      return false;
    }
  }
  return true;
}

export const executionContextStore = {
  get(nodeId: string) {
    return store.get(nodeId);
  },
  set(nodeId: string, ctx: ExecutionContext) {
    const prev = store.get(nodeId);
    if (shallowEqual(prev, ctx)) {
      return;
    }
    store.set(nodeId, ctx);
    if (!notifyScheduled) {
      notifyScheduled = true;
      // Notify listeners asynchronously to avoid nested synchronous updates.
      // Batch multiple set() calls into a single notification.
      queueMicrotask(() => {
        notifyScheduled = false;
        if (process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          console.debug(
            "executionContextStore: notifying listeners for node",
            nodeId
          );
        }
        for (const l of Array.from(listeners)) {
          l();
        }
      });
    }
  },
  getAll() {
    return new Map(store);
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export default executionContextStore;
