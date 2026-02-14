const app = document.getElementById("app");

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);

  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;

    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = String(v);
    else if (k === "text") node.textContent = String(v);
    else if (k === "crossorigin") node.setAttribute("crossorigin", "");
    else if (k === "ariaHidden") node.setAttribute("aria-hidden", "true");
    else node.setAttribute(k, String(v));
  }

  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }

  return node;
}

function loadFontLinks(fonts = []) {
  const head = document.head;
  for (const f of fonts) {
    if (f?.href && document.querySelector(`link[href="${CSS.escape(f.href)}"]`)) continue;
    head.append(
      el("link", {
        rel: f.rel || "stylesheet",
        href: f.href,
        crossorigin: f.crossorigin ? true : null
      })
    );
  }
}

function setMeta(meta) {
  if (meta?.title) document.title = meta.title;
  if (meta?.language) document.documentElement.lang = meta.language;
}

function renderHeader(nav) {
  const brand = el("a", {
    class: "brand",
    href: nav.brand?.href || "index.html",
    "aria-label": nav.brand?.ariaLabel || "Home",
    text: nav.brand?.label || "SpoolBear"
  });

  const navLinks = el(
    "nav",
    { class: "nav-links", "aria-label": "Primary" },
    (nav.links || []).map((l) =>
      el("a", {
        class: `nav-link${l.active ? " is-active" : ""}`,
        href: l.href || "#",
        text: l.label || ""
      })
    )
  );

  const toggleBtn = el("button", {
    class: "nav-toggle",
    type: "button",
    "aria-label": "Open menu",
    "aria-expanded": "false",
    text: "☰"
  });

  const headerRow = el("div", { class: "container nav" }, [brand, navLinks, toggleBtn]);

  const mobileMenu = el(
    "div",
    { class: "mobile-menu", hidden: "" },
    (nav.links || []).map((l) =>
      el("a", {
        class: `mobile-link${l.active ? " is-active" : ""}`,
        href: l.href || "#",
        text: l.label || ""
      })
    )
  );

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    toggleBtn.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.hidden = isOpen;
  });

  return el("header", { class: "site-header" }, [headerRow, mobileMenu]);
}

function renderShopHero(s) {
  const h1 = el("h1", { class: "shop-hero-title" }, []);

  // titleParts: [{text, class}] like the home hero
  (s.titleParts || []).forEach((p) => {
    if (p.class) h1.append(el("span", { class: p.class, text: p.text || "" }));
    else h1.append(document.createTextNode(p.text || ""));
  });

  return el("section", { class: "shop-hero", id: s.id || "" }, [
    el("div", { class: "container" }, [h1])
  ]);
}

function renderProductGrid(s) {
  const grid = el("div", { class: "product-grid" }, []);

  (s.products || []).forEach((p) => {
    const img = p.image?.src
      ? el("img", { src: p.image.src, alt: p.image.alt || p.title || "" })
      : el("div", { class: "product-placeholder", ariaHidden: true });

    const media = el("div", { class: "product-media" }, [img]);

    const title = el("div", { class: "product-title", text: p.kicker || "" });
    const sub = el("p", { class: "product-sub", text: p.title || "" });

    const card = el("article", { class: "product-card" }, [media, title, sub]);

    // Optional link
    if (p.href) {
      const a = el("a", { href: p.href, class: "product-link", "aria-label": p.title || "Product" }, [card]);
      a.style.textDecoration = "none";
      a.style.color = "inherit";
      grid.append(a);
    } else {
      grid.append(card);
    }
  });

  return el("section", { class: "shop-grid-wrap", id: s.id || "" }, [
    el("div", { class: "container" }, [grid])
  ]);
}

function renderFooter(s) {
  const footer = el("footer", { class: "site-footer", id: s.id || "" }, []);

  if (s.backgroundImage) footer.style.backgroundImage = `url("${s.backgroundImage}")`;

  const footerGrid = el("div", { class: "footer-grid" }, []);
  (s.columns || []).forEach((col) => {
    const title = el("h4", { class: "footer-title", text: col.title || "" });
    const links = (col.links || []).map((l) => el("a", { class: "footer-link", href: l.href || "#", text: l.label || "" }));
    footerGrid.append(el("div", { class: `footer-col ${col.class || ""}`.trim() }, [title, ...links]));
  });

  const bottom = el("div", { class: "footer-bottom" }, [
    el("span", { class: "footer-line", ariaHidden: true }),
    el("div", { class: "footer-brand", text: s.bottom?.brand || "" })
  ]);

  footer.append(el("div", { class: "footer-inner container" }, [footerGrid, bottom]));
  return footer;
}

const renderers = {
  shopHero: renderShopHero,
  productGrid: renderProductGrid,
  footer: renderFooter
};

async function main() {
  const res = await fetch("./shop.json", { cache: "no-store" });
  const data = await res.json();

  setMeta(data.meta);
  loadFontLinks(data.assets?.fonts || []);

  app.innerHTML = "";

  if (data.nav) app.append(renderHeader(data.nav));

  const mainEl = el("main", {}, []);
  for (const section of data.sections || []) {
    const fn = renderers[section.type];
    if (!fn) continue;
    mainEl.append(fn(section));
  }
  app.append(mainEl);
}

main().catch((err) => {
  app.innerHTML = `<pre style="white-space:pre-wrap;padding:16px;">Failed to load shop.json:\n${String(err)}</pre>`;
});
