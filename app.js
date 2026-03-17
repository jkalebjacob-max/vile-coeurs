// Video assets: replace files in ./assets/ with your uploads.
// Default home/video-page background: ./assets/placement.mp4
// Alt video (after logo click):       ./assets/logo-click.MOV
const DEFAULT_BG_VIDEO = "/assets/placement.mp4";
const LOGO_CLICK_BG_VIDEO = "/assets/logo-click.MOV";

// Only the Vile Coeurs page (#/vile-coeurs) registers a logo-click callback (toggle video).
// On Home and all other pages, logo click navigates to #/vile-coeurs.
let onHeaderLogoClick = null;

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
  "/search": () => view(placeholder("Search Page")),
  "/currency": () => view(placeholder("CA/S Page")),
  "/bag": () => view(placeholder("Bag Page")),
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
    <div class="page-bg" data-page-bg="home" aria-hidden="true">
      <video id="homeBgVideo" autoplay muted loop playsinline preload="auto">
        <source src="${DEFAULT_BG_VIDEO}" type="video/mp4" />
      </video>
    </div>

    <div class="hero fade">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="timestamp" aria-label="Timestamp">
        <div>PM 10:34</div>
        <div>OCT. 31 2023</div>
      </div>
    </div>
  `;

  // Home does not register a logo handler: clicking the logo navigates to #/vile-coeurs.
  return view(html);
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

    let showingAlt = false;
    const toggleVideo = () => {
      const source = video.querySelector("source");
      if (!(source instanceof HTMLSourceElement)) return;
      showingAlt = !showingAlt;
      const nextSrc = showingAlt ? LOGO_CLICK_BG_VIDEO : DEFAULT_BG_VIDEO;
      const isMov = /\.(mov|MOV)$/.test(nextSrc);
      source.setAttribute("src", nextSrc);
      source.setAttribute("type", isMov ? "video/quicktime" : "video/mp4");
      video.load();
      void video.play().catch(() => {});
    };

    onHeaderLogoClick = toggleVideo;
    return () => {
      if (onHeaderLogoClick === toggleVideo) onHeaderLogoClick = null;
    };
  };

  return view(html, setup);
}

const NEW_ARRIVALS_MODEL_IMAGE = "/assets/new-arrivals-model.png";

function newArrivalsScreen() {
  const html = `
    <div class="content content--new-arrivals fade">
      <h1 class="page-title">New Arrivals</h1>
      <p class="page-subtitle">Latest drops</p>
      <div class="new-arrivals-model-wrap">
        <button type="button" class="new-arrivals-model-btn" aria-label="View larger">
          <img
            class="new-arrivals-model-img"
            src="${NEW_ARRIVALS_MODEL_IMAGE}"
            alt="New Arrivals"
            loading="lazy"
            decoding="async"
          />
        </button>
      </div>
    </div>
  `;

  const setup = () => {
    const btn = document.querySelector(".new-arrivals-model-btn");
    const img = document.querySelector(".new-arrivals-model-img");
    if (!btn || !img) return () => {};

    const openModal = () => {
      const overlay = document.createElement("div");
      overlay.className = "new-arrivals-modal-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", "View image");
      const modalImg = document.createElement("img");
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalImg.className = "new-arrivals-modal-img";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "new-arrivals-modal-close";
      closeBtn.setAttribute("aria-label", "Close");
      closeBtn.textContent = "×";
      overlay.appendChild(modalImg);
      overlay.appendChild(closeBtn);

      const close = () => {
        overlay.remove();
        document.body.style.overflow = "";
      };

      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target === closeBtn) close();
      });
      document.body.style.overflow = "hidden";
      document.body.appendChild(overlay);
    };

    btn.addEventListener("click", openModal);
    return () => {
      btn.removeEventListener("click", openModal);
      document.querySelector(".new-arrivals-modal-overlay")?.remove();
      document.body.style.overflow = "";
    };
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

function renderRoute() {
  const content = document.getElementById("appContent");
  if (!content) return;

  if (typeof renderRoute.cleanup === "function") {
    renderRoute.cleanup();
    renderRoute.cleanup = undefined;
  }
  onHeaderLogoClick = null;

  const path = getPathFromHash();
  const renderer = routes[path] ?? (() => view(placeholder("Not Found")));

  const categoryBar = document.getElementById("categoryBar");
  const showCategories = path === "/shop" || path.startsWith("/shop/");
  if (categoryBar) categoryBar.hidden = !showCategories;
  const routeSlug = path.replace(/\//g, "_").replace(/^_/, "") || "home";
  const isVileCoeurs = path === "/vile-coeurs";
  const isShop = path === "/shop" || path.startsWith("/shop/");
  document.body.dataset.route = routeSlug;
  document.body.classList.toggle("on-vile-coeurs", isVileCoeurs);
  document.body.classList.toggle("on-shop", isShop);
  document.querySelector(".site-header")?.classList.toggle("header--over-video", isVileCoeurs);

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
  renderRoute();

  const headerLogoLink = document.getElementById("headerLogoLink");
  if (headerLogoLink) {
    headerLogoLink.addEventListener("click", (e) => {
      e.preventDefault();
      const path = getPathFromHash();

      if (path === "/" && typeof onHeaderLogoClick === "function") {
        onHeaderLogoClick();
        return;
      }
      if (path === "/vile-coeurs" && typeof onHeaderLogoClick === "function") {
        onHeaderLogoClick();
        return;
      }
      if (path !== "/vile-coeurs") {
        window.location.hash = "#/vile-coeurs";
      }
    });
  }

  // New logo (black letters + yellow star on transparent) is used as-is; no color normalization.
  const headerLogo = document.getElementById("headerLogo");
  if (headerLogo instanceof HTMLImageElement) {
    // Optional: normalizeLogoToBlackOnTransparent(headerLogo).catch(() => {}); — disabled for current asset
  }
});

