/** Resolves cart items against the catalogue; unknown products or variants are dropped. */
export function resolveLines(items, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) continue;
    lines.push({
      key: `${product.id}:${variant.id}`,
      product,
      variant,
      qty: item.qty,
      total: variant.price * item.qty,
      soldOut: product.stock === 'soldout',
    });
  }
  return lines;
}

export function summarize(lines, area) {
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const fee = area ? area.fee : 0;
  const minOrder = area ? area.minOrder : 0;
  const shortBy = Math.max(0, minOrder - subtotal);
  return { subtotal, count, fee, total: subtotal + fee, minOrder, shortBy, belowMin: shortBy > 0 };
}
