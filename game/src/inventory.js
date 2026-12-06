// The inventory strip: a small ordered list of item ids with one selected slot.
// Clicking a slot selects it; clicking it again clears the selection. The world
// asks it what Pip is holding before any hotspot use.
export function createInventory() {
  return { items: [], selected: null };
}

export function inventoryAdd(inv, itemId) {
  if (!inv.items.includes(itemId)) inv.items.push(itemId);
}

export function inventoryRemove(inv, itemId) {
  inv.items = inv.items.filter((id) => id !== itemId);
  if (inv.selected === itemId) inv.selected = null;
}

export function inventoryHas(inv, itemId) {
  return inv.items.includes(itemId);
}

export function inventoryToggleSelect(inv, itemId) {
  inv.selected = inv.selected === itemId ? null : itemId;
}

export function inventoryClearSelection(inv) {
  inv.selected = null;
}

export function inventoryCount(inv) {
  return inv.items.length;
}
