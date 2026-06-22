import { NavigationTree } from "@/@types/navigation";

export interface MegaLink {
  id: string;
  path: string;
  transKey?: string;
  title?: string;
}

export interface MegaColumn {
  id: string;
  transKey?: string;
  title?: string;
  links: MegaLink[];
}

export interface MegaTopItem {
  id: string;
  transKey?: string;
  title?: string;
  icon?: string;
  /** Set when the top item is a direct link (no dropdown panel). */
  path?: string;
  /** Set when the top item opens a multi-column mega panel. */
  columns?: MegaColumn[];
}

function toLink(node: NavigationTree): MegaLink {
  return {
    id: node.id,
    path: node.path ?? "#",
    transKey: node.transKey,
    title: node.title,
  };
}

/**
 * Transform the existing navigation tree into a flat list of top-level mega-menu
 * entries. Pure and side-effect free so it can be unit-tested and memoized.
 *
 * Rules:
 * - A root whose children are ALL collapse groups (e.g. "Vận hành học vụ")
 *   becomes ONE top item whose panel has one column per group.
 * - Any other root has its children promoted to top items: `item` children
 *   become direct links, `collapse` children become single-column dropdowns.
 */
export function buildMegaItems(nav: NavigationTree[]): MegaTopItem[] {
  const items: MegaTopItem[] = [];

  for (const root of nav) {
    const childs = root.childs ?? [];

    for (const child of childs) {
      if (child.type === "item") {
        items.push({
          id: child.id,
          transKey: child.transKey,
          title: child.title,
          icon: child.icon ?? root.icon,
          path: child.path,
        });
      } else if (child.type === "collapse") {
        items.push({
          id: child.id,
          transKey: child.transKey,
          title: child.title,
          icon: child.icon ?? root.icon,
          columns: [
            {
              id: child.id,
              links: (child.childs ?? []).map(toLink),
            },
          ],
        });
      }
    }
  }

  return items;
}

/** Flatten every reachable leaf link (for menu search). */
export function flattenMegaLinks(items: MegaTopItem[]): MegaLink[] {
  const links: MegaLink[] = [];
  for (const it of items) {
    if (it.path) {
      links.push({ id: it.id, path: it.path, transKey: it.transKey, title: it.title });
    }
    for (const col of it.columns ?? []) {
      links.push(...col.links);
    }
  }
  return links;
}
