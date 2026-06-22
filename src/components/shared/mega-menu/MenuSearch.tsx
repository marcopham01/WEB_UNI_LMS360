import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";

import { useMenuSearch } from "@/hooks/useMenuSearch";

/**
 * Command-palette style menu search. Reuses `useMenuSearch` (Fuse.js).
 * Cmd/Ctrl+K focuses the input; Enter navigates to the top hit;
 * Arrow keys move the selection.
 */
export function MenuSearch() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { query, setQuery, results } = useMenuSearch();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMac =
    typeof navigator !== "undefined" &&
    /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
  const shortcutLabel = isMac ? "⌘K" : "Ctrl K";

  const showPanel = focused && query.trim().length > 0;

  useEffect(() => setActive(0), [query]);

  // Cmd/Ctrl+K to focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (path: string) => {
    setQuery("");
    setFocused(false);
    inputRef.current?.blur();
    navigate(path);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!showPanel) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active].path);
    }
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="dark:border-dark-500 dark:bg-dark-700 flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-dark-600">
        <MagnifyingGlassIcon className="dark:text-dark-300 size-4 shrink-0 text-gray-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          placeholder={t("nav.search.placeholder", "Tìm trang, chức năng...")}
          className="dark:text-dark-100 h-full w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
        />
        <kbd className="dark:border-dark-500 dark:text-dark-300 hidden shrink-0 whitespace-nowrap rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400 sm:block">
          {shortcutLabel}
        </kbd>
      </div>

      {showPanel && (
        <div className="dark:bg-dark-700 dark:border-dark-600 absolute top-full left-0 z-40 mt-1 max-h-[60vh] w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
          {results.length === 0 ? (
            <p className="dark:text-dark-300 px-3 py-4 text-center text-sm text-gray-500">
              {t("nav.search.no_results", "Không tìm thấy kết quả")}
            </p>
          ) : (
            results.map((r, i) => (
              <button
                key={`${r.id}-${r.path}`}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.path)}
                className={clsx(
                  "flex w-full flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left transition-colors",
                  i === active
                    ? "bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400"
                    : "dark:text-dark-200 text-gray-700",
                )}
              >
                <span className="w-full truncate text-sm font-medium">
                  {r.label}
                </span>
                {r.group && (
                  <span className="dark:text-dark-400 w-full truncate text-xs text-gray-400">
                    {r.group}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
