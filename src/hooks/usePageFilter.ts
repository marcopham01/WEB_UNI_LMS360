/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "@/stores/redux/hooks";
import type { RootState } from "@/stores/redux/store";

type Setter<T> = (value: any) => any;

interface UsePageFilterOptions<T extends Record<string, any>> {
  select: (state: RootState) => T;
  hydrate: (payload: Record<string, string | undefined>) => any;
  setters: Partial<Record<keyof T, Setter<T>>>;
  paramKeys: Partial<Record<keyof T, string>>;
  shouldOmit?: (key: keyof T, value: any) => boolean;
}

export function usePageFilter<T extends Record<string, any>>(
  options: UsePageFilterOptions<T>,
) {
  const { select, hydrate, setters, paramKeys, shouldOmit } = options;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const filters = useAppSelector(select);
  const hasHydratedRef = useRef(false);
  const lastSearchRef = useRef(location.search);

  useEffect(() => {
    const currentSearch = location.search;

    // Hydrate from URL on first load
    if (!hasHydratedRef.current) {
      const params = new URLSearchParams(currentSearch);
      const payload: Record<string, string | undefined> = {};
      (Object.keys(paramKeys) as Array<keyof T>).forEach((k) => {
        const qk = paramKeys[k];
        if (!qk) return;
        payload[qk] = params.get(qk) || undefined;
      });
      dispatch(hydrate(payload));
      hasHydratedRef.current = true;
      lastSearchRef.current = currentSearch;
      return;
    }

    // Sync Redux -> URL (only if filters changed and we've hydrated)
    const params = new URLSearchParams();
    (Object.keys(paramKeys) as Array<keyof T>).forEach((k) => {
      const qk = paramKeys[k];
      if (!qk) return;
      const value = filters[k];
      if (shouldOmit && shouldOmit(k, value)) return;
      if (value !== undefined && value !== "") params.set(qk, String(value));
    });

    const newSearch = params.toString();
    if (newSearch !== lastSearchRef.current.replace(/^\?/, "")) {
      lastSearchRef.current = newSearch;
      navigate(
        { pathname: location.pathname, search: newSearch },
        { replace: true },
      );
    }
  }, [
    filters,
    location.search,
    location.pathname,
    navigate,
    dispatch,
    hydrate,
    paramKeys,
    shouldOmit,
  ]);

  // Memoized actions
  const actions = useMemo(() => {
    const map: Record<string, (value: any) => void> = {};
    (Object.keys(setters) as Array<keyof T>).forEach((k) => {
      const creator = setters[k];
      if (!creator) return;
      map[String(k)] = (value: any) => dispatch(creator(value));
    });
    return map as Partial<Record<keyof T, (value: any) => void>>;
  }, [dispatch, setters]);

  return { filters, actions } as const;
}
