const CART_KEY = "yorktownDeliveryCart";
const FORMSPREE = "https://formspree.io/f/xanlvyan";

const money = (value) => `$${Number(value).toFixed(2)}`;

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
            bronzePrice: Number(item.bronzePrice),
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
        if (totalEl) totalEl.textContent = "Bronze cart total: $0.00";
        return;
    }
    mount.innerHTML = cart.map((line) => `
        <div class="cart-line">
            <div>
                <strong>${escapeHtml(lineLabel(line))}</strong>
                <div class="sku-meta">${escapeHtml(line.brand)} · ${money(line.bronzePrice)} Bronze · ${escapeHtml(line.unit)}</div>
            </div>
            <input type="number" min="1" value="${Number(line.qty)}" data-qty-sku="${escapeHtml(line.sku)}" aria-label="Quantity for ${escapeHtml(line.sku)}">
            <div>${money(line.bronzePrice * line.qty)}</div>
            <button type="button" class="cart-remove" data-remove-sku="${escapeHtml(line.sku)}" aria-label="Remove ${escapeHtml(line.sku)}">Remove</button>
        </div>
    `).join("");
    if (totalEl) totalEl.textContent = `Bronze cart total: ${money(cartTotal(cart))}`;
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
    const hay = `${item.sku} ${item.brand} ${item.name} ${item.variant} ${item.category}`.toLowerCase();
    return query.toLowerCase().split(/\s+/).filter(Boolean).every((part) => hay.includes(part));
}

function renderCatalog(catalog) {
    const grid = document.getElementById("sku-grid");
    const empty = document.getElementById("sku-empty");
    if (!grid) return;
    const query = (document.getElementById("shop-search")?.value || "").trim();
    const brand = document.getElementById("shop-brand")?.value || "";
    const category = document.getElementById("shop-category")?.value || "";
    const items = (catalog.items || []).filter((item) => {
        if (item.bronzePrice == null) return false;
        if (brand && item.brand !== brand) return false;
        if (category && item.category !== category) return false;
        return matchesQuery(item, query);
    });
    if (!items.length) {
        grid.innerHTML = "";
        if (empty) empty.hidden = false;
        return;
    }
    if (empty) empty.hidden = true;
    grid.innerHTML = items.map((item) => `
        <article class="sku-card">
            <img src="${escapeHtml(item.image || "/img/opt/yorktown.webp")}" alt="${escapeHtml(item.name)}" loading="lazy">
            <div class="sku-card-body">
                <h3>${escapeHtml(item.name)}</h3>
                <div class="sku-meta">${escapeHtml(item.brand)} · ${escapeHtml(item.variant || "")}</div>
                <div class="sku-meta">SKU ${escapeHtml(item.sku)}</div>
                <div class="sku-price">${money(item.bronzePrice)} <small>Bronze commercial price per ${escapeHtml(item.unit || "each")}</small></div>
                <div class="sku-actions">
                    <input type="number" min="1" value="1" data-add-qty="${escapeHtml(item.sku)}" aria-label="Quantity for ${escapeHtml(item.sku)}">
                    <button type="button" class="add-cart-btn" data-add-sku="${escapeHtml(item.sku)}">Add to cart</button>
                </div>
            </div>
        </article>
    `).join("");
}

function fillFilters(catalog) {
    const brandSelect = document.getElementById("shop-brand");
    const categorySelect = document.getElementById("shop-category");
    const brands = [...new Set((catalog.items || []).map((item) => item.brand).filter(Boolean))].sort();
    const categories = [...new Set((catalog.items || []).map((item) => item.category).filter(Boolean))].sort();
    if (brandSelect) {
        brandSelect.innerHTML = `<option value="">All priced brands</option>` + brands.map((brand) => `<option value="${escapeHtml(brand)}">${escapeHtml(brand)}</option>`).join("");
    }
    if (categorySelect) {
        categorySelect.innerHTML = `<option value="">All categories</option>` + categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");
    }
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
    const lines = cart.map((line) => `${line.qty} x ${lineLabel(line)} at ${money(line.bronzePrice)} Bronze`).join("\n");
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
        cart.length ? `Bronze cart total: ${money(cartTotal(cart))}` : "",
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
        if (addBtn && window.__ytCatalog) {
            const item = window.__ytCatalog.items.find((row) => row.sku === addBtn.dataset.addSku);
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
    });

    document.body.addEventListener("change", (event) => {
        const qty = event.target.closest("[data-qty-sku]");
        if (qty) setQty(qty.dataset.qtySku, qty.value);
    });

    const form = document.getElementById("cart-form");
    if (form) form.addEventListener("submit", submitCart);

    if (!grid) return;
    try {
        const response = await fetch("/data/catalog-public.json");
        const catalog = await response.json();
        window.__ytCatalog = catalog;
        fillFilters(catalog);
        renderQuoteBrands(catalog);
        renderCatalog(catalog);
        document.getElementById("shop-search")?.addEventListener("input", () => renderCatalog(catalog));
        ["shop-brand", "shop-category"].forEach((id) => {
            document.getElementById(id)?.addEventListener("change", () => renderCatalog(catalog));
        });
        const banner = document.getElementById("delivery-banner");
        if (banner && catalog.notices?.localDelivery) banner.textContent = catalog.notices.localDelivery;
    } catch (error) {
        grid.innerHTML = `<p class="cart-empty">The priced catalog could not load. Call or text (757) 940-5171 or request a quote.</p>`;
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", bootShop);
