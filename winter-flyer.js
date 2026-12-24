(function () {
    const FEATURED = [
        { sku: "S2510ST", title: "Ztek Clear Anti-Fog Safety Glasses" },
        { sku: "S4110STM", title: "Intruder Clear H2MAX Anti-Fog Glasses" },
        { sku: "GL601L", title: "Micro-Foam Nitrile 15G Work Glove" },
        { sku: "GL507CL", title: "Insulated Cold-Weather Cut A4 Latex Glove" },
        { sku: "GL3006CKFL", title: "Fleece-Lined Goatskin Driver, Cut A5" },
        { sku: "HP44110", title: "Ridgeline Cap-Style Hard Hat" },
        { sku: "HP54110", title: "Ridgeline Full-Brim Hard Hat" },
        { sku: "RSZH3310L", title: "Class 3 Premium Hi-Vis Full-Zip Sweatshirt" },
    ];

    const money = (value) => `$${Number(value).toFixed(2)}`;

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function rowMap(payload) {
        const map = new Map();
        for (const row of payload.items || []) {
            map.set(row[0], {
                sku: row[0],
                price: Number(row[5]),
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
            const item = items.get(feature.sku);
            if (!item) return "";
            const href = `/shop.html?brand=pyramex&q=${encodeURIComponent(feature.sku)}`;
            const photo = item.image
                ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(feature.title)}" decoding="async">`
                : `<div class="winter-flyer-photo-fallback">${escapeHtml(feature.sku)}</div>`;
            return `
                <a class="winter-flyer-card" href="${href}">
                    <div class="winter-flyer-photo">${photo}</div>
                    <h3>${escapeHtml(feature.title)}</h3>
                    <p class="winter-flyer-sku">${escapeHtml(feature.sku)}</p>
                    <p class="winter-flyer-price">${money(item.price)}</p>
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
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
