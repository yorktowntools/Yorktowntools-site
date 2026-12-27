(function () {
    const FEATURED = [
        { sku: "S2510ST", title: "Ztek Clear Anti-Fog Safety Glasses", price: 27.81, regularPrice: 29.64, unit: "Dozen (12)" },
        { sku: "S4110STM", title: "Intruder Clear H2MAX Anti-Fog Glasses", price: 29.08, regularPrice: 30.96, unit: "Dozen (12)" },
        { sku: "GL601L", title: "Micro-Foam Nitrile 15G Work Glove", price: 39.53, regularPrice: 42.00, unit: "Dozen (12 pairs)" },
        { sku: "GL507CL", title: "Insulated Cold-Weather Cut A4 Latex Glove", price: 106.02, regularPrice: 112.68, unit: "Dozen (12 pairs)" },
        { sku: "GL3006CKFL", title: "Fleece-Lined Goatskin Driver, Cut A5", price: 10.54, regularPrice: 11.20, unit: "Pair" },
        { sku: "HP44110", title: "Ridgeline Cap-Style Hard Hat", price: 166.78, regularPrice: 177.28, unit: "Case of 16" },
        { sku: "HP54110", title: "Ridgeline Full-Brim Hard Hat", price: 312.00, unit: "Case of 12" },
        { sku: "RSZH3310L", title: "Class 3 Premium Hi-Vis Full-Zip Sweatshirt", price: 65.90, unit: "Each" },
    ];

    const money = (value) => `$${Number(value).toFixed(2)}`;

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function sellUnitLabel(unit) {
        const raw = String(unit || "Each").trim();
        if (/^each$/i.test(raw)) return "Each";
        if (/^pair$/i.test(raw)) return "Pair";
        return raw;
    }

    function rowMap(payload) {
        const map = new Map();
        for (const row of payload.items || []) {
            map.set(row[0], {
                sku: row[0],
                price: Number(row[5]),
                unit: row[4],
                image: row[6] ? `${payload.imagePrefix || ""}${row[6]}` : "",
            });
        }
        return map;
    }

    function render(payload) {
        const grid = document.getElementById("winter-flyer-grid");
        if (!grid) return;
        const items = rowMap(payload);
        grid.innerHTML = FEATURED.map((feature) => {
            const item = items.get(feature.sku) || {};
            const href = `/shop.html?brand=pyramex&q=${encodeURIComponent(feature.sku)}`;
            const photo = item.image
                ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(feature.title)}" decoding="async">`
                : `<div class="winter-flyer-photo-fallback">${escapeHtml(feature.sku)}</div>`;
            const price = feature.price;
            const unit = sellUnitLabel(feature.unit || item.unit);
            const was = feature.regularPrice
                ? `<span class="winter-flyer-was">${money(feature.regularPrice)}</span>`
                : "";
            return `
                <a class="winter-flyer-card" href="${href}">
                    <div class="winter-flyer-photo">${photo}</div>
                    <h3>${escapeHtml(feature.title)}</h3>
                    <p class="winter-flyer-sku">${escapeHtml(feature.sku)}</p>
                    <p class="winter-flyer-price">${money(price)}${was}</p>
                    <p class="winter-flyer-unit">${escapeHtml(unit)}</p>
                </a>
            `;
        }).join("");
    }

    async function loadCatalog() {
        const paths = ["/data/catalog/pyramex.json", "/data/pyramex-public.json"];
        for (const path of paths) {
            try {
                const response = await fetch(path);
                if (response.ok) return response.json();
            } catch (error) {
                continue;
            }
        }
        return null;
    }

    async function boot() {
        const payload = await loadCatalog();
        if (payload) render(payload);
        else render({ items: [] });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
