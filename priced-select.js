(function () {
    function closeAll(except) {
        document.querySelectorAll(".priced-select.open").forEach((wrap) => {
            if (wrap !== except) wrap.classList.remove("open");
        });
    }

    function optionLabel(option) {
        return (option.textContent || "").trim() || "Select an option";
    }

    function syncWrap(select) {
        const wrap = select.closest(".priced-select");
        if (!wrap) return;
        const button = wrap.querySelector(".priced-select-button");
        const list = wrap.querySelector(".priced-select-list");
        const selected = select.options[select.selectedIndex] || select.options[0];
        if (button) button.textContent = optionLabel(selected);
        if (!list) return;
        list.querySelectorAll("[data-value]").forEach((item) => {
            const active = item.getAttribute("data-value") === select.value;
            item.setAttribute("aria-selected", active ? "true" : "false");
            item.classList.toggle("is-selected", active);
        });
    }

    function choose(select, value) {
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        syncWrap(select);
        const wrap = select.closest(".priced-select");
        if (wrap) wrap.classList.remove("open");
    }

    function enhance(select) {
        if (select.dataset.pricedEnhanced === "1") return;
        select.dataset.pricedEnhanced = "1";

        const wrap = document.createElement("div");
        wrap.className = "priced-select";
        select.parentNode.insertBefore(wrap, select);
        wrap.appendChild(select);
        select.classList.add("priced-select-native");
        select.tabIndex = -1;
        select.setAttribute("aria-hidden", "true");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "priced-select-button tool-select";
        button.setAttribute("aria-haspopup", "listbox");
        button.setAttribute("aria-expanded", "false");
        wrap.appendChild(button);

        const list = document.createElement("ul");
        list.className = "priced-select-list";
        list.setAttribute("role", "listbox");
        wrap.appendChild(list);

        Array.from(select.options).forEach((option) => {
            const item = document.createElement("li");
            item.setAttribute("role", "option");
            item.setAttribute("data-value", option.value);
            item.textContent = optionLabel(option);
            if (option.classList.contains("priced-brand") || option.style.fontWeight === "700") {
                item.classList.add("priced-brand");
            }
            if (!option.value) item.classList.add("is-placeholder");
            item.addEventListener("click", () => choose(select, option.value));
            list.appendChild(item);
        });

        button.addEventListener("click", () => {
            const open = wrap.classList.toggle("open");
            button.setAttribute("aria-expanded", open ? "true" : "false");
            if (open) closeAll(wrap);
        });

        const descriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "selectedIndex");
        if (descriptor && descriptor.set) {
            Object.defineProperty(select, "selectedIndex", {
                configurable: true,
                get() {
                    return descriptor.get.call(this);
                },
                set(value) {
                    descriptor.set.call(this, value);
                    syncWrap(this);
                },
            });
        }

        select.addEventListener("change", () => syncWrap(select));
        syncWrap(select);
    }

    function boot() {
        document.querySelectorAll("select.tool-select").forEach(enhance);
        document.addEventListener("click", (event) => {
            if (!event.target.closest(".priced-select")) closeAll();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeAll();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
