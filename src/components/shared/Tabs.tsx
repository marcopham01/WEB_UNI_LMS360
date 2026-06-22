import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Tabs as UiTabs, type TabItem } from "@/components/ui/Tabs";

export interface UrlTabItem extends TabItem {}

interface UrlSyncedTabsProps {
  tabs: UrlTabItem[];
  /** Query param key used to persist the active tab (default: "tab"). */
  paramKey?: string;
  className?: string;
}

/**
 * Reusable tab strip whose active tab is synced to a URL query param (?tab=<id>).
 * Wraps the index-based `@/components/ui/Tabs` so callers can address tabs by id.
 */
export function UrlSyncedTabs({ tabs, paramKey = "tab", className }: UrlSyncedTabsProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeId = searchParams.get(paramKey) ?? tabs[0]?.id;
  const selectedIndex = useMemo(() => {
    const idx = tabs.findIndex((tb) => tb.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [tabs, activeId]);

  const handleChange = (index: number) => {
    const next = tabs[index];
    if (!next) return;
    const params = new URLSearchParams(searchParams);
    params.set(paramKey, next.id);
    setSearchParams(params, { replace: true });
  };

  return (
    <UiTabs
      tabs={tabs}
      selectedIndex={selectedIndex}
      onChange={handleChange}
      className={className}
    />
  );
}

export default UrlSyncedTabs;
