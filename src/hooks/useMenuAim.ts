import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";

/**
 * "Aim triangle" menu navigation (the technique Amazon's mega menu popularised,
 * described by Ben Kamens / jQuery-menu-aim).
 *
 * Problem: when a submenu flyout opens to the RIGHT of a vertical menu item and
 * the user moves the cursor diagonally toward it, the cursor passes over the
 * sibling items in between. A naive hover menu immediately switches to those
 * siblings and the intended submenu disappears before it can be reached.
 *
 * Fix: while a submenu is open, build a triangle whose apex is the cursor and
 * whose base is the near (left) edge of the open submenu. As long as the cursor
 * keeps moving *into* that triangle (i.e. it is aiming at the submenu) we delay
 * switching to whatever sibling it happens to be over. Only when the cursor
 * stops aiming at the submenu do we activate the newly hovered item.
 */

interface Loc {
  x: number;
  y: number;
}

const AIM_DELAY = 250; // ms to wait while the cursor is still aiming at the submenu
const CLOSE_DELAY = 200; // ms grace period before closing after leaving the nav
const TRACKED = 3; // number of recent cursor positions to keep

export function useMenuAim() {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIdRef = useRef<string | null>(null);
  const locs = useRef<Loc[]>([]);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submenuEls = useRef<Record<string, HTMLElement | null>>({});

  const setOpen = useCallback((id: string | null) => {
    openIdRef.current = id;
    setOpenId(id);
  }, []);

  const clearSwitch = () => {
    if (switchTimer.current) {
      clearTimeout(switchTimer.current);
      switchTimer.current = null;
    }
  };
  const clearClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      clearSwitch();
      clearClose();
    },
    [],
  );

  /** Each open submenu registers its DOM node so we can measure its rect. */
  const registerSubmenu = useCallback(
    (id: string, el: HTMLElement | null) => {
      submenuEls.current[id] = el;
    },
    [],
  );

  const onMouseMove = useCallback((e: ReactMouseEvent) => {
    locs.current.push({ x: e.clientX, y: e.clientY });
    if (locs.current.length > TRACKED) locs.current.shift();
  }, []);

  const slope = (a: Loc, b: Loc) => (b.y - a.y) / (b.x - a.x);

  /**
   * Returns AIM_DELAY when the cursor is still aiming at the open submenu (so we
   * should wait before switching), or 0 when it is safe to switch immediately.
   */
  const activationDelay = useCallback(() => {
    const id = openIdRef.current;
    if (!id) return 0;
    const el = submenuEls.current[id];
    if (!el) return 0;

    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return 0;

    const loc = locs.current[locs.current.length - 1];
    const prev = locs.current[0];
    if (!loc || !prev) return 0;

    // Submenu opens to the right: its near edge is the left edge.
    const upperLeft = { x: r.left, y: r.top };
    const lowerLeft = { x: r.left, y: r.bottom };

    // Cursor already reached the submenu horizontally → keep it open.
    if (loc.x >= r.left) return AIM_DELAY;

    const decreasing = slope(loc, upperLeft);
    const increasing = slope(loc, lowerLeft);
    const prevDecreasing = slope(prev, upperLeft);
    const prevIncreasing = slope(prev, lowerLeft);

    // Moving deeper into the triangle aimed at the submenu corners.
    if (decreasing < prevDecreasing && increasing > prevIncreasing) {
      return AIM_DELAY;
    }
    return 0;
  }, []);

  const possiblyActivate = useCallback(
    (id: string) => {
      clearSwitch();
      const delay = activationDelay();
      if (delay) {
        switchTimer.current = setTimeout(() => possiblyActivate(id), delay);
      } else {
        setOpen(id);
      }
    },
    [activationDelay, setOpen],
  );

  /** Call when the cursor enters a top-level item. */
  const onItemEnter = useCallback(
    (id: string) => {
      clearClose();
      if (openIdRef.current === id) {
        clearSwitch();
        return;
      }
      if (openIdRef.current == null) {
        setOpen(id); // nothing open yet → open instantly
      } else {
        possiblyActivate(id); // something open → respect the aim triangle
      }
    },
    [possiblyActivate, setOpen],
  );

  /** Call when the cursor enters the open submenu flyout. */
  const onSubmenuEnter = useCallback(() => {
    clearClose();
    clearSwitch(); // cursor reached the submenu — cancel any pending switch
  }, []);

  /** Call when the cursor leaves the whole nav region. */
  const onNavLeave = useCallback(() => {
    clearSwitch();
    clearClose();
    closeTimer.current = setTimeout(() => setOpen(null), CLOSE_DELAY);
  }, [setOpen]);

  const closeNow = useCallback(() => {
    clearSwitch();
    clearClose();
    setOpen(null);
  }, [setOpen]);

  return {
    openId,
    registerSubmenu,
    navProps: { onMouseMove, onMouseLeave: onNavLeave },
    onItemEnter,
    onSubmenuEnter,
    closeNow,
  };
}
