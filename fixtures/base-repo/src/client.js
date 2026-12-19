import { listItems } from "./api.js";

export function summarizeItems(items) {
  const res = listItems(items);
  return res.items.length;
}
