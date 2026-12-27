import type { BrowseMover } from "./browse-types";

function quoteNumber(value: unknown): number | null {
  const raw = value && typeof value === "object" && "raw" in value ? value.raw : value;
  return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
}

/** Yahoo returns either numbers or objects with a raw number and a formatted label. */
export function screenerQuoteToMover(q: Record<string, unknown>): BrowseMover | null {
  const symbol = typeof q.symbol === "string" ? q.symbol.trim() : "";
  const price = quoteNumber(q.regularMarketPrice);
  const change = quoteNumber(q.regularMarketChange);
  const changePct = quoteNumber(q.regularMarketChangePercent);
  if (!symbol || price == null || price <= 0 || change == null || changePct == null) return null;
  return {
    source: "yahoo",
    symbol,
    name: String(q.longName ?? q.shortName ?? symbol),
    price: Math.round(price * 100) / 100,
    changePercent: Math.round(changePct * 100) / 100,
    change: Math.round(change * 100) / 100,
  };
}
