import { readJSON, writeJSON } from './storage.js';

export const REORDER_KEY = 'jf-reorder';

export function saveReorder(lines) {
  writeJSON(
    REORDER_KEY,
    lines.map((l) => ({ productId: l.product.id, variantId: l.variant.id, qty: l.qty })),
  );
}

export function loadReorder() {
  const saved = readJSON(REORDER_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

/** Splits saved items into ones that can be re-added and products that are gone or sold out. */
export function restoreItems(saved, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const items = [];
  const skipped = [];
  for (const entry of saved) {
    const product = byId.get(entry?.productId);
    const variant = product?.variants.find((v) => v.id === entry.variantId);
    if (!product || !variant || product.stock === 'soldout' || !(entry.qty > 0)) {
      if (product) skipped.push(product);
      continue;
    }
    items.push({ productId: product.id, variantId: variant.id, qty: entry.qty });
  }
  return { items, skipped };
}
