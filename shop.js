const CART_KEY = "yorktownDeliveryCart";
const FORMSPREE = "https://formspree.io/f/xanlvyan";
const PAGE_SIZE = 36;

const money = (value) => `$${Number(value).toFixed(2)}`;

const shopState = {
    items: [],
    bySku: new Map(),
    filtered: [],
    visible: PAGE_SIZE,
    query: "",
    brand: "",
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

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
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
    return item.pricingRule === "MAP_EXACT_MSRP" ? "MSRP" : "Bronze";
}

function addToCart(item, qty = 1) {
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
            bronzePrice: Number(item.bronzePrice),
            pricingRule: item.pricingRule || "BRONZE",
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
    return cart.reduce((sum, line) => sum + Number(line.bronzePrice) * Number(line.qty), 0);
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
    if (fab) fab.classList.toggle("visible", count > 0 && !fab.classList.contains("cart-in-view"));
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
                <div class="sku-meta">${escapeHtml(line.brand)} · ${money(line.bronzePrice)} ${escapeHtml(priceLabel(line))}${line.packaging ? ` · ${escapeHtml(line.packaging)}` : ""} · ${escapeHtml(line.unit)}</div>
            </div>
            <input type="number" min="1" value="${Number(line.qty)}" data-qty-sku="${escapeHtml(line.sku)}" aria-label="Quantity for ${escapeHtml(line.sku)}">
            <div>${money(line.bronzePrice * line.qty)}</div>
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

function applyFilters() {
    shopState.filtered = shopState.items.filter((item) => {
        if (item.bronzePrice == null) return false;
        if (shopState.brand && item.brand !== shopState.brand) return false;
        if (shopState.group && item.group !== shopState.group) return false;
        return matchesQuery(item, shopState.query);
    });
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
                <div class="sku-price">${money(item.bronzePrice)} <small>${item.pricingRule === "MAP_EXACT_MSRP" ? "Exact MSRP" : "Bronze commercial price"} per ${escapeHtml(item.unit || "each")}</small></div>
                <div class="sku-actions">
                    <input type="number" min="1" value="1" data-add-qty="${escapeHtml(item.sku)}" aria-label="Quantity for ${escapeHtml(item.sku)}">
                    <button type="button" class="add-cart-btn" data-add-sku="${escapeHtml(item.sku)}">Add to Local Delivery Order</button>
                </div>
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

function isFeaturedView() {
    return !shopState.query && !shopState.brand && !shopState.group && !shopState.browseAll;
}

function renderFeaturedHome() {
    const home = document.getElementById("featured-home");
    const results = document.getElementById("results-panel");
    const victoryGrid = document.getElementById("victory-grid");
    const featuredGrid = document.getElementById("featured-grid");
    const pyramexGrid = document.getElementById("pyramex-featured-grid");
    const voltecGrid = document.getElementById("voltec-featured-grid");
    const jackeryGrid = document.getElementById("jackery-featured-grid");
    const fastenmasterGrid = document.getElementById("fastenmaster-featured-grid");
    const aerosmithGrid = document.getElementById("aerosmith-featured-grid");
    const categoryCards = document.getElementById("category-cards");
    if (!home || !results) return;
    home.hidden = false;
    results.hidden = true;
    const victory = shopState.items.filter((item) => item.brand === "Victory Series");
    const featured = shopState.featuredSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    const pyramexFeatured = shopState.pyramexFeaturedSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    const voltecFeatured = shopState.voltecFeaturedSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    const jackeryFeatured = shopState.jackeryFeaturedSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    const fastenmasterFeatured = shopState.fastenmasterFeaturedSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    const aerosmithFeatured = shopState.aerosmithFeaturedSkus.map((sku) => shopState.bySku.get(sku)).filter(Boolean);
    if (victoryGrid) victoryGrid.innerHTML = victory.map(cardHtml).join("");
    if (pyramexGrid) pyramexGrid.innerHTML = pyramexFeatured.map(cardHtml).join("");
    if (featuredGrid) featuredGrid.innerHTML = featured.map(cardHtml).join("");
    if (voltecGrid) voltecGrid.innerHTML = voltecFeatured.map(cardHtml).join("");
    if (jackeryGrid) jackeryGrid.innerHTML = jackeryFeatured.map(cardHtml).join("");
    if (fastenmasterGrid) fastenmasterGrid.innerHTML = fastenmasterFeatured.map(cardHtml).join("");
    if (aerosmithGrid) aerosmithGrid.innerHTML = aerosmithFeatured.map(cardHtml).join("");
    if (categoryCards) {
        const groups = [...new Set(shopState.items.map((item) => item.group).filter(Boolean))];
        categoryCards.innerHTML = groups.map((group) => `<button type="button" class="category-card" data-group="${escapeHtml(group)}">${escapeHtml(group)}</button>`).join("");
    }
    bindImageFallbacks(home);
}

function renderCatalog() {
    const home = document.getElementById("featured-home");
    const results = document.getElementById("results-panel");
    const grid = document.getElementById("sku-grid");
    const empty = document.getElementById("sku-empty");
    const countEl = document.getElementById("sku-count");
    const moreBtn = document.getElementById("load-more");
    if (!grid) return;
    if (isFeaturedView()) {
        renderFeaturedHome();
        return;
    }
    if (home) home.hidden = true;
    if (results) results.hidden = false;
    applyFilters();
    const items = shopState.filtered;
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
        return;
    }
    if (empty) empty.hidden = true;
    grid.innerHTML = items.slice(0, shopState.visible).map(cardHtml).join("");
    bindImageFallbacks(grid);
    if (moreBtn) moreBtn.hidden = shopState.visible >= items.length;
}

function fillFilters() {
    const brandSelect = document.getElementById("shop-brand");
    const brands = [...new Set(shopState.items.map((item) => item.brand).filter(Boolean))].sort();
    if (brandSelect) {
        brandSelect.innerHTML = `<option value="">All Brands</option>` + brands.map((brand) => `<option value="${escapeHtml(brand)}">${escapeHtml(brand)}</option>`).join("");
        if (shopState.brand) brandSelect.value = shopState.brand;
    }
    const pills = document.getElementById("brand-pills");
    if (pills) {
        const order = ["Victory Series", "Tekton", "Pyramex", "Voltec", "Jackery", "FastenMaster", "Aerosmith"];
        pills.innerHTML = [`<button type="button" class="brand-pill${shopState.brand ? "" : " active"}" data-brand="">All Brands</button>`]
            .concat(order.filter((brand) => brands.includes(brand)).map((brand) => `<button type="button" class="brand-pill${shopState.brand === brand ? " active" : ""}" data-brand="${escapeHtml(brand)}">${escapeHtml(brand)}</button>`))
            .join("");
    }
    const tabs = document.getElementById("category-tabs");
    if (!tabs) return;
    const groupSource = shopState.brand ? shopState.items.filter((item) => item.brand === shopState.brand) : shopState.items;
    const groups = [...new Set(groupSource.map((item) => item.group).filter(Boolean))];
    const preferred = ["Safety & PPE", "Eyewear", "Gloves", "Head Protection", "Workwear", "Hearing Protection", "Rainwear", "Welding Protection", "Outdoor 300V Extension Cords", "Outdoor 600V Extension Cords", "Temporary Power", "Lighting", "Hand Drive Sockets", "Impact Sockets", "Wrenches", "Ratchets and Breaker Bars", "Screwdrivers", "Pliers", "Hex Keys", "Organization"];
    groups.sort((a, b) => {
        const ai = preferred.indexOf(a);
        const bi = preferred.indexOf(b);
        if (ai === -1 && bi === -1) return a.localeCompare(b);
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
    });
    tabs.innerHTML = [`<button type="button" class="category-tab${shopState.group ? "" : " active"}" data-group="">All categories</button>`]
        .concat(groups.map((group) => `<button type="button" class="category-tab${shopState.group === group ? " active" : ""}" data-group="${escapeHtml(group)}">${escapeHtml(group)}</button>`))
        .join("");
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
    const lines = cart.map((line) => `${line.qty} x ${lineLabel(line)} at ${money(line.bronzePrice)} ${priceLabel(line)}`).join("\n");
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
        pricingRule: "BRONZE",
        unit: item.unit || "pair",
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
            bronzePrice: Number(row[5]),
            image: row[6] ? `${payload.imagePrefix || ""}${row[6]}` : "",
            brand: "Pyramex",
            brandId: "pyramex",
            category: row[2],
            pricingRule: "BRONZE",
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
            bronzePrice: Number(row[5]),
            image: row[6] ? `${payload.imagePrefix || ""}${row[6]}` : "",
            brand: "Voltec",
            brandId: "voltec",
            category: row[2],
            pricingRule: "BRONZE",
            mapCompliant: true,
        };
        item.hay = `${item.sku} ${item.brand} ${item.name} ${item.categoryLabel} ${item.series} ${item.group}`.toLowerCase();
        return item;
    });
}

function normalizePricedBrand(payload, brand, brandId, featuredKey) {
    if (featuredKey) shopState[featuredKey] = payload.featuredSkus || [];
    const pricingRule = payload.pricingRule === "MAP_EXACT_MSRP" ? "MAP_EXACT_MSRP" : "BRONZE";
    return (payload.items || []).map((row) => {
        const item = {
            sku: row[0],
            name: row[1],
            categoryLabel: row[2],
            group: row[2],
            packaging: "",
            unit: row[3] || "each",
            bronzePrice: Number(row[4]),
            image: row[5] ? `${payload.imagePrefix || ""}${row[5]}` : "",
            brand,
            brandId,
            category: row[2],
            pricingRule,
            mapCompliant: true,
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
            bronzePrice: Number(row[5]),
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
    shopState.brand = params.get("brand") || "";
    shopState.group = params.get("group") || "";
    shopState.query = params.get("q") || "";
    shopState.browseAll = Boolean(shopState.brand || shopState.group || shopState.query || params.get("all"));
    const search = document.getElementById("shop-search");
    if (search && shopState.query) search.value = shopState.query;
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
        const brandPill = event.target.closest("[data-brand]");
        if (brandPill && brandPill.classList.contains("brand-pill")) {
            shopState.brand = brandPill.dataset.brand || "";
            shopState.group = "";
            shopState.browseAll = Boolean(shopState.brand);
            shopState.visible = PAGE_SIZE;
            fillFilters();
            renderCatalog();
        }
        const tab = event.target.closest("[data-group]");
        if (tab && (tab.classList.contains("category-tab") || tab.classList.contains("category-card"))) {
            shopState.group = tab.dataset.group || "";
            shopState.browseAll = !shopState.group;
            shopState.visible = PAGE_SIZE;
            fillFilters();
            renderCatalog();
        }
        if (event.target.id === "browse-all") {
            shopState.browseAll = true;
            shopState.visible = PAGE_SIZE;
            renderCatalog();
        }
        if (event.target.id === "load-more") {
            shopState.visible += PAGE_SIZE;
            renderCatalog();
        }
    });

    document.body.addEventListener("change", (event) => {
        const qty = event.target.closest("[data-qty-sku]");
        if (qty) setQty(qty.dataset.qtySku, qty.value);
    });

    const form = document.getElementById("cart-form");
    if (form) form.addEventListener("submit", submitCart);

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
        window.__ytCatalog = { ...catalog, items };
        fillFilters();
        renderQuoteBrands(catalog);
        renderCatalog();
        document.getElementById("shop-search")?.addEventListener("input", (event) => {
            window.clearTimeout(shopState.searchTimer);
            shopState.searchTimer = window.setTimeout(() => {
                shopState.query = event.target.value.trim();
                shopState.browseAll = Boolean(shopState.query);
                shopState.visible = PAGE_SIZE;
                renderCatalog();
            }, 160);
        });
        document.getElementById("shop-brand")?.addEventListener("change", (event) => {
            shopState.brand = event.target.value;
            shopState.group = "";
            shopState.browseAll = Boolean(shopState.brand);
            shopState.visible = PAGE_SIZE;
            fillFilters();
            renderCatalog();
        });
        const banner = document.getElementById("delivery-banner");
        if (banner && catalog.notices?.localDelivery) banner.textContent = catalog.notices.localDelivery;
    } catch (error) {
        grid.innerHTML = `<p class="cart-empty">The priced catalog could not load. Call or text (757) 940-5171 or request a quote.</p>`;
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", bootShop);
