import { Ref, useCallback } from "react";

type PossibleRef<T> = Ref<T | null> | undefined | null;

export function assignRef<T>(ref: PossibleRef<T>, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object" && "current" in ref) {
    // Cast to a mutable ref to avoid readonly error from type utils
    (ref as unknown as { current: T | null }).current = value;
  }
}

export function mergeRefs<T>(...refs: PossibleRef<T>[]) {
  return (node: T | null) => {
    refs.forEach((ref) => assignRef(ref, node));
  };
}

export function useMergedRef<T>(...refs: PossibleRef<T>[]) {
  return useCallback(mergeRefs<T>(...refs), refs);
}
