import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

/**
 * State machine for a hover/click mega menu.
 * - open(id) / toggle(id) on click or keyboard
 * - scheduleClose()/cancelClose() implement hover intent so the panel does not
 *   flicker when the pointer travels from the trigger to the panel
 * - auto-closes on route change and on Escape
 */
export function useMegaMenu() {
  const [openId, setOpenId] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { pathname } = useLocation();

  const clear = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const open = useCallback((id: string) => {
    clear();
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    clear();
    setOpenId(null);
  }, []);

  const toggle = useCallback((id: string) => {
    clear();
    setOpenId((prev) => (prev === id ? null : id));
  }, []);

  const scheduleClose = useCallback(() => {
    clear();
    closeTimer.current = setTimeout(() => setOpenId(null), 160);
  }, []);

  const cancelClose = useCallback(() => clear(), []);

  // Close when the route changes (user navigated to a page).
  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => clear(), []);

  return { openId, open, close, toggle, scheduleClose, cancelClose };
}
