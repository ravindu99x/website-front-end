const app = document.getElementById("app");

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);

  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;

    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = String(v);
    else if (k === "text") node.textContent = String(v);
    else if (k === "ariaHidden") node.setAttribute("aria-hidden", "true");
    else node.setAttribute(k, String(v));
  }

  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }

  return node;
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

function renderFooter(s) {
  const footer = el("footer", { class: "site-footer", id: s.id || "" }, []);
  if (s.backgroundImage) footer.style.backgroundImage = `url("${s.backgroundImage}")`;

  const footerGrid = el("div", { class: "footer-grid" }, []);
  (s.columns || []).forEach((col) => {
    const title = el("h4", { class: "footer-title", text: col.title || "" });
    const links = (col.links || []).map((l) =>
      el("a", { class: "footer-link", href: l.href || "#", text: l.label || "" })
    );
    footerGrid.append(el("div", { class: "footer-col" }, [title, ...links]));
  });

  const bottom = el("div", { class: "footer-bottom" }, [
    el("span", { class: "footer-line", ariaHidden: true }),
    el("div", { class: "footer-brand", text: s.bottom?.brand || "" })
  ]);

  footer.append(el("div", { class: "footer-inner container" }, [footerGrid, bottom]));
  return footer;
}

function renderPrintHero(s) {
  const section = el("section", { class: "print-hero", id: s.id || "" });

  const left = el("div", { class: "print-copy" }, [
    el("h1", { class: "print-title", text: s.title || "" }),
    el("p", { class: "print-lead", text: s.lead || "" }),
    el("p", { class: "print-sub", text: s.sub || "" }),
    el("h2", { class: "print-section-title", text: s.sectionTitle || "" }),
    el("ul", { class: "print-steps" }, (s.steps || []).map((st) =>
      el("li", { class: "print-step" }, [
        el("span", { class: "arrow", text: "→" }),
        el("span", { class: "step-text", text: st.title || "" })
      ])
    ))
  ]);

  const ctaBtn = el("button", { class: "cta-btn big", type: "button", text: s.cta?.label || "Upload your design" });

  // upload form fields
  const name = el("input", { class: "input", type: "text", placeholder: "Your name *" });
  const email = el("input", { class: "input", type: "email", placeholder: "Email address *" });
  const phone = el("input", { class: "input", type: "tel", placeholder: "Phone (optional)" });
  const notes = el("textarea", { class: "textarea", placeholder: "Notes (material, color, quantity, size, deadline...)" });

  const file = el("input", {
    class: "file",
    type: "file",
    // accept anything; you can restrict later if you want
    accept: ""
  });

  const status = el("div", { class: "status", text: "" });

  const submit = el("button", { class: "cta-btn", type: "button", text: s.upload?.submitLabel || "Send files" });

  const formCard = el("div", { class: "upload-card" }, [
    el("div", { class: "upload-title", text: s.upload?.title || "Upload files" }),
    el("div", { class: "upload-hint", text: s.upload?.hint || "" }),
    el("div", { class: "form-grid" }, [
      el("div", { class: "field" }, [el("div", { class: "label", text: "NAME" }), name]),
      el("div", { class: "field" }, [el("div", { class: "label", text: "EMAIL" }), email]),
      el("div", { class: "field" }, [el("div", { class: "label", text: "PHONE" }), phone]),
      el("div", { class: "field field--full" }, [el("div", { class: "label", text: "NOTES" }), notes]),
      el("div", { class: "field field--full" }, [el("div", { class: "label", text: "FILE" }), file]),
    ]),
    el("div", { class: "form-actions" }, [submit]),
    status
  ]);

  ctaBtn.addEventListener("click", () => formCard.scrollIntoView({ behavior: "smooth", block: "start" }));

  submit.addEventListener("click", async () => {
    status.textContent = "";
    const apiUrl = s.upload?.apiUrl || "http://localhost:3000/api/print-uploads";

    if (!name.value.trim() || !email.value.trim()) {
      status.textContent = "Please enter name and email.";
      return;
    }
    if (!file.files || file.files.length === 0) {
      status.textContent = "Please choose a file to upload.";
      return;
    }

    submit.disabled = true;
    submit.textContent = "Uploading...";

    try {
      const fd = new FormData();
      fd.append("name", name.value);
      fd.append("email", email.value);
      fd.append("phone", phone.value);
      fd.append("notes", notes.value);
      fd.append("file", file.files[0]);

      const res = await fetch(apiUrl, { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) {
        status.textContent = data?.error || "Upload failed";
        return;
      }

      status.textContent = "Uploaded ✅ We’ll contact you soon.";

      // clear
      name.value = "";
      email.value = "";
      phone.value = "";
      notes.value = "";
      file.value = "";
    } catch (e) {
      console.error(e);
      status.textContent = "Network/server error. Is backend running?";
    } finally {
      submit.disabled = false;
      submit.textContent = s.upload?.submitLabel || "Send files";
    }
  });

  const wrap = el("div", { class: "container print-inner" }, [
    left,
    el("div", { class: "print-actions" }, [ctaBtn, formCard])
  ]);

  section.append(wrap);
  return section;
}

const renderers = {
  printHero: renderPrintHero,
  footer: renderFooter
};

async function main() {
  const res = await fetch("./print.json", { cache: "no-store" });
  const data = await res.json();

  setMeta(data.meta);

  app.innerHTML = "";
  if (data.nav) app.append(renderHeader(data.nav));

  const mainEl = el("main", {}, []);
  for (const section of data.sections || []) {
    const fn = renderers[section.type];
    if (!fn) continue;
    mainEl.append(fn(section));
  }

  if (data.footer) mainEl.append(renderers.footer(data.footer));

  app.append(mainEl);
}

main().catch((err) => {
  app.innerHTML = `<pre style="white-space:pre-wrap;padding:16px;">Failed to load print.json:\n${String(err)}</pre>`;
});
