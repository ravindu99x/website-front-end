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

function renderDesignHero(s) {
  const section = el("section", { class: "design-hero", id: s.id || "" }, []);
  if (s.backgroundImage) section.style.setProperty("--hero-img", `url("${s.backgroundImage}")`);
  else section.style.setProperty("--hero-img", "none");

  const title = el("h1", { class: "design-title", text: s.title || "" });
  const lead = el("p", { class: "design-lead", text: s.lead || "" });
  const sub = el("p", { class: "design-sub", text: s.sub || "" });

  const sectionTitle = el("h2", { class: "design-section-title", text: s.sectionTitle || "" });

  const steps = el("ul", { class: "step-list" }, (s.steps || []).map((st, idx) =>
    el("li", { class: "step" }, [
      el("div", { class: "step-badge", text: String(idx + 1) }),
      el("div", { class: "step-text" }, [
        document.createTextNode(st.title || ""),
        st.note ? el("small", { text: st.note }) : null
      ])
    ])
  ));

  // CTA
  let cta = null;
  if (s.cta?.label) {
    if (s.cta.href) cta = el("a", { class: "cta-btn", href: s.cta.href, text: s.cta.label });
    else cta = el("button", { class: "cta-btn", type: "button", text: s.cta.label });
  }
  const note = s.cta?.note ? el("div", { class: "cta-note", text: s.cta.note }) : null;
  const ctaRow = el("div", { class: "cta-row" }, [cta, note].filter(Boolean));

  // Mini inquiry form (no backend; creates a mailto draft)
  const name = el("input", { class: "input", type: "text", placeholder: "Your name" });
  const email = el("input", { class: "input", type: "email", placeholder: "Email address" });
  const phone = el("input", { class: "input", type: "tel", placeholder: "Phone (optional)" });
  const budget = el("input", { class: "input", type: "text", placeholder: "Budget (optional)" });
  const details = el("textarea", { class: "textarea", placeholder: "Describe your idea (what it is, size, use-case, references)..." });

  const buildMailto = () => {
    const to = s.form?.toEmail || "info@spoolbear.com";
    const subject = encodeURIComponent(s.form?.subject || "Design request");
    const bodyLines = [
      `Name: ${name.value || ""}`,
      `Email: ${email.value || ""}`,
      `Phone: ${phone.value || ""}`,
      `Budget: ${budget.value || ""}`,
      "",
      "Idea details:",
      details.value || ""
    ];
    const body = encodeURIComponent(bodyLines.join("\n"));
    return `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const sendBtn = el("a", { class: "cta-btn", href: "#", text: s.form?.submitLabel || "Request a design" });

const clearBtn = el("button", { class: "secondary-btn", type: "button", text: "Clear" });
clearBtn.addEventListener("click", () => {
  name.value = "";
  email.value = "";
  phone.value = "";
  budget.value = "";
  details.value = "";
});

sendBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  try {
    const res = await fetch("http://localhost:3000/api/design-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        phone: phone.value,
        budget: budget.value,
        idea: details.value
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Submit failed");
      return;
    }

    alert("Design request submitted ✅");

    // clear after submit
    clearBtn.click();
  } catch (err) {
    console.error(err);
    alert("Network error (is backend running?)");
  }
});

const formCard = el("div", { class: "form-card" }, [
  el("div", { class: "form-grid" }, [
    el("div", { class: "field" }, [el("div", { class: "label", text: "NAME" }), name]),
    el("div", { class: "field" }, [el("div", { class: "label", text: "EMAIL" }), email]),
    el("div", { class: "field" }, [el("div", { class: "label", text: "PHONE" }), phone]),
    el("div", { class: "field" }, [el("div", { class: "label", text: "BUDGET" }), budget]),
    el("div", { class: "field field--full" }, [el("div", { class: "label", text: "IDEA" }), details]),
  ]),
  el("div", { class: "form-actions" }, [sendBtn, clearBtn]),
]);

if (cta && !s.cta.href) {
  cta.addEventListener("click", () => formCard.scrollIntoView({ behavior: "smooth", block: "start" }));
}

const inner = el("div", { class: "container design-hero-inner" }, [
  title,
  lead,
  sub,
  sectionTitle,
  steps,
  ctaRow,
  formCard
].filter(Boolean));

section.append(inner);
return section;
}

function renderFooter(s) {
  const footer = el("footer", { class: "site-footer", id: s.id || "" }, []);
  if (s.backgroundImage) footer.style.backgroundImage = `url("${s.backgroundImage}")`;

  const footerGrid = el("div", { class: "footer-grid" }, []);
  (s.columns || []).forEach((col) => {
    const title = el("h4", { class: "footer-title", text: col.title || "" });
    const links = (col.links || []).map((l) =>
      el("a", { class: "footer-link", href: l.href || "#", text: l.label || "" })
    );
    footerGrid.append(el("div", { class: `footer-col ${col.class || ""}`.trim() }, [title, ...links]));
  });

  const bottom = el("div", { class: "footer-bottom" }, [
    el("span", { class: "footer-line", ariaHidden: true }),
    el("div", { class: "footer-brand", text: s.bottom?.brand || "" })
  ]);

  footer.append(el("div", { class: "footer-inner container" }, [footerGrid, bottom]));
  return footer;
}

const renderers = { designHero: renderDesignHero, footer: renderFooter };

async function main() {
  const res = await fetch("./design.json", { cache: "no-store" });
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
  app.innerHTML = `<pre style="white-space:pre-wrap;padding:16px;">Failed to load design.json:\n${String(err)}</pre>`;
});
