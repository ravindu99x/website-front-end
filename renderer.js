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
    // Avoid duplicates if hot reloading etc.
    if (f?.href && document.querySelector(`link[href="${CSS.escape(f.href)}"]`)) continue;

    const link = el("link", {
      rel: f.rel || "stylesheet",
      href: f.href,
      crossorigin: f.crossorigin ? true : null
    });
    head.append(link);
  }
}

function setMeta(meta) {
  if (meta?.title) document.title = meta.title;
  if (meta?.language) document.documentElement.lang = meta.language;
}

function renderHeader(nav) {
  const brand = el("a", {
    class: "brand",
    href: nav.brand?.href || "#",
    "aria-label": nav.brand?.ariaLabel || "Home",
    text: nav.brand?.label || "Brand"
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

  // Mobile menu behavior (same logic as your script.js)
  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    toggleBtn.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.hidden = isOpen;
  });

  return el("header", { class: "site-header" }, [headerRow, mobileMenu]);
}

function renderHero(s) {
  const title = el("h1", { class: "hero-title" }, []);
  (s.titleParts || []).forEach((p) => {
    if (p.class) title.append(el("span", { class: p.class, text: p.text || "" }));
    else title.append(document.createTextNode(p.text || ""));
  });

  let cta = null;
if (s.cta?.label) {
  cta = el("a", {
    class: "cta-btn",
    href: s.cta.href || "#",
    text: s.cta.label
  });
}


  const copy = el("div", { class: "hero-copy" }, [title,cta]);

  const img1 = el("img", {
    class: "hero-image",
    src: s.media?.primary?.src || "",
    alt: s.media?.primary?.alt || ""
  });

  const img2 = el("img", {
    class: `hero-image ${s.media?.secondary?.class || ""}`.trim(),
    src: s.media?.secondary?.src || "",
    alt: s.media?.secondary?.alt || ""
  });


  // Keep your “double hero-media div” structure so CSS behaves exactly the same
  const innerMedia = el("div", { class: "hero-media" }, [img1, img2]);
  const media = el("div", { class: "hero-media" }, [innerMedia]);

  const grid = el("div", { class: "container hero-grid" }, [copy, media]);

  return el("section", { class: "hero", id: s.id || "" }, [grid]);
}



function renderDecision(s) {
  const title = el("h2", { class: "decision-title", html: s.titleHtml || "" });
  const sub = el("p", { class: "decision-sub", text: s.sub || "" });
  const q = el("p", { class: "decision-q", text: s.question || "" });

  const actions = el(
    "div",
    { class: "decision-actions" },
    (s.actions || []).map((a) => el("a", { class: "btn-outline", href: a.href || "#", text: a.label || "" }))
  );

  const copy = el("div", { class: "decision-copy" }, [title, sub, q, actions]);
  const grid = el("div", { class: "container decision-grid" }, [copy]);

  return el("section", { class: "decision", id: s.id || "" }, [grid]);
}

function renderHow(s) {
  const title = el("h2", { class: "how-title", text: s.title || "" });

  const row = el("div", { class: "how-row" }, []);

  (s.steps || []).forEach((step, idx) => {
    const icon = el("img", {
      src: step.icon?.src || "",
      alt: step.icon?.alt || "",
      ariaHidden: step.icon?.ariaHidden ? true : null
    });

    const iconWrap = el("div", { class: step.iconWrapClass || "how-icon" }, [icon]);
    const stepTitle = el("h3", { class: "how-step-title", text: step.title || "" });
    const stepText = el("p", { class: "how-step-text", html: step.textHtml || "" });

    const stepNode = el("div", { class: "how-step" }, [iconWrap, stepTitle, stepText]);
    row.append(stepNode);

    // add arrows between steps (like your HTML)
    if (idx < (s.steps || []).length - 1) {
      row.append(el("div", { class: "how-arrow", ariaHidden: true, text: "→" }));
    }
  });

  const container = el("div", { class: "container" }, [title, row]);
  return el("section", { class: "how", id: s.id || "" }, [container]);
}

function buildMarqueeRow(row) {
  const marqueeClass = row.direction === "right" ? "marquee marquee-right" : "marquee marquee-left";

  const track = el("div", { class: "marquee-track" }, []);

  // Set A
  (row.cards || []).forEach((c) => {
    track.append(
      el("div", { class: "print-card" }, [
        el("img", { src: c.src || "", alt: c.alt || "" })
      ])
    );
  });

  // Set B (duplicate for seamless loop)
  (row.cards || []).forEach((c) => {
    track.append(
      el("div", { class: "print-card" }, [
        el("img", { src: c.src || "", alt: "" })
      ])
    );
  });

  return el("div", { class: marqueeClass, "aria-label": row.ariaLabel || "" }, [track]);
}

function renderPrints(s) {
  const title = el("h2", { class: "prints-title", text: s.title || "" });
  const top = el("div", { class: "container" }, [title]);

  const section = el("section", { class: "prints", id: s.id || "" }, [top]);

  (s.rows || []).forEach((row) => {
    section.append(buildMarqueeRow(row));
  });

  return section;
}

function renderWhy(s) {
  const title = el("h2", { class: "why-title", text: s.title || "" });

  const grid = el("div", { class: "why-grid" }, []);

  (s.cards || []).forEach((card) => {
    const iconImg = el("img", {
      src: card.icon?.src || "",
      alt: card.icon?.alt || "",
      ariaHidden: card.icon?.ariaHidden ? true : null
    });

    const iconWrap = el("div", { class: card.iconWrapClass || "why-icon" }, [iconImg]);
    const heading = el("h3", { class: "why-heading", html: card.headingHtml || "" });
    const text = el("p", { class: "why-text", html: card.textHtml || "" });

    grid.append(el("div", { class: "why-card" }, [iconWrap, heading, text]));
  });

  const container = el("div", { class: "container" }, [title, grid]);
  return el("section", { class: "why", id: s.id || "" }, [container]);
}

function renderNoDesignSection(section) {
  const el = document.createElement("section");
  el.className = "no-design";
  el.id = section.id;

  // Build paragraphs (lets you bold specific lines via CSS classes)
  const p = section.paragraphs;

  el.innerHTML = `
    <div class="container">
      <h1 class="no-design-title">${section.title}</h1>
      <h2 class="no-design-subtitle"><em>${section.subtitle}</em></h2>

      <div class="no-design-body">
        <p>${p[0]}</p>
        <p>${p[1]}</p>

        <p class="spacer"></p>

        <p>${p[2]}</p>
        <p><strong>${p[3]}</strong></p>
        <p><strong>${p[4]}</strong></p>
      </div>

      <h3 class="no-design-closing">${section.closingLine}</h3>
    </div>
  `;

  return el;
}

function insertBeforeFooter(node) {
  const footer = document.querySelector("footer");
  if (footer) footer.parentNode.insertBefore(node, footer);
  else document.body.appendChild(node);
}

function renderNoDesign(section) {
  return el("section", { class: "no-design" }, [
    el("div", { class: "container" }, [
      el("h1", { class: "no-design-title" }, section.title),
      el("h2", { class: "no-design-subtitle" }, section.subtitle),

      ...section.paragraphs.map(p =>
        el("p", { class: "no-design-text" }, p)
      ),

      el("h3", { class: "no-design-closing" }, section.closingLine)
    ])
  ]);
}




function renderFooter(s) {
  // NOTE: Your CSS uses background-image in CSS (footer.png).
  // If you want to set it from JSON dynamically, we can do it here too.
  const footer = el("footer", { class: "site-footer", id: s.id || "" }, []);

  if (s.backgroundImage) {
    footer.style.backgroundImage = `url("${s.backgroundImage}")`;
  }

  const grid = el("div", { class: "footer-grid" }, []);

  (s.columns || []).forEach((col) => {
    const title = el("h4", { class: "footer-title", text: col.title || "" });

    const links = (col.links || []).map((l) =>
      el("a", { class: "footer-link", href: l.href || "#", text: l.label || "" })
    );

    grid.append(el("div", { class: `footer-col ${col.class || ""}`.trim() }, [title, ...links]));
  });

  const bottom = el("div", { class: "footer-bottom" }, [
    el("span", { class: "footer-line", ariaHidden: true }),
    el("div", { class: "footer-brand", text: s.bottom?.brand || "" })
  ]);

  const inner = el("div", { class: "footer-inner container" }, [
    el("div", { class: "footer-grid" }, grid.childNodes),
    bottom
  ]);

  // The above `grid.childNodes` approach can be finicky in some browsers.
  // Safer: rebuild footer-grid:
  const footerGrid = el("div", { class: "footer-grid" }, []);
  (s.columns || []).forEach((col) => {
    const title = el("h4", { class: "footer-title", text: col.title || "" });
    const links = (col.links || []).map((l) => el("a", { class: "footer-link", href: l.href || "#", text: l.label || "" }));
    footerGrid.append(el("div", { class: `footer-col ${col.class || ""}`.trim() }, [title, ...links]));
  });

  const finalInner = el("div", { class: "footer-inner container" }, [footerGrid, bottom]);
  footer.append(finalInner);

  return footer;
  
}


const renderers = {
  hero: renderHero,
  decision: renderDecision,
  how: renderHow,
  prints: renderPrints,
  why: renderWhy,
  noDesign: renderNoDesign,
  footer: renderFooter
};

async function main() {
  const res = await fetch("./site.json", { cache: "no-store" });
  const data = await res.json();

  setMeta(data.meta);
  loadFontLinks(data.assets?.fonts || []);

  app.innerHTML = "";

  // Header (nav) always first
  if (data.nav) app.append(renderHeader(data.nav));

  // Main wrapper like your HTML
  const main = el("main", {}, []);

  for (const section of data.sections || []) {
    const fn = renderers[section.type];
    if (!fn) continue;
    main.append(fn(section));
  }

  app.append(main);
}

main().catch((err) => {
  app.innerHTML = `<pre style="white-space:pre-wrap;padding:16px;">Failed to load site.json:\n${String(err)}</pre>`;
});
