const CART_KEY = "yorktownDeliveryCart";
const FORMSPREE = "https://formspree.io/f/xanlvyan";
const PAGE_SIZE = 36;
const BRAND_ORDER = ["Victory Series", "Tekton", "Pyramex", "Voltec", "Jackery", "FastenMaster", "Aerosmith"];

const money = (value) => `$${Number(value).toFixed(2)}`;

const shopState = {
    items: [],
    bySku: new Map(),
    filtered: [],
    visible: PAGE_SIZE,
    query: "",
    brand: "",
    brandId: "",
    hub: "",
    series: "",
    group: "",
    browseAll: false,
    featuredSkus: [],
    pyramexFeaturedSkus: [],
    voltecFeaturedSkus: [],
    jackeryFeaturedSkus: [],
    fastenmasterFeaturedSkus: [],
    aerosmithFeaturedSkus: [],
    voltecCopperNotice: "Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change.",
    imagePrefix: "https://images.tekton.com/assets/",
    searchTimer: 0,
};

const BRANDS = {
    "victory-series": {
        id: "victory-series",
        name: "Victory Series",
        aliases: ["victory", "victory series", "victory-series"],
        category: "Safety & PPE",
        categoryPage: "/Safety-PPE.html",
        blurb: "House brand drivers gloves at the commercial price of $24.99.",
        notice: "",
        hubs: [
            { id: "drivers-gloves", title: "Drivers Gloves", fallback: "/img/opt/victoryglovescloseup.webp", match: () => true },
        ],
    },
    pyramex: {
        id: "pyramex",
        name: "Pyramex",
        aliases: ["pyramex"],
        category: "Safety & PPE",
        categoryPage: "/Safety-PPE.html",
        blurb: "Safety eyewear, gloves, hard hats, hi-vis, and related PPE at the commercial price.",
        notice: "",
        hubs: [
            { id: "safety-eyewear", title: "Safety Eyewear", categories: ["Eyewear"] },
            { id: "work-gloves", title: "Work Gloves", categories: ["Gloves"] },
            { id: "head-protection", title: "Head Protection (Hard Hats)", categories: ["Head Protection"] },
            { id: "hi-vis-workwear", title: "Hi-Vis & Workwear", categories: ["Workwear"] },
            { id: "hearing-protection", title: "Hearing Protection", categories: ["Hearing Protection"] },
            { id: "rainwear", title: "Rainwear", categories: ["Rainwear"] },
            { id: "welding-protection", title: "Welding Protection", categories: ["Welding Protection"] },
            { id: "respirators-ergonomics", title: "Respirators & Ergonomics", categories: ["Respirators", "Ergonomics"] },
            { id: "accessories", title: "Accessories", categories: ["Accessories"] },
        ],
    },
    tekton: {
        id: "tekton",
        name: "Tekton",
        aliases: ["tekton"],
        category: "Hand Tools",
        categoryPage: "/precision-hand-tools.html",
        blurb: "Sockets, wrenches, drivers, pliers, and organization at exact MSRP.",
        notice: "Tekton® is a registered trademark of Tekton, Inc.",
        hubs: [
            { id: "sockets-ratchets", title: "Sockets & Ratchets", groups: ["Hand Drive Sockets", "Ratchets and Breaker Bars"] },
            { id: "wrenches", title: "Wrenches", groups: ["Wrenches"] },
            { id: "screwdrivers-hex", title: "Screwdrivers & Hex Keys", groups: ["Screwdrivers", "Hex Keys"] },
            { id: "pliers-cutters", title: "Pliers & Cutters", groups: ["Pliers", "Cutting Tools"] },
            { id: "impact", title: "Impact Sockets & Tools", groups: ["Impact Sockets"] },
            { id: "hammers-pry", title: "Hammers & Pry Bars", groups: ["Hammers", "Picks and Pry Bars", "Punches and Chisels", "Other Hand Tools"] },
            { id: "storage", title: "Tool Storage & Organizers", groups: ["Organization"] },
            { id: "sets-kits", title: "Sets & Kits", match: (item) => /\b(set|kit|bundle)\b/i.test(`${item.name} ${item.categoryLabel}`) },
        ],
    },
    voltec: {
        id: "voltec",
        name: "Voltec",
        aliases: ["voltec"],
        category: "Cords, Power & Lighting",
        categoryPage: "/cords-power-lighting.html",
        blurb: "Extension cords, jobsite power, work lights, and temporary power at the commercial price.",
        notice: "Copper and wire pricing fluctuates monthly; Voltec prices and availability are subject to change.",
        hubs: [
            { id: "extension-cords", title: "Extension Cords", categories: ["Outdoor 300V Extension Cords", "Workbench Cords", "Cord Reels"] },
            { id: "jobsite-power", title: "Jobsite Power & Spider Boxes", categories: ["Temporary Power", "Surge Power Centers", "Wiring Devices"] },
            { id: "work-lights", title: "Work Lights & String Lights", categories: ["Lighting"] },
            { id: "generator-locking", title: "Generator & Locking Cords", categories: ["Outdoor 600V Extension Cords"], match: (item) => /locking|generator|l5-|l6-|l14-/i.test(`${item.name} ${item.series || ""} ${item.category || ""}`) },
            { id: "adapters-splitters", title: "Adapters & Splitters", categories: ["Adapters"] },
            { id: "appliance-repair", title: "Appliance & Repair Cords", categories: ["Indoor Air Conditioning/Appliance Cords", "Power Supply & Range/Dryer Cords"] },
            { id: "jobsite-hoses", title: "Jobsite Hoses", categories: ["Flexon Water Hoses", "Flextreme Professional", "Flextreme Performance Rubber", "Flextreme Hot Water Performance Rubber", "Sprinkler Hose"] },
        ],
    },
    jackery: {
        id: "jackery",
        name: "Jackery",
        aliases: ["jackery"],
        category: "Portable Power",
        categoryPage: "/portable-power.html",
        blurb: "Power stations, solar generators, and Red Cross Series units at current commercial prices.",
        notice: "",
        hubs: [
            { id: "power-stations", title: "Portable Power Stations", categories: ["Power Stations"] },
            { id: "solar", title: "Solar Generators & Panels", categories: ["Solar Generators", "Solar Panels"] },
            { id: "red-cross", title: "Red Cross Series", categories: ["Red Cross Series"] },
            { id: "accessories", title: "Accessories & Cables", categories: ["Accessories", "Battery Packs", "Power Conversion Accessories"] },
        ],
    },
    fastenmaster: {
        id: "fastenmaster",
        name: "FastenMaster",
        aliases: ["fastenmaster", "fasten master"],
        category: "Fasteners",
        categoryPage: "/Fasteners.html",
        blurb: "TimberLOK, LedgerLOK, HeadLOK, ThruLOK, FlatLOK, Cortex, and TigerClaw at the commercial price.",
        notice: "",
        hubs: [
            { id: "structural", title: "Structural Wood Screws", categories: ["Timberlok", "Ledgerlok", "Headlok", "Thrulok", "Flatlok", "Versalok"] },
            { id: "hidden-deck", title: "Hidden Deck Fasteners", match: (item) => /cortex|tiger claw|trapese|trapease|concealoc|edgeloc|guarddog/i.test(item.category || item.group || "") },
            { id: "subfloor-framing", title: "Subfloor & Framing", categories: ["Pamfast", "Framefast", "Mvp", "Nlb", "Lateral Supports"] },
            { id: "tools-systems", title: "Tools & Systems", categories: ["Deck Frame Coating", "Pam Cortex Screw Only"], match: (item) => /gun|tool|bit|coating/i.test(`${item.name} ${item.category || ""}`) },
        ],
    },
    aerosmith: {
        id: "aerosmith",
        name: "Aerosmith",
        aliases: ["aerosmith"],
        category: "Fasteners",
        categoryPage: "/Fasteners.html",
        blurb: "Wedge anchors, concrete screws, drop-ins, epoxy, and gas tools at the commercial price.",
        notice: "",
        hubs: [
            { id: "wedge-anchors", title: "Wedge Anchors", fallback: "/img/opt/wedge-anchor.webp", match: (item) => /wedge anchor|sure-bolt|concrete bolts/i.test(item.category || "") },
            { id: "screw-concrete", title: "Screw & Concrete Anchors", fallback: "/img/opt/concrete-screw.webp", match: (item) => /surecon|sure-con|strike|nailin|lag shield|split drive|expansion|toggle|ez-zip|plastic anchor|calk in|hollow block|hangerz|blue banger|sure-bit/i.test(item.category || "") },
            { id: "dropin-sleeve", title: "Drop-In & Sleeve Anchors", fallback: "/img/opt/screw-anchor.webp", match: (item) => /drop in|sleeve anchor/i.test(item.category || "") },
            { id: "epoxy", title: "Epoxy & Adhesives", fallback: "/img/opt/fasteners.webp", match: (item) => /epoxy|adhesive/i.test(item.category || "") },
            { id: "gas-tools", title: "Gas Tools & Pins", fallback: "/img/opt/powder-pins.webp", categories: ["Gas Tools and Pins"] },
        ],
    },
};

const CATEGORY_DIRECTORY = [
    { id: "safety", title: "Safety & PPE", page: "/Safety-PPE.html", image: "/img/opt/safety-glasses.webp", brands: ["pyramex", "victory-series"] },
    { id: "hand-tools", title: "Hand Tools", page: "/precision-hand-tools.html", image: "/img/opt/texton-pics.webp", brands: ["tekton"] },
    { id: "portable-power", title: "Portable Power", page: "/portable-power.html", image: "/img/opt/jackerypowerstation.webp", brands: ["jackery"] },
    { id: "cords-power-lighting", title: "Cords, Power & Lighting", page: "/cords-power-lighting.html", image: "/img/opt/battery-packs.webp", brands: ["voltec"] },
    { id: "fasteners", title: "Fasteners", page: "/Fasteners.html", image: "/img/opt/fasteners.webp", brands: ["fastenmaster", "aerosmith"] },
];

function itemPrice(item) {
    return Number(item?.price ?? item?.bronzePrice);
}

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.map((line) => ({ ...line, price: itemPrice(line) }));
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartChrome();
}

function cartCount(cart = loadCart()) {
    return cart.reduce((sum, line) => sum + Number(line.qty || 0), 0);
}

function priceLabel(item) {
    return item.pricingRule === "MAP_EXACT_MSRP" ? "MSRP" : "Commercial";
}

function sellUnitLabel(unit) {
    const raw = String(unit || "Each").trim();
    if (/^each$/i.test(raw)) return "Each";
    if (/^pair$/i.test(raw)) return "Pair";
    return raw;
}

function isCallForAvailability(item) {
    return item?.availability === "call";
}

function addToCart(item, qty = 1) {
    if (isCallForAvailability(item)) return;
    const amount = Math.max(1, Number(qty) || 1);
    const cart = loadCart();
    const existing = cart.find((line) => line.sku === item.sku);
    if (existing) existing.qty += amount;
    else {
        cart.push({
            sku: item.sku,
            name: item.name,
            variant: item.variant || "",
            brand: item.brand,
            unit: item.unit || "each",
            packaging: item.packaging || "",
            price: itemPrice(item),
            pricingRule: item.pricingRule || "COMMERCIAL",
            qty: amount,
        });
    }
    saveCart(cart);
}

function setQty(sku, qty) {
    const cart = loadCart();
    const next = cart
        .map((line) => (line.sku === sku ? { ...line, qty: Math.max(0, Number(qty) || 0) } : line))
        .filter((line) => line.qty > 0);
    saveCart(next);
}

function cartTotal(cart = loadCart()) {
    return cart.reduce((sum, line) => sum + itemPrice(line) * Number(line.qty), 0);
}

function lineLabel(line) {
    return `${line.name}${line.variant ? `, ${line.variant}` : ""} (${line.sku})`;
}

function updateCartChrome() {
    const count = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
        el.textContent = String(count);
    });
    const fab = document.getElementById("cart-fab");
    const viewingProducts = Boolean(document.getElementById("results-panel") && !document.getElementById("results-panel").hidden);
    if (fab) fab.classList.toggle("visible", count > 0 && !viewingProducts && !fab.classList.contains("cart-in-view"));
    renderCart();
}

function renderCart() {
    const mount = document.getElementById("cart-lines");
    const totalEl = document.getElementById("cart-total");
    if (!mount) return;
    const cart = loadCart();
    if (!cart.length) {
        mount.innerHTML = `<p class="cart-empty">Your local delivery cart is empty. Add priced items, or send a quote request for any brand on our line card.</p>`;
        if (totalEl) totalEl.textContent = "Cart total: $0.00";
        return;
    }
    mount.innerHTML = cart.map((line) => `
        <div class="cart-line">
            <div>
                <strong>${escapeHtml(lineLabel(line))}</strong>
                <div class="sku-meta">${escapeHtml(line.brand)} · ${money(itemPrice(line))} ${escapeHtml(priceLabel(line))}${line.packaging ? ` · ${escapeHtml(line.packaging)}` : ""} · ${escapeHtml(sellUnitLabel(line.unit))}</div>
            </div>
            <input type="number" min="1" value="${Number(line.qty)}" data-qty-sku="${escapeHtml(line.sku)}" aria-label="Quantity for ${escapeHtml(line.sku)}">
            <div>${money(itemPrice(line) * line.qty)}</div>
            <button type="button" class="cart-remove" data-remove-sku="${escapeHtml(line.sku)}" aria-label="Remove ${escapeHtml(line.sku)}">Remove</button>
        </div>
    `).join("");
    if (totalEl) totalEl.textContent = `Cart total: ${money(cartTotal(cart))}`;
}

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function matchesQuery(item, query) {
    if (!query) return true;
    const exact = query.trim().toLowerCase();
    const exactSku = shopState.items.some((row) => row.sku.toLowerCase() === exact);
    if (exactSku) return item.sku.toLowerCase() === exact;
    return exact.split(/\s+/).filter(Boolean).every((part) => item.hay.includes(part));
}

function resolveBrand(value) {
    const raw = String(value || "").trim().toLowerCase();
    if (!raw) return null;
    return Object.values(BRANDS).find((brand) => brand.id === raw || brand.name.toLowerCase() === raw || brand.aliases.includes(raw)) || null;
}

function brandItems(brandId = shopState.brandId) {
    const brand = BRANDS[brandId];
    if (!brand) return [];
    return shopState.items.filter((item) => item.brand === brand.name);
}

function hubConfig(brandId = shopState.brandId, hubId = shopState.hub) {
    return BRANDS[brandId]?.hubs.find((hub) => hub.id === hubId) || null;
}

function itemInHub(item, hub) {
    if (!hub) return true;
    if (typeof hub.match === "function" && hub.match(item)) return true;
    if (hub.categories && hub.categories.includes(item.category || item.group)) return true;
    if (hub.groups && hub.groups.includes(item.group)) return true;
    return false;
}

function hubItems(brandId = shopState.brandId, hubId = shopState.hub) {
    const hub = hubConfig(brandId, hubId);
    return brandItems(brandId).filter((item) => itemInHub(item, hub));
}

function tileImage(items, fallback, prefer) {
    const pictured = items.filter((item) => item.image && !/adapter|replacement|case|bracket|accessor/i.test(item.name));
    const pool = pictured.length ? pictured : items.filter((item) => item.image);
    if (prefer) {
        const preferred = pool.find((item) => prefer.test(`${item.name} ${item.categoryLabel || ""} ${item.group || ""}`));
        if (preferred) return preferred.image;
    }
    return pool[0]?.image || fallback || "";
}

function productRank(item) {
    const name = item.name || "";
    if (/adapt[oe]r|replacement|bracket|accessor|headgear/i.test(name) && !/hard hat -/i.test(name)) return 3;
    if ((/hard hat|helmet/i.test(name)) && !/bump|adapt/i.test(name)) return 0;
    if (/bump cap/i.test(name)) return 1;
    return 2;
}

function sortHubProducts(items) {
    return [...items].sort((a, b) => {
        const rank = productRank(a) - productRank(b);
        if (rank) return rank;
        return a.name.localeCompare(b.name);
    });
}

function formatCount(value) {
    return Number(value || 0).toLocaleString("en-US");
}

function brandHeaderImage(brand, items) {
    const featuredKey = {
        pyramex: "pyramexFeaturedSkus",
        tekton: "featuredSkus",
        voltec: "voltecFeaturedSkus",
        jackery: "jackeryFeaturedSkus",
        fastenmaster: "fastenmasterFeaturedSkus",
        aerosmith: "aerosmithFeaturedSkus",
    }[brand.id];
    const featured = (featuredKey ? shopState[featuredKey] : [])
        .map((sku) => shopState.bySku.get(sku))
        .find((item) => item?.image);
    if (featured) return featured.image;
    return tileImage(items, brand.hubs[0]?.fallback || "", /safety glass|goggle|hard hat|work glove|socket|wrench|power station|extension cord|timberlok|wedge/i);
}

function shopUrl(next = {}) {
    const params = new URLSearchParams();
    const brandId = next.brandId ?? shopState.brandId;
    const hub = next.hub ?? shopState.hub;
    const query = next.query ?? shopState.query;
    const series = next.series ?? shopState.series;
    if (brandId) params.set("brand", brandId);
    if (hub) params.set("hub", hub);
    if (query) params.set("q", query);
    if (series) params.set("series", series);
    const qs = params.toString();
    // Brand hubs stay on yorktowntools.com at shop.html?brand=pyramex and the other priced brand ids.
    return qs ? `/shop.html?${qs}` : "/shop.html";
}

function syncUrl(replace = false) {
    const url = shopUrl();
    if (replace) history.replaceState({}, "", url);
    else history.pushState({}, "", url);
}

function applyFilters() {
    shopState.filtered = sortHubProducts(shopState.items.filter((item) => {
        if (itemPrice(item) == null || Number.isNaN(itemPrice(item))) return false;
        if (shopState.brand && item.brand !== shopState.brand) return false;
        if (shopState.hub && !itemInHub(item, hubConfig())) return false;
        if (shopState.group && item.group !== shopState.group) return false;
        if (shopState.series && (item.series || item.categoryLabel || "") !== shopState.series) return false;
        return matchesQuery(item, shopState.query);
    }));
}

function categoryBadge(item) {
    const labels = {
        Eyewear: "EYE",
        Gloves: "GLV",
        "Head Protection": "HAT",
        Workwear: "HIV",
        "Hearing Protection": "EAR",
        Rainwear: "RAN",
        "Welding Protection": "WLD",
        Accessories: "ACC",
        Ergonomics: "ERG",
        Respirators: "RSP",
        Lighting: "LGT",
        "Temporary Power": "TMP",
        "Outdoor 300V Extension Cords": "CRD",
        "Outdoor 600V Extension Cords": "CRD",
        "Workbench Cords": "CRD",
        "Indoor Air Conditioning/Appliance Cords": "CRD",
        "Power Supply & Range/Dryer Cords": "CRD",
        "Cord Reels": "REL",
        Adapters: "ADP",
        "Wiring Devices": "WIR",
        "Surge Power Centers": "SRG",
        "Flexon Water Hoses": "HOS",
        "Flextreme Professional": "HOS",
        "Flextreme Performance Rubber": "HOS",
        "Flextreme Hot Water Performance Rubber": "HOS",
        "Sprinkler Hose": "HOS",
        "Power Stations": "PWR",
        "Solar Generators": "SOL",
        "Red Cross Series": "PWR",
        "Battery Packs": "BAT",
        "Solar Panels": "SOL",
        Timberlok: "TLK",
        Headlok: "HLK",
        Ledgerlok: "LLK",
        Thrulok: "THK",
        "Carbon Steel Wedge Anchors": "ANC",
        "304 Stainless Steel Wedge Anchors": "ANC",
        "316 Stainless Steel Wedge Anchors": "ANC",
        "Carbon Steel Drop ins": "DRP",
        "Carbon Steel Sleeve Anchors": "SLV",
    };
    const brandFallback = {
        Voltec: ["PWR", "Jobsite Power"],
        Jackery: ["PWR", "Portable Power"],
        FastenMaster: ["FST", "Fasteners"],
        Aerosmith: ["ANC", "Anchoring"],
        Pyramex: ["PPE", "Safety PPE"],
    };
    const [fallbackCode, fallbackLabel] = brandFallback[item.brand] || ["SKU", item.brand || "Product"];
    const code = labels[item.group] || fallbackCode;
    return `<div class="sku-ppe-badge"><span>${escapeHtml(code)}</span><strong>${escapeHtml(item.group || fallbackLabel)}</strong></div>`;
}

function usesCategoryBadge(brand) {
    return ["Pyramex", "Voltec", "Jackery", "FastenMaster", "Aerosmith"].includes(brand);
}

function cardHtml(item) {
    const image = item.image
        ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" data-fallback-brand="${escapeHtml(item.brand)}" data-fallback-group="${escapeHtml(item.group || "")}">`
        : usesCategoryBadge(item.brand)
            ? categoryBadge(item)
            : `<div class="sku-image-fallback">${escapeHtml(item.brand)} photo unavailable</div>`;
    const packaging = item.brand === "Tekton" && item.packaging ? `<div class="sku-meta">Packaging: ${escapeHtml(item.packaging)}</div>` : "";
    const copper = item.brand === "Voltec" ? `<div class="sku-copper-note">${escapeHtml(shopState.voltecCopperNotice)}</div>` : "";
    const variant = item.variant ? ` · ${escapeHtml(item.variant)}` : "";
    const actions = isCallForAvailability(item)
        ? `<div class="sku-actions">
                    <a class="add-cart-btn call-availability-btn" href="tel:+17579405171">Call for availability<br>(757) 940-5171</a>
                </div>`
        : `<div class="sku-actions">
                    <input type="number" min="1" value="1" data-add-qty="${escapeHtml(item.sku)}" aria-label="Quantity for ${escapeHtml(item.sku)}">
                    <button type="button" class="add-cart-btn" data-add-sku="${escapeHtml(item.sku)}">Add to Local Delivery Order</button>
                </div>`;
    return `
        <article class="sku-card">
            ${image}
            <div class="sku-card-body">
                <h3>${escapeHtml(item.name)}</h3>
                <div class="sku-meta">${escapeHtml(item.brand)}${variant}</div>
                <div class="sku-meta">SKU ${escapeHtml(item.sku)}</div>
                <div class="sku-meta">${escapeHtml(item.categoryLabel || item.group || item.category || "")}</div>
                ${packaging}
                ${copper}
                <div class="sku-price">${money(itemPrice(item))}</div>
                <div class="sku-sell-unit">${escapeHtml(sellUnitLabel(item.unit))}</div>
                <div class="sku-price-note">${item.pricingRule === "MAP_EXACT_MSRP" ? "Exact MSRP" : "Commercial price"}</div>
                ${actions}
            </div>
        </article>
    `;
}

function bindImageFallbacks(root = document) {
    root.querySelectorAll("img[data-fallback-brand]").forEach((img) => {
        img.addEventListener("error", () => {
            if (usesCategoryBadge(img.dataset.fallbackBrand || "")) {
                const wrap = document.createElement("div");
                wrap.innerHTML = categoryBadge({ brand: img.dataset.fallbackBrand, group: img.dataset.fallbackGroup || "" });
                img.replaceWith(wrap.firstElementChild);
                return;
            }
            const fallback = document.createElement("div");
            fallback.className = "sku-image-fallback";
            fallback.textContent = `${img.dataset.fallbackBrand || "Product"} photo unavailable`;
            img.replaceWith(fallback);
        }, { once: true });
    });
}

function currentView() {
    if (shopState.query && !shopState.hub) return shopState.brandId ? "brand-search" : "search";
    if (shopState.brandId && shopState.hub) return "products";
    if (shopState.brandId) return "hub";
    if (shopState.query) return "search";
    return "landing";
}

function highlightShopNav() {
    const links = document.querySelectorAll("#main-nav .mobile-nav a");
    links.forEach((link) => link.classList.remove("active"));
    const brand = BRANDS[shopState.brandId];
    if (!brand) return;
    links.forEach((link) => {
        if (link.textContent.trim() === brand.category) link.classList.add("active");
    });
}

function renderBreadcrumb() {
    const nav = document.getElementById("shop-breadcrumb");
    if (!nav) return;
    const view = currentView();
    if (view === "landing") {
        nav.hidden = true;
        nav.innerHTML = "";
        return;
    }
    const brand = BRANDS[shopState.brandId];
    const hub = hubConfig();
    const crumbs = [`<a href="/">Home</a>`];
    if (brand) {
        crumbs.push(`<a href="${escapeHtml(brand.categoryPage)}">${escapeHtml(brand.category)}</a>`);
        crumbs.push(hub || shopState.query ? `<a href="${escapeHtml(shopUrl({ hub: "", query: "", series: "" }))}">${escapeHtml(brand.name)}</a>` : `<span>${escapeHtml(brand.name)}</span>`);
    } else if (shopState.query) {
        crumbs.push(`<span>Search</span>`);
    }
    if (hub) crumbs.push(`<span>${escapeHtml(hub.title)}</span>`);
    else if (brand && shopState.query) crumbs.push(`<span>Search</span>`);
    nav.hidden = false;
    nav.innerHTML = crumbs.join(`<span class="crumb-sep">/</span>`);
}

function renderLanding() {
    const categoryMount = document.getElementById("category-directory");
    const brandMount = document.getElementById("brand-directory");
    if (categoryMount) {
        categoryMount.innerHTML = CATEGORY_DIRECTORY.map((category) => {
            const brands = category.brands.map((id) => BRANDS[id]).filter(Boolean);
            const count = brands.reduce((sum, brand) => sum + brandItems(brand.id).length, 0);
            return `
                <article class="directory-card">
                    <a class="directory-photo" href="${escapeHtml(category.page)}">
                        <img src="${escapeHtml(category.image)}" alt="${escapeHtml(category.title)}" loading="lazy" decoding="async">
                    </a>
                    <div class="directory-body">
                        <h3><a href="${escapeHtml(category.page)}">${escapeHtml(category.title)}</a></h3>
                        <p>${formatCount(count)} priced items</p>
                        <div class="directory-brands">
                            ${brands.map((brand) => `<a href="${escapeHtml(shopUrl({ brandId: brand.id, hub: "", query: "", series: "" }))}">${escapeHtml(brand.name)}</a>`).join("")}
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }
    if (brandMount) {
        brandMount.innerHTML = BRAND_ORDER.map((name) => {
            const brand = Object.values(BRANDS).find((row) => row.name === name);
            const items = brandItems(brand.id);
            const image = brandHeaderImage(brand, items);
            return `
                <a class="brand-directory-card" href="${escapeHtml(shopUrl({ brandId: brand.id, hub: "", query: "", series: "" }))}">
                    <div class="brand-directory-photo">
                        ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(brand.name)}" loading="lazy" decoding="async">` : `<div class="sku-image-fallback">${escapeHtml(brand.name)}</div>`}
                    </div>
                    <div class="brand-directory-body">
                        <h3>${escapeHtml(brand.name)}</h3>
                        <p>${formatCount(items.length)} priced items</p>
                        <span>Browse Categories →</span>
                    </div>
                </a>
            `;
        }).join("");
    }
}

function renderBrandHub() {
    const brand = BRANDS[shopState.brandId];
    const header = document.getElementById("brand-hub-header");
    const notice = document.getElementById("brand-hub-notice");
    const tiles = document.getElementById("hub-tiles");
    const search = document.getElementById("hub-search");
    if (!brand || !header || !tiles) return;
    const items = brandItems(brand.id);
    const image = brandHeaderImage(brand, items);
    header.innerHTML = `
        <div class="brand-hub-mark">
            ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(brand.name)}" loading="eager" decoding="async">` : ""}
        </div>
        <div>
            <p class="shop-kicker">${escapeHtml(brand.category)}</p>
            <h1>${escapeHtml(brand.name)}</h1>
            <p>${escapeHtml(brand.blurb)} ${formatCount(items.length)} priced items.</p>
        </div>
    `;
    if (notice) {
        const text = brand.id === "voltec" ? shopState.voltecCopperNotice : brand.notice;
        notice.hidden = !text;
        notice.textContent = text || "";
    }
    if (search) {
        search.placeholder = `Search ${brand.name} by part number or product`;
        if (shopState.query) search.value = shopState.query;
    }
    tiles.innerHTML = brand.hubs.map((hub) => {
        const hubRows = items.filter((item) => itemInHub(item, hub));
        if (!hubRows.length) return "";
        const featuredHat = hub.id === "head-protection" ? hubRows.find((item) => item.sku === "HP54110" && item.image) : null;
        const photo = featuredHat?.image || tileImage(hubRows, hub.fallback || "", hub.id === "head-protection" ? /ridgeline hard hat|hard hat -/i : hub.id === "safety-eyewear" ? /venture|intruder|safety glass/i : null);
        return `
            <a class="hub-tile" href="${escapeHtml(shopUrl({ hub: hub.id, query: "", series: "" }))}" data-hub="${escapeHtml(hub.id)}">
                <div class="hub-tile-photo">
                    ${photo ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(hub.title)}" loading="lazy" decoding="async">` : `<div class="sku-image-fallback">${escapeHtml(hub.title)}</div>`}
                </div>
                <div class="hub-tile-body">
                    <h2>${escapeHtml(hub.title)}</h2>
                    <p>${formatCount(hubRows.length)} SKUs</p>
                </div>
            </a>
        `;
    }).join("");
}

function renderSeriesPills() {
    const mount = document.getElementById("series-pills");
    if (!mount) return;
    if (!shopState.hub) {
        mount.hidden = true;
        mount.innerHTML = "";
        return;
    }
    const values = [...new Set(hubItems().map((item) => item.series || item.categoryLabel).filter(Boolean))];
    if (values.length < 2 || values.length > 18) {
        mount.hidden = true;
        mount.innerHTML = "";
        return;
    }
    mount.hidden = false;
    mount.innerHTML = [`<button type="button" class="series-pill${shopState.series ? "" : " active"}" data-series="">All</button>`]
        .concat(values.map((value) => `<button type="button" class="series-pill${shopState.series === value ? " active" : ""}" data-series="${escapeHtml(value)}">${escapeHtml(value)}</button>`))
        .join("");
}

function renderCatalog() {
    const home = document.getElementById("featured-home");
    const hub = document.getElementById("brand-hub");
    const results = document.getElementById("results-panel");
    const hero = document.getElementById("shop-hero");
    const grid = document.getElementById("sku-grid");
    const empty = document.getElementById("sku-empty");
    const countEl = document.getElementById("sku-count");
    const moreBtn = document.getElementById("load-more");
    const backBtn = document.getElementById("results-back");
    const view = currentView();
    highlightShopNav();
    renderBreadcrumb();
    if (hero) hero.hidden = view !== "landing" && view !== "search";
    if (home) home.hidden = view !== "landing";
    if (hub) hub.hidden = view !== "hub";
    if (results) results.hidden = !(view === "products" || view === "search" || view === "brand-search");
    if (view === "landing") {
        renderLanding();
        updateCartChrome();
        return;
    }
    if (view === "hub") {
        renderBrandHub();
        updateCartChrome();
        return;
    }
    if (!grid) return;
    applyFilters();
    const items = shopState.filtered;
    const brand = BRANDS[shopState.brandId];
    const hubInfo = hubConfig();
    if (backBtn) {
        if (brand && hubInfo) {
            backBtn.hidden = false;
            backBtn.textContent = `← All ${brand.name} Categories`;
        } else if (brand) {
            backBtn.hidden = false;
            backBtn.textContent = `← ${brand.name}`;
        } else {
            backBtn.hidden = false;
            backBtn.textContent = "← Shop";
        }
    }
    const resultsSearch = document.getElementById("results-search");
    if (resultsSearch && resultsSearch.value !== shopState.query) resultsSearch.value = shopState.query;
    renderSeriesPills();
    const voltecNotice = document.getElementById("voltec-filter-notice");
    if (voltecNotice) {
        const showVoltecNotice = shopState.brand === "Voltec" || (items.length > 0 && items.every((item) => item.brand === "Voltec"));
        voltecNotice.hidden = !showVoltecNotice;
        voltecNotice.textContent = shopState.voltecCopperNotice;
    }
    if (countEl) {
        countEl.textContent = items.length
            ? `Showing ${Math.min(shopState.visible, items.length)} of ${items.length} priced items`
            : "No priced items match that search.";
    }
    if (!items.length) {
        grid.innerHTML = "";
        if (empty) empty.hidden = false;
        if (moreBtn) moreBtn.hidden = true;
        updateCartChrome();
        return;
    }
    if (empty) empty.hidden = true;
    grid.innerHTML = items.slice(0, shopState.visible).map(cardHtml).join("");
    bindImageFallbacks(grid);
    if (moreBtn) moreBtn.hidden = shopState.visible >= items.length;
    updateCartChrome();
}

function renderQuoteBrands(catalog) {
    const row = document.getElementById("quote-brands");
    if (!row) return;
    row.innerHTML = (catalog.quoteBrands || []).map((brand) => `
        <a class="quote-chip" href="#cart" data-quote-brand="${escapeHtml(brand.name)}">${escapeHtml(brand.name)}: Request a Quote</a>
    `).join("");
}

function cartMessage(form) {
    const cart = loadCart();
    const lines = cart.map((line) => `${line.qty} x ${lineLabel(line)} at ${money(itemPrice(line))} ${priceLabel(line)}`).join("\n");
    const requestType = form.request_type.value;
    return [
        `Request type: ${requestType}`,
        "Fulfillment: Local delivery only across Hampton Roads / Virginia Peninsula. No shipping.",
        "Prices and availability are subject to change.",
        `Company: ${form.company.value || "Not given"}`,
        `Jobsite / delivery: ${form.jobsite.value || "Not given"}`,
        `Needed by: ${form.needed_by.value || "Not given"}`,
        "",
        cart.length ? "Priced items:" : "No priced items in the cart.",
        lines,
        "",
        "Notes / unpriced brands:",
        form.notes.value || "None",
        "",
        cart.length ? `Cart total: ${money(cartTotal(cart))}` : "",
    ].filter((line) => line !== "").join("\n");
}

async function submitCart(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("cart-status");
    const cart = loadCart();
    const blocked = cart.filter((line) => isCallForAvailability(shopState.bySku.get(line.sku)));
    if (blocked.length) {
        status.className = "cart-status err";
        status.textContent = "Some items in the cart need a call for availability. Call or text (757) 940-5171, or remove those items before sending.";
        return;
    }
    if (!cart.length && !form.notes.value.trim()) {
        status.className = "cart-status err";
        status.textContent = "Add a priced item or tell us which unpriced brands you need quoted.";
        return;
    }
    const payload = new FormData();
    payload.set("name", form.name.value.trim());
    payload.set("company", form.company.value.trim());
    payload.set("email", form.email.value.trim());
    payload.set("phone", form.phone.value.trim());
    payload.set("delivery", form.jobsite.value.trim());
    payload.set("request_type", form.request_type.value);
    payload.set("message", cartMessage(form));
    payload.set("_subject", form.request_type.value === "quote" ? "Yorktown Tools quote request" : "Yorktown Tools local delivery order");
    status.className = "cart-status";
    status.textContent = "Sending your request...";
    try {
        const response = await fetch(FORMSPREE, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: payload,
        });
        if (!response.ok) throw new Error("Formspree rejected the request");
        status.className = "cart-status ok";
        status.textContent = "Request sent. We will follow up with commercial pricing and local delivery details.";
        saveCart([]);
        form.reset();
    } catch {
        const mailto = `mailto:sales@yorktowntools.com?subject=${encodeURIComponent("Yorktown Tools local delivery request")}&body=${encodeURIComponent(cartMessage(form))}`;
        status.className = "cart-status err";
        status.innerHTML = `The form could not send just now. <a href="${mailto}">Email sales@yorktowntools.com</a> or call/text (757) 940-5171.`;
    }
}

function normalizeVictory(item) {
    const normalized = {
        ...item,
        group: item.category || "Safety & PPE",
        categoryLabel: item.category || "Safety & PPE",
        packaging: "",
        pricingRule: "COMMERCIAL",
        unit: item.unit || "pair",
        brandId: "victory-series",
    };
    normalized.hay = `${normalized.sku} ${normalized.brand} ${normalized.name} ${normalized.variant} ${normalized.category} ${normalized.group}`.toLowerCase();
    return normalized;
}

function normalizePyramex(payload) {
    shopState.pyramexFeaturedSkus = payload.featuredSkus || [];
    return (payload.items || []).map((row) => {
        const item = {
            sku: row[0],
            name: row[1],
            categoryLabel: row[2],
            group: row[2],
            series: row[3],
            packaging: "",
            unit: row[4] || "each",
            price: Number(row[5]),
            image: row[6] ? `${payload.imagePrefix || ""}${row[6]}` : "",
            brand: "Pyramex",
            brandId: "pyramex",
            category: row[2],
            pricingRule: "COMMERCIAL",
            mapCompliant: true,
        };
        item.hay = `${item.sku} ${item.brand} ${item.name} ${item.categoryLabel} ${item.series} ${item.group}`.toLowerCase();
        return item;
    });
}

function normalizeVoltec(payload) {
    shopState.voltecFeaturedSkus = payload.featuredSkus || [];
    if (payload.copperNotice) shopState.voltecCopperNotice = payload.copperNotice;
    return (payload.items || []).map((row) => {
        const item = {
            sku: row[0],
            name: row[1],
            categoryLabel: row[2],
            group: row[2],
            series: row[3],
            packaging: "",
            unit: row[4] || "each",
            price: Number(row[5]),
            image: row[6] ? `${payload.imagePrefix || ""}${row[6]}` : "",
            brand: "Voltec",
            brandId: "voltec",
            category: row[2],
            pricingRule: "COMMERCIAL",
            mapCompliant: true,
        };
        item.hay = `${item.sku} ${item.brand} ${item.name} ${item.categoryLabel} ${item.series} ${item.group}`.toLowerCase();
        return item;
    });
}

function normalizePricedBrand(payload, brand, brandId, featuredKey) {
    if (featuredKey) shopState[featuredKey] = payload.featuredSkus || [];
    const pricingRule = payload.pricingRule === "MAP_EXACT_MSRP" ? "MAP_EXACT_MSRP" : "COMMERCIAL";
    return (payload.items || []).map((row) => {
        const item = {
            sku: row[0],
            name: row[1],
            categoryLabel: row[2],
            group: row[2],
            packaging: "",
            unit: row[3] || "each",
            price: Number(row[4]),
            image: row[5] ? `${payload.imagePrefix || ""}${row[5]}` : "",
            brand,
            brandId,
            category: row[2],
            pricingRule,
            mapCompliant: true,
            availability: payload.availability?.[row[0]] || "",
        };
        item.hay = `${item.sku} ${item.brand} ${item.name} ${item.categoryLabel} ${item.group}`.toLowerCase();
        return item;
    });
}

function normalizeTekton(payload) {
    const prefix = payload.imagePrefix || shopState.imagePrefix;
    shopState.imagePrefix = prefix;
    shopState.featuredSkus = payload.featuredSkus || [];
    return (payload.items || []).map((row) => {
        const item = {
            sku: row[0],
            name: row[1],
            categoryLabel: row[2],
            group: row[3],
            packaging: row[4],
            price: Number(row[5]),
            image: row[6] ? `${prefix}${row[6]}` : "",
            brand: "Tekton",
            brandId: "tekton",
            category: row[3],
            unit: "each",
            pricingRule: "MAP_EXACT_MSRP",
            mapCompliant: true,
        };
        item.hay = `${item.sku} ${item.brand} ${item.name} ${item.categoryLabel} ${item.group} ${item.packaging}`.toLowerCase();
        return item;
    });
}

function readQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const brand = resolveBrand(params.get("brand") || "");
    shopState.brandId = brand?.id || "";
    shopState.brand = brand?.name || "";
    shopState.hub = params.get("hub") || params.get("group") || "";
    shopState.group = "";
    shopState.series = params.get("series") || "";
    shopState.query = params.get("q") || "";
    shopState.browseAll = Boolean(shopState.brand || shopState.hub || shopState.query || params.get("all"));
    const search = document.getElementById("shop-search");
    if (search && shopState.query && !shopState.brandId) search.value = shopState.query;
}

function setQuery(value) {
    shopState.query = String(value || "").trim();
    shopState.visible = PAGE_SIZE;
    if (shopState.query && shopState.brandId && !shopState.hub) {
        // Brand search leaves the hub tiles and shows matching products.
    }
    syncUrl();
    renderCatalog();
}

async function bootShop() {
    const grid = document.getElementById("sku-grid");
    updateCartChrome();
    const fab = document.getElementById("cart-fab");
    const cartSection = document.getElementById("cart");
    if (fab) fab.addEventListener("click", () => cartSection?.scrollIntoView({ behavior: "smooth" }));
    if (fab && cartSection && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            const cartVisible = entries.some((entry) => entry.isIntersecting);
            fab.classList.toggle("cart-in-view", cartVisible);
            updateCartChrome();
        }, { threshold: 0.15 });
        observer.observe(cartSection);
    }

    document.body.addEventListener("click", (event) => {
        const addBtn = event.target.closest("[data-add-sku]");
        if (addBtn) {
            const item = shopState.bySku.get(addBtn.dataset.addSku);
            const qtyInput = document.querySelector(`[data-add-qty="${CSS.escape(addBtn.dataset.addSku)}"]`);
            if (item) addToCart(item, qtyInput ? qtyInput.value : 1);
        }
        const removeBtn = event.target.closest("[data-remove-sku]");
        if (removeBtn) setQty(removeBtn.dataset.removeSku, 0);
        const quoteChip = event.target.closest("[data-quote-brand]");
        if (quoteChip) {
            const notes = document.getElementById("cart-notes");
            const type = document.getElementById("request-type");
            if (type) type.value = "quote";
            if (notes && !notes.value.includes(quoteChip.dataset.quoteBrand)) {
                notes.value = `${notes.value ? `${notes.value}\n` : ""}Please quote ${quoteChip.dataset.quoteBrand}.`;
            }
        }
        const hubTile = event.target.closest("[data-hub]");
        if (hubTile) {
            event.preventDefault();
            shopState.hub = hubTile.dataset.hub || "";
            shopState.query = "";
            shopState.series = "";
            shopState.visible = PAGE_SIZE;
            syncUrl();
            renderCatalog();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
        const seriesPill = event.target.closest("[data-series]");
        if (seriesPill) {
            shopState.series = seriesPill.dataset.series || "";
            shopState.visible = PAGE_SIZE;
            syncUrl();
            renderCatalog();
        }
        if (event.target.id === "results-back") {
            if (shopState.hub) {
                shopState.hub = "";
                shopState.series = "";
                shopState.query = "";
            } else if (shopState.brandId) {
                shopState.brandId = "";
                shopState.brand = "";
                shopState.query = "";
            } else {
                shopState.query = "";
            }
            shopState.visible = PAGE_SIZE;
            syncUrl();
            renderCatalog();
        }
        if (event.target.id === "load-more") {
            shopState.visible += PAGE_SIZE;
            renderCatalog();
        }
        const crumb = event.target.closest("#shop-breadcrumb a");
        if (crumb && crumb.getAttribute("href")?.startsWith("/shop.html")) {
            event.preventDefault();
            const url = new URL(crumb.href, window.location.origin);
            const brand = resolveBrand(url.searchParams.get("brand") || "");
            shopState.brandId = brand?.id || "";
            shopState.brand = brand?.name || "";
            shopState.hub = url.searchParams.get("hub") || "";
            shopState.query = url.searchParams.get("q") || "";
            shopState.series = url.searchParams.get("series") || "";
            shopState.visible = PAGE_SIZE;
            history.pushState({}, "", crumb.getAttribute("href"));
            renderCatalog();
        }
    });

    document.body.addEventListener("change", (event) => {
        const qty = event.target.closest("[data-qty-sku]");
        if (qty) setQty(qty.dataset.qtySku, qty.value);
    });

    const form = document.getElementById("cart-form");
    if (form) form.addEventListener("submit", submitCart);

    const bindSearch = (formId, inputId) => {
        const searchForm = document.getElementById(formId);
        const input = document.getElementById(inputId);
        if (searchForm) {
            searchForm.addEventListener("submit", (event) => {
                event.preventDefault();
                setQuery(input?.value || "");
            });
        }
        if (input) {
            input.addEventListener("input", (event) => {
                window.clearTimeout(shopState.searchTimer);
                shopState.searchTimer = window.setTimeout(() => setQuery(event.target.value), 180);
            });
        }
    };
    bindSearch("hero-search-form", "shop-search");
    bindSearch("hub-search-form", "hub-search");
    bindSearch("results-search-form", "results-search");

    window.addEventListener("popstate", () => {
        readQueryParams();
        shopState.visible = PAGE_SIZE;
        renderCatalog();
    });

    if (!grid) return;
    grid.innerHTML = `<p class="cart-empty">Loading priced catalog...</p>`;
    try {
        readQueryParams();
        const [catalogResponse, tektonResponse, pyramexResponse, voltecResponse, jackeryResponse, fastenmasterResponse, aerosmithResponse] = await Promise.all([
            fetch("/data/catalog-public.json"),
            fetch("/data/tekton-public.json"),
            fetch("/data/pyramex-public.json"),
            fetch("/data/voltec-public.json"),
            fetch("/data/jackery-public.json"),
            fetch("/data/fastenmaster-public.json"),
            fetch("/data/aerosmith-public.json"),
        ]);
        const catalog = await catalogResponse.json();
        const tekton = tektonResponse.ok ? await tektonResponse.json() : { items: [] };
        const pyramex = pyramexResponse.ok ? await pyramexResponse.json() : { items: [] };
        const voltec = voltecResponse.ok ? await voltecResponse.json() : { items: [] };
        const jackery = jackeryResponse.ok ? await jackeryResponse.json() : { items: [] };
        const fastenmaster = fastenmasterResponse.ok ? await fastenmasterResponse.json() : { items: [] };
        const aerosmith = aerosmithResponse.ok ? await aerosmithResponse.json() : { items: [] };
        if (catalog.notices?.voltecCopper) shopState.voltecCopperNotice = catalog.notices.voltecCopper;
        const items = [
            ...(catalog.items || []).map(normalizeVictory),
            ...normalizePyramex(pyramex),
            ...normalizeTekton(tekton),
            ...normalizeVoltec(voltec),
            ...normalizePricedBrand(jackery, "Jackery", "jackery", "jackeryFeaturedSkus"),
            ...normalizePricedBrand(fastenmaster, "FastenMaster", "fastenmaster", "fastenmasterFeaturedSkus"),
            ...normalizePricedBrand(aerosmith, "Aerosmith", "aerosmith", "aerosmithFeaturedSkus"),
        ];
        shopState.items = items;
        shopState.bySku = new Map(items.map((item) => [item.sku, item]));
        const savedCart = loadCart();
        let savedCartChanged = false;
        const nextCart = [];
        for (const line of savedCart) {
            const current = shopState.bySku.get(line.sku);
            if (current && isCallForAvailability(current)) {
                savedCartChanged = true;
                continue;
            }
            if (line.brand === "Pyramex" || line.brand === "Jackery") {
                if (current && current.brand === line.brand && Number.isFinite(current.price) && current.price > 0 && (line.price !== current.price || line.unit !== current.unit || line.pricingRule !== current.pricingRule)) {
                    line.price = current.price;
                    line.unit = current.unit;
                    line.pricingRule = current.pricingRule || line.pricingRule;
                    savedCartChanged = true;
                }
            }
            nextCart.push(line);
        }
        if (savedCartChanged) saveCart(nextCart);
        window.__ytCatalog = { ...catalog, items };
        const search = document.getElementById("shop-search");
        if (search) search.placeholder = `Search ${formatCount(items.length)} commercial SKUs by part number, brand, or product...`;
        renderQuoteBrands(catalog);
        renderCatalog();
    } catch (error) {
        grid.innerHTML = `<p class="cart-empty">The priced catalog could not load. Call or text (757) 940-5171 or request a quote.</p>`;
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", bootShop);
