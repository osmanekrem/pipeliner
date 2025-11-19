import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from "react";
import type { AdvancedCodeMirrorRef } from "@/components/codemirror/components/codemirror";

type CodeMirrorRefs = Map<string, AdvancedCodeMirrorRef>;

type CodeMirrorContextValue = {
  registerCodeMirror: (id: string, ref: AdvancedCodeMirrorRef) => void;
  unregisterCodeMirror: (id: string) => void;
  getActiveCodeMirror: () => AdvancedCodeMirrorRef | null;
  setActiveCodeMirror: (id: string | null) => void;
};

const CodeMirrorContext = createContext<CodeMirrorContextValue | null>(null);

export function CodeMirrorContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const refsRef = useRef<CodeMirrorRefs>(new Map());
  const [activeId, setActiveId] = useState<string | null>(null);

  const registerCodeMirror = (id: string, ref: AdvancedCodeMirrorRef) => {
    refsRef.current.set(id, ref);
  };

  const unregisterCodeMirror = (id: string) => {
    refsRef.current.delete(id);
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const getActiveCodeMirror = (): AdvancedCodeMirrorRef | null => {
    if (activeId) {
      return refsRef.current.get(activeId) ?? null;
    }
    // If no active ID, return the first available ref
    const firstRef = refsRef.current.values().next().value;
    return firstRef ?? null;
  };

  const setActiveCodeMirror = (id: string | null) => {
    setActiveId(id);
  };

  return (
    <CodeMirrorContext.Provider
      value={{
        registerCodeMirror,
        unregisterCodeMirror,
        getActiveCodeMirror,
        setActiveCodeMirror,
      }}
    >
      {children}
    </CodeMirrorContext.Provider>
  );
}

export function useCodeMirrorContext() {
  const context = useContext(CodeMirrorContext);
  if (!context) {
    // Return a no-op implementation if context is not available
    return {
      registerCodeMirror: () => {},
      unregisterCodeMirror: () => {},
      getActiveCodeMirror: () => null,
      setActiveCodeMirror: () => {},
    };
  }
  return context;
}
