// 1. placement.mp4 loads and plays automatically on homepage.
// 2. Clicking #logo switches the background video to logo-click.mp4 (same container, keeps filling main).
const DEFAULT_BG_VIDEO = "assets/placement.mp4";
const LOGO_CLICK_BG_VIDEO = "assets/logo-click.mp4";
let onHeaderLogoClick = null;
const state = { currency: "CAD", rate: 0.75, cart: [] };
let cartPanelOpen = false;

if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// GSAP helpers: transform + opacity only, 0.3–0.6s for smooth performance.
function animateFadeInStagger(container, selector, opts = {}) {
  if (typeof gsap === "undefined" || !container) return;
  const els = container.querySelectorAll(selector || ".fade");
  const duration = opts.duration ?? 0.5;
  const stagger = opts.stagger ?? 0.1;
  const y = opts.y ?? 60;
  gsap.fromTo(els, { opacity: 0, y }, { opacity: 1, y: 0, duration, stagger, ease: "power2.out" });
}

function setupScrollStoryAnimations(container) {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || !container) return;
  const panels = container.querySelectorAll('[data-animate="story"]');
  panels.forEach((panel) => {
    const inner = panel.querySelector(".story-inner") || panel;
    gsap.fromTo(inner, { opacity: 0, y: 56 }, {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: "power2.out",
      scrollTrigger: { trigger: panel, start: "top 88%", toggleActions: "play none none none" }
    });
    const parallaxWrap = panel.querySelector(".story-img-wrap--parallax");
    if (parallaxWrap) {
      gsap.to(parallaxWrap, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: 0.8 }
      });
    }
  });
}

// Product data: hoodie + pants imagery per colourway. Base prices in CAD.
const PRODUCTS = {
  brown: { slug: "brown", name: "Vile Coeurs Hoodie", variant: "Brown", priceCad: 185, images: ["assets/sidebrown.jpg", "assets/sidebrown.jpg"], sizes: ["XS", "S", "M", "L", "XL"] },
  grey: { slug: "grey", name: "Vile Coeurs Hoodie", variant: "Grey", priceCad: 185, images: ["assets/dreadsfrontgrey.jpg", "assets/dreadsfrontgrey.jpg"], sizes: ["XS", "S", "M", "L", "XL"] },
  black: { slug: "black", name: "Vile Coeurs Hoodie", variant: "Black", priceCad: 185, images: ["assets/frontblack.jpg", "assets/frontblack.jpg"], sizes: ["XS", "S", "M", "L", "XL"] }
};
function getProductBySlug(slug) { return PRODUCTS[slug] || null; }

const routes = {
  "/": homeScreen,
  "/vile-coeurs": vileCoeursScreen,
  "/shop": () => view(`
    <div class="content fade">
      <h1 class="page-title">Shop Page</h1>
      <p class="page-subtitle">Product Grid Goes Here</p>
    </div>
  `),
  "/archive": () => view(placeholder("Archive Page")),
  "/support": () => view(placeholder("Support Page")),
  "/search": searchScreen,
  "/currency": () => view(placeholder("CA/S Page")),
  "/bag": bagScreen,
  "/checkout": checkoutScreen,
  "/shop/new-arrivals": newArrivalsScreen,
  "/shop/tees": () => view(placeholder("Shop — Tees")),
  "/shop/sweats": () => view(placeholder("Shop — Sweats")),
  "/shop/headwear": () => view(placeholder("Shop — Headwear")),
  "/shop/outerwear": () => view(placeholder("Shop — Outerwear")),
  "/shop/knits": () => view(placeholder("Shop — Knits")),
  "/shop/tops-shirts": () => view(placeholder("Shop — Tops & Shirts")),
  "/shop/shorts": () => view(placeholder("Shop — Shorts")),
  "/shop/pants": () => view(placeholder("Shop — Pants")),
  "/shop/denim": () => view(placeholder("Shop — Denim")),
  "/shop/accessories": () => view(placeholder("Shop — Accessories")),
  "/shop/sunglasses": () => view(placeholder("Shop — Sunglasses")),
};

function view(html, setup) {
  return { html, setup };
}

function homeScreen() {
  const html = `
    <div class="page-bg page-bg--hero" data-page-bg="home" aria-hidden="true">
      <div class="page-bg__video-wrap" id="homeVideoWrap">
        <video id="homeBgVideo" autoplay muted loop playsinline preload="auto">
          <source src="${DEFAULT_BG_VIDEO}" type="video/mp4" />
        </video>
      </div>
    </div>

    <div class="hero hero--cinematic" id="heroSection">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="hero-grain" aria-hidden="true"></div>
      <div class="hero-lockup" id="heroLockup">
        <h1 class="hero-brand">VILE COEURS</h1>
        <p class="hero-sublabel">NEW DROP</p>
        <a href="#/shop/new-arrivals" class="hero-cta">EXPLORE DROP</a>
      </div>
      <div class="hero-scroll-indicator" id="heroScrollIndicator" aria-hidden="true">
        <span class="hero-scroll-arrow">↓</span>
      </div>
    </div>

    <section class="story-section editorial-section" data-animate="story">
      <div class="story-inner story-inner--full">
        <div class="editorial-img-wrap story-img-wrap--parallax">
          <img src="assets/frontblack.jpg" alt="" class="editorial-img img-load" loading="lazy" decoding="async" />
        </div>
        <p class="editorial-caption">Intentional design</p>
      </div>
    </section>
    <section class="story-section editorial-section" data-animate="story">
      <div class="story-inner story-inner--full">
        <div class="editorial-img-wrap story-img-wrap--parallax">
          <img src="assets/dreadsfrontgrey.jpg" alt="" class="editorial-img img-load" loading="lazy" decoding="async" />
        </div>
        <p class="editorial-caption">Limited runs</p>
      </div>
    </section>
    <section class="story-section editorial-section" data-animate="story">
      <div class="story-inner story-inner--full">
        <div class="editorial-img-wrap story-img-wrap--parallax">
          <img src="assets/sidebrown.jpg" alt="" class="editorial-img img-load" loading="lazy" decoding="async" />
        </div>
        <p class="editorial-caption">The drop</p>
      </div>
    </section>

    <section class="hype-block" id="hypeBlock">
      <p class="hype-label">DROP 001</p>
      <h2 class="hype-title">LIMITED RELEASE</h2>
      <div class="hype-countdown" id="hypeCountdown"></div>
      <p class="hype-stock">Only a few left</p>
      <a href="#/shop/new-arrivals" class="hype-cta">Shop the drop</a>
    </section>
  `;

  const setup = () => {
    const content = document.getElementById("appContent");
    const video = document.getElementById("homeBgVideo");
    const videoWrap = document.getElementById("homeVideoWrap");
    const heroLockup = document.getElementById("heroLockup");
    const heroScroll = document.getElementById("heroScrollIndicator");
    const hypeCountdown = document.getElementById("hypeCountdown");

    if (typeof gsap !== "undefined") {
      const brand = heroLockup?.querySelector(".hero-brand");
      const sublabel = heroLockup?.querySelector(".hero-sublabel");
      const cta = heroLockup?.querySelector(".hero-cta");
      gsap.set([brand, sublabel, cta], { opacity: 0, y: 24 });
      gsap.set(heroScroll, { opacity: 0 });
      if (videoWrap) gsap.set(videoWrap, { scale: 1 });
      gsap.to(brand, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.2 });
      gsap.to(sublabel, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.5 });
      gsap.to(cta, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", delay: 0.8 });
      gsap.to(heroScroll, { opacity: 1, duration: 0.6, ease: "power2.out", delay: 1.15 });
      if (videoWrap) gsap.to(videoWrap, { scale: 1.05, duration: 22, ease: "none" });
    }

    let countdownInterval;
    if (hypeCountdown) {
      const end = new Date();
      end.setDate(end.getDate() + 7);
      function tick() {
        const now = new Date();
        if (now >= end) { hypeCountdown.textContent = "Live now"; return; }
        const d = Math.floor((end - now) / 86400000);
        const h = Math.floor(((end - now) % 86400000) / 3600000);
        hypeCountdown.textContent = d + "d " + h + "h";
      }
      tick();
      countdownInterval = setInterval(tick, 60000);
    }

    if (video instanceof HTMLVideoElement) {
      let useClickVideo = false;
      const toggleVideo = () => {
        const source = video.querySelector("source");
        if (!(source instanceof HTMLSourceElement)) return;
        useClickVideo = !useClickVideo;
        source.src = useClickVideo ? LOGO_CLICK_BG_VIDEO : DEFAULT_BG_VIDEO;
        source.type = "video/mp4";
        video.load();
        void video.play().catch(() => {});
      };
      onHeaderLogoClick = toggleVideo;
    }

    setupScrollStoryAnimations(content);
    content.querySelectorAll(".img-load").forEach(el => { el.addEventListener("load", () => el.classList.add("loaded")); });

    return () => {
      onHeaderLogoClick = null;
      if (countdownInterval) clearInterval(countdownInterval);
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.getAll().forEach(t => t.kill());
    };
  };
  return view(html, setup);
}

function vileCoeursScreen() {
  const html = `
    <div class="page-bg" data-page-bg="vile-coeurs" aria-hidden="true">
      <video id="vileCourseBgVideo" autoplay muted loop playsinline preload="auto">
        <source src="${DEFAULT_BG_VIDEO}" type="video/mp4" />
      </video>
    </div>
  `;

  const setup = () => {
    const video = document.getElementById("vileCourseBgVideo");
    if (!(video instanceof HTMLVideoElement)) return () => {};
    let useClickVideo = false;
    const toggleVideo = () => {
      const source = video.querySelector("source");
      if (!(source instanceof HTMLSourceElement)) return;
      useClickVideo = !useClickVideo;
      source.src = useClickVideo ? LOGO_CLICK_BG_VIDEO : DEFAULT_BG_VIDEO;
      source.type = "video/mp4";
      video.load();
      void video.play().catch(() => {});
    };
    onHeaderLogoClick = toggleVideo;
    return () => { if (onHeaderLogoClick === toggleVideo) onHeaderLogoClick = null; };
  };
  return view(html, setup);
}

function formatPrice(priceCad) {
  if (typeof state !== "undefined" && state.currency === "USD" && state.rate) return "$" + Math.round(priceCad * state.rate);
  return "CA$" + priceCad;
}

function productScreen(slug) {
  const product = getProductBySlug(slug);
  if (!product) return view(placeholder("Product not found"));
  const imgPrimary = product.images[0] || "";
  const imgSecondary = product.images[1] || imgPrimary;
  const sizesOptions = product.sizes.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
  const html = `
    <div class="content content--product">
      <div class="product-layout">
        <div class="product-media">
          <div class="product-media__primary product-reveal">
            <button type="button" class="product-img-btn" aria-label="View fullscreen">
              <img class="product-img img-load" src="${escapeHtml(imgPrimary)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" />
            </button>
          </div>
          ${imgSecondary ? `<div class="product-media__secondary product-reveal">
            <img class="product-img product-img--secondary img-load" src="${escapeHtml(imgSecondary)}" alt="Alternate view" loading="lazy" decoding="async" />
          </div>` : ""}
        </div>
        <div class="product-details">
          <h1 class="product-name product-reveal">${escapeHtml(product.name)} — ${escapeHtml(product.variant)}</h1>
          <p class="product-price product-reveal" data-price-cad="${product.priceCad}">${formatPrice(product.priceCad)}</p>
          <div class="product-size product-reveal">
            <label for="product-size">Size</label>
            <select id="product-size" name="size">${sizesOptions}</select>
          </div>
          <button type="button" class="btn-add-to-bag product-reveal" data-slug="${escapeHtml(slug)}">Add to BAG</button>
          <p class="product-stock product-reveal">Only a few left</p>
        </div>
      </div>
    </div>
  `;
  const setup = () => {
    const content = document.getElementById("appContent");
    if (typeof gsap !== "undefined") {
      const els = content.querySelectorAll(".product-reveal");
      gsap.set(els, { opacity: 0, y: 20 });
      gsap.to(els, { opacity: 1, y: 0, duration: 0.65, stagger: 0.12, ease: "power2.out", delay: 0.08 });
    }
    const imgBtn = content.querySelector(".product-img-btn");
    if (imgBtn) imgBtn.addEventListener("click", () => openGallery(slug, product.images));
    const addBtn = content.querySelector(".btn-add-to-bag");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (typeof gsap !== "undefined") gsap.fromTo(addBtn, { scale: 1 }, { scale: 0.98, duration: 0.12, yoyo: true, repeat: 1 });
        addToCart(slug, content.querySelector("#product-size")?.value || "M");
      });
    }
    content.querySelectorAll(".img-load").forEach(el => { el.addEventListener("load", () => el.classList.add("loaded")); });
    return () => {};
  };
  return view(html, setup);
}

function openGallery(slug, images) {
  if (!images || !images.length) return;
  const overlay = document.createElement("div");
  overlay.className = "gallery-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-label", "Image gallery");
  let idx = 0;
  const img = document.createElement("img");
  img.className = "gallery-img";
  img.src = images[idx];
  img.alt = "Product view";
  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "gallery-nav gallery-prev";
  prev.setAttribute("aria-label", "Previous");
  prev.textContent = "‹";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "gallery-nav gallery-next";
  next.setAttribute("aria-label", "Next");
  next.textContent = "›";
  const close = document.createElement("button");
  close.type = "button";
  close.className = "gallery-close";
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";
  const updateImg = () => { img.src = images[idx]; };
  prev.addEventListener("click", () => { idx = (idx - 1 + images.length) % images.length; updateImg(); });
  next.addEventListener("click", () => { idx = (idx + 1) % images.length; updateImg(); });
  const remove = () => { overlay.remove(); document.body.style.overflow = ""; };
  close.addEventListener("click", remove);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) remove(); });
  document.addEventListener("keydown", function esc(e) {
    if (e.key === "Escape") { remove(); document.removeEventListener("keydown", esc); }
  });
  overlay.appendChild(img);
  overlay.appendChild(prev);
  overlay.appendChild(next);
  overlay.appendChild(close);
  document.body.style.overflow = "hidden";
  document.body.appendChild(overlay);
}
function addToCart(slug, size) {
  state.cart.push({ id: slug + "-" + size, slug, size, qty: 1 });
  const bagCountEl = document.getElementById("bagCount");
  if (bagCountEl) {
    bagCountEl.textContent = state.cart.length;
    if (typeof gsap !== "undefined") gsap.fromTo(bagCountEl.closest("a"), { scale: 1 }, { scale: 1.08, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" });
  }
  renderCartPanel();
  openCartPanel();
}

function checkoutScreen() {
  const items = state.cart;
  const rows = items.map((item) => {
    const p = getProductBySlug(item.slug);
    const title = p ? `${p.name} — ${p.variant}` : item.slug;
    const priceCad = p ? p.priceCad * item.qty : 0;
    return `<div class="checkout-summary-row">
      <span>${escapeHtml(title)} (${escapeHtml(item.size)} × ${item.qty})</span>
      <span data-price-cad="${priceCad}">${formatPrice(priceCad)}</span>
    </div>`;
  }).join("");
  const totalCad = items.reduce((sum, item) => {
    const p = getProductBySlug(item.slug);
    return sum + (p ? p.priceCad * item.qty : 0);
  }, 0);
  const html = `
    <div class="content content--checkout">
      <div class="checkout-layout">
        <section class="checkout-form-wrap">
          <h1 class="page-title">Checkout</h1>
          <form class="checkout-form" autocomplete="on">
            <label class="checkout-label">Email</label>
            <input class="checkout-input" type="email" placeholder="Email" required />
            <label class="checkout-label">Shipping</label>
            <input class="checkout-input" type="text" placeholder="Full name" required />
            <input class="checkout-input" type="text" placeholder="Address" required />
            <input class="checkout-input" type="text" placeholder="City" required />
            <input class="checkout-input" type="text" placeholder="Postal code" required />
            <button type="submit" class="btn-add-to-bag checkout-submit">PLACE ORDER</button>
          </form>
        </section>
        <aside class="checkout-summary">
          <h2 class="checkout-summary-title">Summary</h2>
          ${rows || '<p class="page-subtitle">Your bag is empty.</p>'}
          <div class="checkout-summary-total">
            <span>Total</span>
            <span data-price-cad="${totalCad}">${formatPrice(totalCad)}</span>
          </div>
        </aside>
      </div>
    </div>
  `;
  return view(html, () => {});
}

function renderCartPanel() {
  const panel = document.getElementById("cartPanel");
  const itemsEl = document.getElementById("cartPanelItems");
  const totalEl = document.getElementById("cartPanelTotal");
  if (!panel || !itemsEl || !totalEl) return;
  const rows = state.cart.map((item) => {
    const p = getProductBySlug(item.slug);
    if (!p) return "";
    const lineCad = p.priceCad * item.qty;
    return `<div class="cart-panel-item">
      <img class="cart-panel-item__img" src="${p.images[0]}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" />
      <div class="cart-panel-item__center">
        <p class="cart-panel-item__name">${escapeHtml(p.name)}</p>
        <p class="cart-panel-item__meta">${escapeHtml(p.variant)} · ${escapeHtml(item.size)} · ${item.qty}</p>
      </div>
      <p class="cart-panel-item__price" data-price-cad="${lineCad}">${formatPrice(lineCad)}</p>
    </div>`;
  }).join("");
  itemsEl.innerHTML = rows || '<p class="cart-panel-empty">Your bag is empty.</p>';
  const totalCad = state.cart.reduce((sum, item) => {
    const p = getProductBySlug(item.slug);
    return sum + (p ? p.priceCad * item.qty : 0);
  }, 0);
  totalEl.dataset.priceCad = String(totalCad);
  totalEl.textContent = formatPrice(totalCad);
}

function openCartPanel() {
  const panel = document.getElementById("cartPanel");
  const backdrop = document.getElementById("cartPanelBackdrop");
  if (!panel || !backdrop) return;
  cartPanelOpen = true;
  panel.classList.add("is-open");
  backdrop.classList.add("is-open");
  document.body.classList.add("cart-panel-open");
}

function closeCartPanel() {
  const panel = document.getElementById("cartPanel");
  const backdrop = document.getElementById("cartPanelBackdrop");
  if (!panel || !backdrop) return;
  cartPanelOpen = false;
  panel.classList.remove("is-open");
  backdrop.classList.remove("is-open");
  document.body.classList.remove("cart-panel-open");
}

function newArrivalsScreen() {
  const cards = [
    { slug: "brown", img: "assets/sidebrown.jpg", imgBack: "assets/sidebrown.jpg", label: "BROWN" },
    { slug: "grey", img: "assets/dreadsfrontgrey.jpg", imgBack: "assets/dreadsfrontgrey.jpg", label: "GREY" },
    { slug: "black", img: "assets/frontblack.jpg", imgBack: "assets/frontblack.jpg", label: "BLACK" }
  ];
  const cardsHtml = cards.map(c => `
    <a href="#/product/${c.slug}" class="drop-card" data-slug="${c.slug}">
      <div class="drop-card__img-wrap">
        <img class="drop-card__img img-load" src="${c.img}" alt="${escapeHtml(c.label)}" loading="lazy" decoding="async" />
        <img class="drop-card__img drop-card__img--back img-load" src="${c.imgBack}" alt="" loading="lazy" decoding="async" aria-hidden="true" />
        <div class="drop-card__overlay"></div>
        <span class="drop-card__label">${c.label}</span>
      </div>
    </a>
  `).join("");
  const html = `
    <div class="content content--drops">
      <h1 class="page-title fade">New Arrivals</h1>
      <p class="page-subtitle fade">DROP 001 — Limited release</p>
      <div class="drop-cards" id="dropCards">${cardsHtml}</div>
    </div>
  `;
  const setup = () => {
    const content = document.getElementById("appContent");
    const cardEls = content.querySelectorAll(".drop-card");
    if (typeof gsap !== "undefined") {
      gsap.set(cardEls, { opacity: 0, y: 40 });
      gsap.to(cardEls, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: "power2.out", delay: 0.15 });
    }
    content.querySelectorAll(".img-load").forEach(el => { el.addEventListener("load", () => el.classList.add("loaded")); });
    return () => {};
  };
  return view(html, setup);
}

function bagScreen() {
  const items = state.cart;
  if (!items.length) {
    return view(`
      <div class="content content--bag content--bag-empty">
        <h1 class="page-title">Your bag is empty</h1>
        <p class="page-subtitle">Explore the drop and add something you love.</p>
        <a href="#/shop/new-arrivals" class="btn-add-to-bag">View New Arrivals</a>
      </div>
    `, () => {});
  }
  const rows = items.map((item, i) => {
    const p = getProductBySlug(item.slug);
    const name = p ? p.name + " — " + p.variant : item.slug;
    const priceCad = p ? p.priceCad * item.qty : 0;
    return `<div class="bag-item">
      <span class="bag-item__name">${escapeHtml(name)}</span>
      <span class="bag-item__meta">${escapeHtml(item.size)} × ${item.qty}</span>
      <span class="bag-item__price" data-price-cad="${priceCad}">${formatPrice(priceCad)}</span>
    </div>`;
  }).join("");
  const totalCad = items.reduce((sum, item) => {
    const p = getProductBySlug(item.slug);
    return sum + (p ? p.priceCad * item.qty : 0);
  }, 0);
  const html = `
    <div class="content content--bag">
      <h1 class="page-title fade">BAG</h1>
      <div class="bag-list" id="bagList">${rows}</div>
      <div class="bag-total">
        <span>Total</span>
        <span class="bag-total__amount" data-price-cad="${totalCad}">${formatPrice(totalCad)}</span>
      </div>
      <button type="button" class="btn-add-to-bag btn-checkout">Checkout</button>
    </div>
  `;
  const setup = () => {
    const content = document.getElementById("appContent");
    if (typeof gsap !== "undefined") {
      const els = content.querySelectorAll(".bag-item");
      gsap.set(els, { opacity: 0, y: 20 });
      gsap.to(els, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out", delay: 0.1 });
    }
    content.querySelector(".btn-checkout")?.addEventListener("click", () => { /* placeholder */ });
    return () => {};
  };
  return view(html, setup);
}

function searchScreen() {
  const html = `
    <div class="content content--search">
      <div class="search-wrap">
        <input type="search" class="search-input" id="searchInput" placeholder="Search products..." autofocus aria-label="Search" />
        <div class="search-results" id="searchResults"></div>
      </div>
    </div>
  `;
  const setup = () => {
    const content = document.getElementById("appContent");
    const input = content.querySelector("#searchInput");
    const resultsEl = content.querySelector("#searchResults");
    if (!input || !resultsEl) return () => {};
    const products = Object.values(PRODUCTS);
    function renderResults(q) {
      const qq = (q || "").trim().toLowerCase();
      const list = qq ? products.filter(p => (p.name + " " + p.variant).toLowerCase().includes(qq)) : products;
      resultsEl.innerHTML = list.length
        ? list.map(p => `<a href="#/product/${p.slug}" class="search-result-card">
          <img class="search-result-card__img img-load" src="${p.images[0]}" alt="" loading="lazy" />
          <span class="search-result-card__name">${escapeHtml(p.name)} — ${escapeHtml(p.variant)}</span>
          <span class="search-result-card__price" data-price-cad="${p.priceCad}">${formatPrice(p.priceCad)}</span>
        </a>`).join("")
        : '<p class="search-no-results">No results</p>';
      resultsEl.querySelectorAll(".img-load").forEach(el => { el.addEventListener("load", () => el.classList.add("loaded")); });
    }
    renderResults("");
    input.addEventListener("input", () => renderResults(input.value));
    if (typeof gsap !== "undefined") {
      gsap.fromTo(input, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" });
    }
    return () => {};
  };
  return view(html, setup);
}

function placeholder(title) {
  return `
    <div class="content fade">
      <h1 class="page-title">${escapeHtml(title)}</h1>
      <p class="page-subtitle">Placeholder page — navigation is wired up.</p>
    </div>
  `;
}

function getPathFromHash() {
  const hash = window.location.hash || "#/";
  const path = hash.replace(/^#/, "");
  return path.startsWith("/") ? path : `/${path}`;
}

function updatePricesInView() {
  const els = document.querySelectorAll("[data-price-cad]");
  els.forEach(el => {
    const cad = Number(el.dataset.priceCad);
    if (typeof gsap !== "undefined") {
      gsap.to(el, { opacity: 0, duration: 0.35, ease: "power2.out", onComplete: () => {
        el.textContent = formatPrice(cad);
        gsap.to(el, { opacity: 1, duration: 0.4, ease: "power2.out" });
      }});
    } else el.textContent = formatPrice(cad);
  });
}

function setCurrency(next) {
  state.currency = next;
  const toggleEl = document.getElementById("currencyToggle");
  if (toggleEl) toggleEl.textContent = next === "USD" ? "$" : "CA$";
  updatePricesInView();
}

function renderRoute() {
  const content = document.getElementById("appContent");
  if (!content) return;

  if (typeof renderRoute.cleanup === "function") {
    renderRoute.cleanup();
    renderRoute.cleanup = undefined;
  }
  onHeaderLogoClick = null;

  const path = getPathFromHash();
  const productMatch = path.match(/^\/product\/([^/]+)$/);
  const renderer = productMatch
    ? () => productScreen(productMatch[1])
    : (routes[path] ?? (() => view(placeholder("Not Found"))));

  const categoryBar = document.getElementById("categoryBar");
  const showCategories = path === "/shop" || path.startsWith("/shop/");
  if (categoryBar) categoryBar.hidden = !showCategories;
  const routeSlug = path.replace(/\//g, "_").replace(/^_/, "") || "home";
  const isVileCoeurs = path === "/vile-coeurs";
  const isHome = path === "/";
  const isShop = path === "/shop" || path.startsWith("/shop/");
  document.body.dataset.route = routeSlug;
  document.body.classList.toggle("on-vile-coeurs", isVileCoeurs);
  document.body.classList.toggle("on-shop", isShop);
  const overVideo = isVileCoeurs || isHome;
  document.querySelector(".site-header")?.classList.toggle("header--over-video", overVideo);

  const { html, setup } = renderer();
  content.innerHTML = html;

  // Fade in after DOM paints.
  requestAnimationFrame(() => {
    const fadeEls = content.querySelectorAll(".fade");
    for (const el of fadeEls) el.classList.add("fade-in");
  });

  if (typeof setup === "function") {
    renderRoute.cleanup = setup() || undefined;
  }
  const bagCountEl = document.getElementById("bagCount");
  if (bagCountEl) bagCountEl.textContent = state.cart.length ? String(state.cart.length) : "";
  if (cartPanelOpen) renderCartPanel();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function normalizeLogoToBlackOnTransparent(imgEl) {
  const src = imgEl.getAttribute("src");
  if (!src) return;

  const img = new Image();
  img.decoding = "async";
  img.src = src;

  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Remove near-black background and force remaining artwork to solid black.
  const threshold = 24;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (r <= threshold && g <= threshold && b <= threshold) {
      data[i + 3] = 0;
      continue;
    }

    if (a > 0) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  imgEl.src = canvas.toDataURL("image/png");
}

window.addEventListener("hashchange", renderRoute);
window.addEventListener("DOMContentLoaded", () => {
  fetch("https://api.exchangerate-api.com/v4/latest/CAD")
    .then(r => r.json())
    .then(data => { if (data && data.rates && data.rates.USD) state.rate = data.rates.USD; })
    .catch(() => { state.rate = 0.75; });
  renderRoute();
  const currencyToggle = document.getElementById("currencyToggle");
  if (currencyToggle) {
    currencyToggle.addEventListener("click", (e) => {
      e.preventDefault();
      setCurrency(state.currency === "CAD" ? "USD" : "CAD");
    });
  }
  const bagCountEl = document.getElementById("bagCount");
  if (bagCountEl) bagCountEl.textContent = state.cart.length ? state.cart.length : "";
  const bagLink = document.querySelector('a[href="#/bag"]');
  if (bagLink) {
    bagLink.addEventListener("click", (e) => {
      e.preventDefault();
      renderCartPanel();
      openCartPanel();
    });
  }
  document.getElementById("cartPanelClose")?.addEventListener("click", closeCartPanel);
  document.getElementById("cartPanelBackdrop")?.addEventListener("click", closeCartPanel);
  document.getElementById("cartPanelContinue")?.addEventListener("click", closeCartPanel);
  document.getElementById("cartPanelCheckout")?.addEventListener("click", () => {
    closeCartPanel();
    window.location.hash = "#/checkout";
  });
  const logo = document.getElementById("logo");
  if (logo) {
    logo.addEventListener("click", (e) => {
      e.preventDefault();
      const path = getPathFromHash();
      if ((path === "/" || path === "/vile-coeurs") && typeof onHeaderLogoClick === "function") {
        onHeaderLogoClick();
        return;
      }
      if (path !== "/vile-coeurs") window.location.hash = "#/vile-coeurs";
    });
  }
});

