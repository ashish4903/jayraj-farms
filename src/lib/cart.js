import { readJSON, writeJSON } from './storage.js';

export const CART_KEY = 'jf-cart';
export const MAX_QTY = 20;

const clamp = (n) => Math.max(0, Math.min(MAX_QTY, Math.floor(n)));
const same = (a, b) => a.productId === b.productId && a.variantId === b.variantId;

export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const existing = items.find((i) => same(i, action));
      if (existing) {
        return items.map((i) => (same(i, action) ? { ...i, qty: clamp(i.qty + action.qty) } : i));
      }
      return [
        ...items,
        { productId: action.productId, variantId: action.variantId, qty: clamp(action.qty) },
      ];
    }
    case 'set': {
      const qty = clamp(action.qty);
      if (qty === 0) return items.filter((i) => !same(i, action));
      return items.map((i) => (same(i, action) ? { ...i, qty } : i));
    }
    case 'remove':
      return items.filter((i) => !same(i, action));
    case 'clear':
      return [];
    default:
      return items;
  }
}

export function loadCart() {
  const saved = readJSON(CART_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (i) => i && typeof i.productId === 'string' && typeof i.variantId === 'string' && i.qty > 0,
  );
}

export function saveCart(items) {
  writeJSON(CART_KEY, items);
}
