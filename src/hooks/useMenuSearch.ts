import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useFuse } from "@/hooks/useFuse";
import { navigation } from "@/app/navigation";
import { buildMegaItems, flattenMegaLinks } from "@/app/navigation/buildMegaMenu";

export interface MenuSearchItem {
  id: string;
  path: string;
  /** Resolved, translated label. */
  label: string;
  /** Translated section/group label for context, e.g. "Điểm & Học vụ". */
  group?: string;
}

/**
 * Fuzzy search across every navigable menu leaf, with translated labels.
 * Reuses the project's `useFuse` (Fuse.js) wrapper.
 */
export function useMenuSearch() {
  const { t } = useTranslation();

  const items = useMemo<MenuSearchItem[]>(() => {
    const mega = buildMegaItems(navigation);
    const out: MenuSearchItem[] = [];

    for (const top of mega) {
      const topLabel = top.transKey ? t(top.transKey) : (top.title ?? "");
      if (top.path) {
        out.push({ id: top.id, path: top.path, label: topLabel });
      }
      for (const col of top.columns ?? []) {
        const groupLabel = col.transKey
          ? t(col.transKey)
          : (col.title ?? topLabel);
        for (const link of col.links) {
          out.push({
            id: link.id,
            path: link.path,
            label: link.transKey ? t(link.transKey) : (link.title ?? ""),
            group: groupLabel,
          });
        }
      }
    }
    return out;
  }, [t]);

  const { result, query, setQuery, loading } = useFuse(items, {
    keys: ["label", "group"],
    threshold: 0.4,
    ignoreLocation: true,
    limit: 12,
    matchAllOnEmptyQuery: false,
  });

  const flatCount = useMemo(() => flattenMegaLinks(buildMegaItems(navigation)).length, []);

  return {
    query,
    setQuery,
    loading,
    results: result.map((r) => r.item),
    totalCount: flatCount,
  };
}
