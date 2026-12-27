import { strict as assert } from "node:assert";
import { test } from "node:test";
import { screenerQuoteToMover } from "../lib/browse-movers";
import { getMockStockSentiment } from "../lib/sentiment";

const quote = {
  symbol: "SAMPLE",
  regularMarketPrice: 20,
  regularMarketChange: -0.25,
  regularMarketChangePercent: -1.234,
};

test("formatted quotes and plain numbers produce the same mover", () => {
  const wrapped = {
    symbol: quote.symbol,
    regularMarketPrice: { raw: 20, fmt: "20.00" },
    regularMarketChange: { raw: -0.25 },
    regularMarketChangePercent: { raw: -1.234 },
  };
  const mover = screenerQuoteToMover(quote);
  assert.deepEqual(screenerQuoteToMover(wrapped), mover);
  assert.equal(mover?.source, "yahoo");
  assert.equal(mover?.changePercent, -1.23);
});

test("absent or nonfinite fields are not reported as zero-priced movers", () => {
  for (const price of [undefined, null, NaN, Infinity, 0, { raw: NaN }]) {
    assert.equal(screenerQuoteToMover({ ...quote, regularMarketPrice: price }), null);
  }
  assert.equal(screenerQuoteToMover({ ...quote, regularMarketChangePercent: {} }), null);
  assert.equal(screenerQuoteToMover({ ...quote, regularMarketChange: 0 })?.change, 0);
});

test("demo responses are marked, repeatable for a UTC day, and specific to the symbol", () => {
  const start = new Date("2026-03-08T00:00:00Z");
  const end = new Date("2026-03-08T23:59:59Z");
  const sample = getMockStockSentiment("AAA", start);
  assert.equal(sample.source, "demo");
  assert.deepEqual(sample, getMockStockSentiment("AAA", end));
  assert.notDeepEqual(sample.historical, getMockStockSentiment("BBB", start).historical);
  assert.equal(sample.historical.at(-1)?.date, "2026-03-08");
});
