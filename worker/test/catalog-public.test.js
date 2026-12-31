import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync(new URL("../../data/catalog-public.json", import.meta.url), "utf8"));
const tekton = JSON.parse(readFileSync(new URL("../../data/tekton-public.json", import.meta.url), "utf8"));
const pyramex = JSON.parse(readFileSync(new URL("../../data/pyramex-public.json", import.meta.url), "utf8"));
const voltec = JSON.parse(readFileSync(new URL("../../data/voltec-public.json", import.meta.url), "utf8"));
const jackeryPublic = JSON.parse(readFileSync(new URL("../../data/jackery-public.json", import.meta.url), "utf8"));
const fastenmaster = JSON.parse(readFileSync(new URL("../../data/fastenmaster-public.json", import.meta.url), "utf8"));
const aerosmith = JSON.parse(readFileSync(new URL("../../data/aerosmith-public.json", import.meta.url), "utf8"));
const jackery = JSON.parse(readFileSync(new URL("../config/jackery-catalog.json", import.meta.url), "utf8"));
const shopJs = readFileSync(new URL("../../shop.js", import.meta.url), "utf8");
const shopHtml = readFileSync(new URL("../../shop.html", import.meta.url), "utf8");
const publicBlob = JSON.stringify(catalog);
const tektonBlob = JSON.stringify(tekton);
const pyramexBlob = JSON.stringify(pyramex);
const voltecBlob = JSON.stringify(voltec);
const jackeryPublicBlob = JSON.stringify(jackeryPublic);
const fastenmasterBlob = JSON.stringify(fastenmaster);
const aerosmithBlob = JSON.stringify(aerosmith);

test("public catalog is sell-price-only for Victory Series and points at Tekton MSRP data", () => {
  assert.equal(catalog.priceList, "commercial");
  assert.ok(catalog.items.length >= 1);
  for (const item of catalog.items) {
    assert.equal(item.brand, "Victory Series");
    assert.equal(item.price, 24.99);
    assert.equal(item.bronzePrice, undefined);
    assert.equal(item.mapCompliant, true);
    assert.equal(item.cost, undefined);
    assert.equal(item.margin, undefined);
  }
  assert.ok(catalog.brands.some((brand) => brand.id === "tekton" && brand.priced === true));
  assert.ok(catalog.brands.some((brand) => brand.id === "pyramex" && brand.priced === true));
  assert.ok(catalog.brands.some((brand) => brand.id === "voltec" && brand.priced === true));
  assert.ok(catalog.brands.some((brand) => brand.id === "jackery" && brand.priced === true));
  assert.ok(catalog.brands.some((brand) => brand.id === "fastenmaster" && brand.priced === true));
  assert.ok(catalog.brands.some((brand) => brand.id === "aerosmith" && brand.priced === true));
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Tekton"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Pyramex"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Voltec"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Jackery"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "FastenMaster"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Aerosmith"), false);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "Keson"), true);
  assert.equal(catalog.quoteBrands.some((brand) => brand.name === "SOLA"), true);
  assert.equal(catalog.brands.some((brand) => /keson|sola|seymour|metaltech/i.test(brand.name)), false);
  assert.equal(catalog.notices.voltecCopper, "Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change.");
  assert.doesNotMatch(publicBlob, /privateCost|costSource|gross margin|Home Depot|Lowe'?s|Yorktown Tools LLC|Bronze|Silver|Gold|bronzePrice|bronzeRate/i);
  assert.doesNotMatch(publicBlob, /—/);
  assert.match(catalog.notices.priceChange, /Prices and availability are subject to change/);
  assert.match(catalog.notices.localDelivery, /Local Delivery Only/);
  assert.ok(catalog.brandNoteTemplates.copperVolatility);
  assert.ok(catalog.quoteBrands.some((brand) => brand.name === "Keson"));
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

test("Pyramex public catalog is sell-price-only with official image paths and no cost or margin fields", () => {
  assert.equal(pyramex.brand, "Pyramex");
  assert.equal(pyramex.pricingRule, "COMMERCIAL");
  assert.equal(pyramex.imagePrefix, "https://cdn.shopify.com/s/files/1/0569/0202/5305/");
  assert.equal(pyramex.count, 2322);
  assert.equal(pyramex.items.length, 2322);
  assert.ok(Array.isArray(pyramex.featuredSkus) && pyramex.featuredSkus.length >= 6);
  const skus = new Set();
  let pictured = 0;
  let unpictured = 0;
  for (const row of pyramex.items) {
    assert.equal(row.length, 7);
    const [sku, name, category, series, unit, price, image] = row;
    assert.ok(sku);
    assert.ok(name);
    assert.ok(category);
    assert.ok(series);
    assert.ok(unit);
    assert.equal(typeof price, "number");
    assert.ok(price > 0);
    assert.equal(typeof image, "string");
    if (image) {
      pictured += 1;
      assert.doesNotMatch(image, /^https?:/i);
      assert.match(image, /^(products|files)\//);
    } else {
      unpictured += 1;
    }
    assert.equal(skus.has(sku), false);
    skus.add(sku);
  }
  assert.equal(pictured, 2196);
  assert.equal(unpictured, 126);
  for (const sku of pyramex.featuredSkus) {
    assert.equal(skus.has(sku), true);
    assert.ok(pyramex.items.find((row) => row[0] === sku)[6]);
  }
  assert.equal(pyramex.items.find((row) => row[0] === "SB5710D")[5], 41.16);
  assert.equal(pyramex.items.find((row) => row[0] === "SB5710D")[4], "Dozen (12)");
  assert.equal(pyramex.items.find((row) => row[0] === "S2510ST")[5], 27.81);
  assert.equal(pyramex.items.find((row) => row[0] === "S2510ST")[4], "Dozen (12)");
  assert.equal(pyramex.items.find((row) => row[0] === "S4110STM")[5], 29.08);
  assert.equal(pyramex.items.find((row) => row[0] === "S4110STM")[4], "Dozen (12)");
  assert.equal(pyramex.items.find((row) => row[0] === "GL601L")[5], 39.53);
  assert.equal(pyramex.items.find((row) => row[0] === "GL601L")[4], "Dozen (12 pairs)");
  assert.equal(pyramex.items.find((row) => row[0] === "GL507CL")[5], 106.02);
  assert.equal(pyramex.items.find((row) => row[0] === "GL507CL")[4], "Dozen (12 pairs)");
  assert.equal(pyramex.items.find((row) => row[0] === "GL3006CKFL")[5], 10.54);
  assert.equal(pyramex.items.find((row) => row[0] === "GL3006CKFL")[4], "Pair");
  assert.equal(pyramex.items.find((row) => row[0] === "HP44110")[5], 166.78);
  assert.equal(pyramex.items.find((row) => row[0] === "HP44110")[4], "Case of 16");
  assert.equal(pyramex.items.find((row) => row[0] === "HP54110")[5], 299.76);
  assert.equal(pyramex.items.find((row) => row[0] === "HP54110")[4], "Case of 12");
  assert.equal(pyramex.items.find((row) => row[0] === "RSZH3310L")[5], 65.9);
  assert.equal(pyramex.items.find((row) => row[0] === "RSZH3310L")[4], "Each");
  assert.equal(fastenmaster.items.find((row) => row[0] === "O-FMTLOK04-INDY")[4], 117.19);
  assert.equal(fastenmaster.items.find((row) => row[0] === "O-FMTLOK04-INDY")[3], "Carton of 75");
  assert.equal(aerosmith.items.find((row) => row[0] === "GT012PFP")[4], 77.5);
  assert.equal(aerosmith.items.find((row) => row[0] === "GT012PFP")[3], "Box of 1,000");
  assert.match(pyramex.items.find((row) => row[0] === "SB5710D")[6], /SB5710D/i);
  assert.equal(pyramex.items.find((row) => row[0] === "GL621CVPL")[6], "");
  assert.doesNotMatch(pyramexBlob, /privateCost|costSource|gross margin|MARGIN|IMAP|20%|Home Depot|Lowe'?s|Yorktown Tools LLC/i);
  assert.doesNotMatch(pyramexBlob.replaceAll(pyramex.imagePrefix, ""), /https?:\/\//i);
  assert.doesNotMatch(pyramexBlob, /—/);
  assert.match(shopJs, /pyramex-public\.json/);
  assert.match(shopJs, /Featured Pyramex PPE Picks|pyramexFeaturedSkus/);
  assert.match(shopJs, /shop\.html\?brand=/);
  assert.match(shopJs, /data-fallback-group/);
  assert.match(shopHtml, /Shop by Category/);
  assert.match(shopHtml, /Shop by Brand/);
  assert.match(shopJs, /payload\.imagePrefix/);
});

test("Voltec public catalog is sell-price-only with official image paths and the copper notice", () => {
  assert.equal(voltec.brand, "Voltec");
  assert.equal(voltec.pricingRule, "COMMERCIAL");
  assert.equal(voltec.imagePrefix, "https://cdn.shopify.com/s/files/1/0651/3554/2517/");
  assert.equal(voltec.copperNotice, "Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change.");
  assert.equal(voltec.count, 243);
  assert.equal(voltec.items.length, 243);
  assert.ok(Array.isArray(voltec.featuredSkus) && voltec.featuredSkus.length >= 6);
  const skus = new Set();
  let pictured = 0;
  let unpictured = 0;
  for (const row of voltec.items) {
    assert.equal(row.length, 7);
    const [sku, name, category, subcategory, unit, price, image] = row;
    assert.ok(sku);
    assert.ok(name);
    assert.ok(category);
    assert.ok(subcategory);
    assert.ok(unit);
    assert.equal(typeof price, "number");
    assert.ok(price > 0);
    assert.equal(typeof image, "string");
    if (image) {
      pictured += 1;
      assert.doesNotMatch(image, /^https?:/i);
      assert.match(image, /^(products|files)\//);
    } else {
      unpictured += 1;
    }
    assert.equal(skus.has(sku), false);
    skus.add(sku);
  }
  assert.equal(pictured, 215);
  assert.equal(unpictured, 28);
  for (const sku of voltec.featuredSkus) {
    assert.equal(skus.has(sku), true);
    assert.ok(voltec.items.find((row) => row[0] === sku)[6]);
  }
  assert.equal(voltec.items.find((row) => row[0] === "01-00039")[5], 4.17);
  assert.match(voltec.items.find((row) => row[0] === "01-00039")[6], /01-00039/);
  assert.equal(voltec.items.find((row) => row[0] === "PH5825")[6], "");
  assert.doesNotMatch(voltecBlob, /privateCost|costSource|gross margin|MARGIN|IMAP|20%|Home Depot|Lowe'?s|Yorktown Tools LLC/i);
  assert.doesNotMatch(voltecBlob.replaceAll(voltec.imagePrefix, ""), /https?:\/\//i);
  assert.doesNotMatch(voltecBlob, /—/);
  assert.match(shopJs, /voltec-public\.json/);
  assert.match(shopJs, /Featured Voltec Power|voltecFeaturedSkus/);
  assert.match(shopHtml, /Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change\./);
  assert.match(shopJs, /Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change\./);
});

function assertCompactCatalog(payload, blob, { brand, pricingRule, count, pictured, unpictured, imagePrefix, featuredNeedPhoto }) {
  assert.equal(payload.brand, brand);
  assert.equal(payload.pricingRule, pricingRule);
  assert.equal(payload.imagePrefix, imagePrefix);
  assert.equal(payload.count, count);
  assert.equal(payload.items.length, count);
  assert.ok(Array.isArray(payload.featuredSkus) && payload.featuredSkus.length >= 6);
  const skus = new Set();
  let picturedCount = 0;
  let unpicturedCount = 0;
  for (const row of payload.items) {
    assert.equal(row.length, 6);
    const [sku, name, category, unit, price, image] = row;
    assert.ok(sku);
    assert.ok(name);
    assert.ok(category);
    assert.ok(unit);
    assert.equal(typeof price, "number");
    assert.ok(price > 0);
    assert.equal(typeof image, "string");
    if (image) {
      picturedCount += 1;
      assert.doesNotMatch(image, /^https?:/i);
    } else {
      unpicturedCount += 1;
    }
    assert.equal(skus.has(sku), false);
    skus.add(sku);
  }
  assert.equal(picturedCount, pictured);
  assert.equal(unpicturedCount, unpictured);
  for (const sku of payload.featuredSkus) {
    assert.equal(skus.has(sku), true);
    if (featuredNeedPhoto) assert.ok(payload.items.find((row) => row[0] === sku)[5]);
  }
  assert.doesNotMatch(blob, /privateCost|costSource|gross margin|MARGIN|IMAP|20%|Home Depot|Lowe'?s|Yorktown Tools LLC|distributor/i);
  assert.doesNotMatch(blob.replaceAll(payload.imagePrefix, ""), /https?:\/\//i);
  assert.doesNotMatch(blob, /—/);
}

test("Jackery public catalog is commercial sell-price-only with official image paths and no cost fields", () => {
  assertCompactCatalog(jackeryPublic, jackeryPublicBlob, {
    brand: "Jackery",
    pricingRule: "COMMERCIAL",
    count: 81,
    pictured: 72,
    unpictured: 9,
    imagePrefix: "https://cdn.shopify.com/s/files/1/0970/9262/",
    featuredNeedPhoto: true,
  });
  const jackeryCatalog = JSON.parse(readFileSync(new URL("../../data/catalog/jackery.json", import.meta.url), "utf8"));
  assert.deepEqual(jackeryCatalog, jackeryPublic);
  assert.equal(catalog.brands.find((brand) => brand.id === "jackery").pricingRule, "COMMERCIAL");
  const jackeryPrices = {
    "21-0001-000292": 559,
    "21-0001-000457": 589,
    "21-0001-000445": 649,
    "21-0001-000449": 749,
    "21-0001-000450": 739,
    "21-0001-000368": 949,
    "21-0001-000301": 1199,
    "21-0001-000266": 999,
    "21-0001-000402": 1199,
    "21-0001-000337": 1499,
    "21-0001-000340": 1899,
    "21-0001-000288": 3499,
    "21-0008-000050": 999,
    "21-0008-000034": 1499,
    "21-0008-000024": 2899,
    "21-0006-000117": 1299,
    "21-0006-000144": 269,
    "21-0002-000113": 299,
    "21-0002-000063": 429,
    "21-0001-000519": 702.5,
    "21-0001-000518": 1069,
    "21-0001-000544": 1609,
  };
  for (const [sku, price] of Object.entries(jackeryPrices)) {
    assert.equal(jackeryPublic.items.find((row) => row[0] === sku)[4], price);
  }
  assert.equal(jackeryPublic.items.find((row) => row[0] === "21-0001-000274")[4], 449);
  assert.equal(jackeryPublic.items.find((row) => row[0] === "21-0001-000360")[4], 249);
  assert.equal(jackeryPublic.items.find((row) => row[0] === "21-0001-000274")[5], "");
  assert.doesNotMatch(jackeryPublicBlob, /MAP_EXACT_MSRP|exact MSRP/i);
  assert.doesNotMatch(shopHtml, /Jackery exact MSRP|Tekton or Jackery exact MSRP|Tekton and Jackery exact MSRP/);
  assert.match(shopJs, /Power stations, solar generators, and Red Cross Series units at current commercial prices\./);
  assert.match(shopJs, /jackery-public\.json/);
  assert.match(shopHtml, /Jackery/);
  assert.match(shopHtml, /Prices and availability are subject to change/);
});

test("Jackery bundle SKUs stay listed at price and require a call for availability", () => {
  const callSkus = jackeryPublic.items
    .map((row) => row[0])
    .filter((sku) => String(sku).startsWith("60-") || sku === "21-0009-000182");
  assert.equal(callSkus.length, 31);
  assert.equal(Object.keys(jackeryPublic.availability).length, 31);
  for (const sku of callSkus) {
    assert.equal(jackeryPublic.availability[sku], "call");
    const row = jackeryPublic.items.find((item) => item[0] === sku);
    assert.equal(typeof row[4], "number");
    assert.ok(row[4] > 0);
  }
  assert.equal(jackeryPublic.availability["21-0001-000266"], undefined);
  assert.equal(jackeryPublic.items.find((row) => row[0] === "21-0009-000182")[4], 419);
  assert.match(shopJs, /availability: payload\.availability\?\.\[row\[0\]\] \|\| ""/);
  assert.match(shopJs, /Call for availability/);
  assert.match(shopJs, /tel:\+17579405171/);
  assert.match(shopJs, /\(757\) 940-5171/);
  assert.match(shopJs, /if \(isCallForAvailability\(item\)\) return;/);
  assert.match(shopJs, /isCallForAvailability\(current\)/);
  assert.match(shopJs, /line\.brand === "Pyramex" \|\| line\.brand === "Jackery"/);
  assert.match(shopJs, /current\.brand === line\.brand/);
});

test("FastenMaster public catalog is sell-price-only with official image paths", () => {
  assertCompactCatalog(fastenmaster, fastenmasterBlob, {
    brand: "FastenMaster",
    pricingRule: "COMMERCIAL",
    count: 371,
    pictured: 289,
    unpictured: 82,
    imagePrefix: "https://d3g5z6m6vcoqo2.cloudfront.net/images/",
    featuredNeedPhoto: true,
  });
  assert.equal(fastenmaster.items.find((row) => row[0] === "72000")[4], 17.14);
  assert.match(shopJs, /fastenmaster-public\.json/);
  assert.match(shopHtml, /FastenMaster/);
});

test("Aerosmith public catalog is sell-price-only and keeps photos only when a URL is present", () => {
  assertCompactCatalog(aerosmith, aerosmithBlob, {
    brand: "Aerosmith",
    pricingRule: "COMMERCIAL",
    count: 534,
    pictured: 5,
    unpictured: 529,
    imagePrefix: "https://images.marketpath.com/2301f574-c9a8-4fb0-9a8e-be977f8106b6/image/ef15e1bf-d864-4f8a-9073-2d2ebcd739eb/",
    featuredNeedPhoto: false,
  });
  assert.equal(aerosmith.items.find((row) => row[0] === "WAG38214")[4], 15.68);
  assert.equal(aerosmith.items.find((row) => row[0] === "WAG38214")[5], "");
  assert.equal(aerosmith.items.find((row) => row[0] === "GT38LI")[2], "Gas Tools and Pins");
  assert.match(shopJs, /aerosmith-public\.json/);
  assert.match(shopHtml, /Aerosmith/);
  assert.match(shopJs, /Victory Series", "Tekton", "Pyramex", "Voltec", "Jackery", "FastenMaster", "Aerosmith"/);
});

test("public accounts page is a commercial account page with no tier names", () => {
  const accountsHtml = readFileSync(new URL("../../accounts.html", import.meta.url), "utf8");
  const shopHtml = readFileSync(new URL("../../shop.html", import.meta.url), "utf8");
  const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const accountsCopy = accountsHtml.replace(/<style[\s\S]*?<\/style>/gi, "");
  assert.match(accountsCopy, /Commercial Accounts for Working Crews/);
  assert.match(accountsCopy, /credit application/i);
  assert.match(accountsCopy, /NET15 or NET30/);
  assert.match(accountsCopy, /Free local delivery/);
  assert.match(accountsCopy, /Consignment restock/);
  assert.doesNotMatch(accountsCopy, /Bronze|Silver|Gold|Account Tiers|margin|markup|above cost/i);
  assert.doesNotMatch(shopHtml, /Bronze|Account Tiers|accounts\.html|>Accounts</);
  assert.doesNotMatch(indexHtml, /Account Tiers|accounts\.html|>Accounts</);
  assert.doesNotMatch(accountsHtml, /accounts\.html" class="active">Accounts|>Accounts</);
  const sitemap = readFileSync(new URL("../../sitemap.xml", import.meta.url), "utf8");
  assert.doesNotMatch(sitemap, /accounts\.html/);
  assert.match(shopJs, /Commercial price/);
  assert.doesNotMatch(shopJs, /Bronze commercial price|Bronze prices/);
  assert.doesNotMatch(accountsCopy, /Yorktown Tools LLC/);
  assert.doesNotMatch(accountsCopy, /—/);
});

test("about page newsletter and press cards stay current and local", () => {
  const aboutHtml = readFileSync(new URL("../../about.html", import.meta.url), "utf8");
  assert.match(aboutHtml, /From the Founder's Desk/);
  assert.match(aboutHtml, /Real stories and lessons from building Yorktown Tools, from day one to today\./);
  assert.match(aboutHtml, /href="https:\/\/yorktowntools\.beehiiv\.com\/"/);
  assert.match(aboutHtml, /Read the Full Newsletter Series/);
  assert.doesNotMatch(aboutHtml, /First 6 Months|first six months|Starting a Tool Company/i);
  assert.match(aboutHtml, /src="\/img\/press\/virginian-pilot-yorktown-tools\.webp"/);
  assert.match(aboutHtml, /src="\/img\/press\/voyage-virginia-zachary-barber\.webp"/);
  assert.match(aboutHtml, /href="https:\/\/www\.pilotonline\.com\/2026\/06\/10\/yorktown-tools-army-veteran\/"/);
  assert.match(aboutHtml, /href="https:\/\/voyagevirginia\.com\/interview\/meet-zachary-barber-of-yorktown-tools\/"/);
  assert.match(aboutHtml, /Read the Article/);
  assert.doesNotMatch(aboutHtml, /class="press-links"/);
  assert.doesNotMatch(aboutHtml, /Yorktown Tools LLC/);
  assert.doesNotMatch(aboutHtml, /—/);
  const pilotPhoto = readFileSync(new URL("../../img/press/virginian-pilot-yorktown-tools.webp", import.meta.url));
  const voyagePhoto = readFileSync(new URL("../../img/press/voyage-virginia-zachary-barber.webp", import.meta.url));
  assert.equal(pilotPhoto.length > 1000, true);
  assert.equal(voyagePhoto.length > 1000, true);
});

test("homepage and about page link the 2027 line card, and the old URL serves the same bytes", () => {
  const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const aboutHtml = readFileSync(new URL("../../about.html", import.meta.url), "utf8");
  assert.match(indexHtml, /href="\/Yorktown-Tools-Line-Card-2027\.pdf"/);
  assert.match(aboutHtml, /href="\/Yorktown-Tools-Line-Card-2027\.pdf"/);
  assert.doesNotMatch(indexHtml, /Yorktown-Tools-Line-Card-2026\.pdf/);
  assert.doesNotMatch(aboutHtml, /Yorktown-Tools-Line-Card-2026\.pdf/);
  const card2027 = readFileSync(new URL("../../Yorktown-Tools-Line-Card-2027.pdf", import.meta.url));
  const card2026 = readFileSync(new URL("../../Yorktown-Tools-Line-Card-2026.pdf", import.meta.url));
  assert.equal(card2027.equals(card2026), true);
  assert.equal(card2027.length > 1000, true);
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
