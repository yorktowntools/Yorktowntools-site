import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync(new URL("../../data/catalog-public.json", import.meta.url), "utf8"));
const tekton = JSON.parse(readFileSync(new URL("../../data/tekton-public.json", import.meta.url), "utf8"));
const jackery = JSON.parse(readFileSync(new URL("../config/jackery-catalog.json", import.meta.url), "utf8"));
const shopJs = readFileSync(new URL("../../shop.js", import.meta.url), "utf8");
const publicBlob = JSON.stringify(catalog);
const tektonBlob = JSON.stringify(tekton);

test("public catalog is sell-price-only for Victory Series and points at Tekton MSRP data", () => {
  assert.equal(catalog.priceTier, "bronze");
  assert.ok(catalog.items.length >= 1);
  for (const item of catalog.items) {
    assert.equal(item.brand, "Victory Series");
    assert.equal(item.bronzePrice, 24.99);
    assert.equal(item.mapCompliant, true);
    assert.equal(item.cost, undefined);
    assert.equal(item.margin, undefined);
  }
  assert.ok(catalog.brands.some((brand) => brand.id === "tekton" && brand.priced === true));
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Tekton"), false);
  assert.doesNotMatch(publicBlob, /privateCost|costSource|gross margin|Home Depot|Lowe'?s|Yorktown Tools LLC/i);
  assert.doesNotMatch(publicBlob, /—/);
  assert.match(catalog.notices.priceChange, /Prices and availability are subject to change/);
  assert.match(catalog.notices.localDelivery, /Local Delivery Only/);
  assert.ok(catalog.brandNoteTemplates.copperVolatility);
  assert.ok(catalog.quoteBrands.some((brand) => brand.name === "Jackery"));
});

test("Tekton public catalog is exact MSRP with official image filenames and no internal pricing", () => {
  assert.equal(tekton.brand, "Tekton");
  assert.equal(tekton.pricingRule, "MAP_EXACT_MSRP");
  assert.equal(tekton.imagePrefix, "https://images.tekton.com/assets/");
  assert.equal(tekton.count, 10320);
  assert.equal(tekton.items.length, 10320);
  assert.ok(Array.isArray(tekton.featuredSkus) && tekton.featuredSkus.length >= 8);
  const skus = new Set();
  for (const row of tekton.items) {
    assert.equal(row.length, 7);
    const [sku, name, categoryLabel, group, packaging, msrp, image] = row;
    assert.ok(sku);
    assert.ok(name);
    assert.ok(categoryLabel);
    assert.ok(group);
    assert.ok(packaging);
    assert.equal(typeof msrp, "number");
    assert.ok(msrp > 0);
    assert.ok(image);
    assert.doesNotMatch(image, /^https?:/i);
    assert.equal(skus.has(sku), false);
    skus.add(sku);
  }
  for (const sku of tekton.featuredSkus) assert.equal(skus.has(sku), true);
  assert.equal(tekton.items.find((row) => row[0] === "SKT96300-T")[5], 1615);
  assert.match(tekton.items.find((row) => row[0] === "SKT96300-T")[6], /skt96300/i);
  assert.doesNotMatch(tektonBlob, /privateCost|costSource|gross margin|Home Depot|Lowe'?s|Yorktown Tools LLC/i);
  assert.equal(tekton.items.some((row) => /in stock|qty on hand/i.test(row[1])), false);
  assert.doesNotMatch(tektonBlob, /—/);
  assert.match(shopJs, /Add to Local Delivery Order/);
  assert.match(shopJs, /MAP_EXACT_MSRP/);
  assert.match(shopJs, /loading="lazy"/);
  assert.match(shopJs, /decoding="async"/);
  assert.match(shopJs, /Featured Tekton Contractor Picks|featuredSkus/);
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
