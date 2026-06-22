import { useEffect, useMemo, useRef } from "react";

import { navigation } from "@/app/navigation";
import { buildMegaItems } from "@/app/navigation/buildMegaMenu";
import { useMegaMenu } from "@/hooks/useMegaMenu";
import { MegaMenuItem } from "./MegaMenuItem";

/**
 * Horizontal top-bar mega menu. Builds its items from the shared navigation
 * tree and drives open/close via `useMegaMenu`.
 *
 * Interaction: click a top item to open its panel; once any panel is open,
 * hovering a sibling switches to it (classic menubar behaviour). Closes on
 * outside click, route change or Escape.
 */
export function MegaMenuBar() {
  const items = useMemo(() => buildMegaItems(navigation), []);
  const { openId, open, toggle, close } = useMegaMenu();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openId) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [openId, close]);

  return (
    <nav ref={ref} className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
      {items.map((item, idx) => (
        <MegaMenuItem
          key={item.id}
          item={item}
          isOpen={openId === item.id}
          anyOpen={openId !== null}
          alignRight={idx >= Math.ceil(items.length / 2)}
          onOpen={() => open(item.id)}
          onToggle={() => toggle(item.id)}
          onNavigate={close}
        />
      ))}
    </nav>
  );
}
