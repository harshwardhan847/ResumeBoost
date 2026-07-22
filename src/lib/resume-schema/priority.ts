/**
 * Generic helpers for the `order`/`priority` fields shared by bullets,
 * experience, projects, and certifications. The manual builder uses these to
 * keep `order` contiguous after inserts/reorders/deletes; the one-page fit
 * algorithm (src/lib/render/fit) uses the same fields to decide what to trim
 * first, but that trimming logic lives there, not here.
 */

interface Ordered {
  order: number;
}

export function sortByOrder<T extends Ordered>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order - b.order);
}

export function renumberOrder<T extends Ordered>(items: T[]): T[] {
  return sortByOrder(items).map((item, index) => ({ ...item, order: index }));
}

export function nextOrder<T extends Ordered>(items: T[]): number {
  return items.length === 0 ? 0 : Math.max(...items.map((i) => i.order)) + 1;
}
