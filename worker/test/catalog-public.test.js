import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync(new URL("../../data/catalog-public.json", import.meta.url), "utf8"));
const jackery = JSON.parse(readFileSync(new URL("../config/jackery-catalog.json", import.meta.url), "utf8"));
const publicBlob = JSON.stringify(catalog);

test("public catalog is sell-price-only and limited to Victory Series", () => {
  assert.equal(catalog.priceTier, "bronze");
  assert.ok(catalog.items.length >= 1);
  for (const item of catalog.items) {
    assert.equal(item.brand, "Victory Series");
    assert.equal(item.bronzePrice, 24.99);
    assert.equal(item.mapCompliant, true);
    assert.equal(item.cost, undefined);
    assert.equal(item.margin, undefined);
  }
  assert.doesNotMatch(publicBlob, /privateCost|costSource|gross margin|Home Depot|Lowe'?s|Yorktown Tools LLC/i);
  assert.doesNotMatch(publicBlob, /—/);
  assert.match(catalog.notices.priceChange, /Prices and availability are subject to change/);
  assert.match(catalog.notices.localDelivery, /Local Delivery Only/);
  assert.ok(catalog.brandNoteTemplates.copperVolatility);
  assert.ok(catalog.quoteBrands.some((brand) => brand.name === "Tekton"));
  assert.ok(catalog.quoteBrands.some((brand) => brand.name === "Jackery"));
});

test("public Jackery catalog keeps models and drops expired promo prices", () => {
  assert.equal(jackery.length, 91);
  for (const item of jackery) {
    assert.ok(item.id);
    assert.ok(item.model);
    assert.equal(item.shelfPrice, undefined);
    assert.equal(item.stockNote, undefined);
  }
});
