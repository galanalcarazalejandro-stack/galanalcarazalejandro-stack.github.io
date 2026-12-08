if (typeof window === "undefined") {
  const [{ createServer }, fsModule, pathModule, { fileURLToPath }] = await Promise.all([
    import("node:http"), import("node:fs"), import("node:path"), import("node:url")
  ]);
  const fs = fsModule.default;
  const path = pathModule.default;
  const root = path.dirname(fileURLToPath(import.meta.url));
  const port = Number(process.env.PORT) || 4173;
  const types = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4"
  };
  createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, `http://localhost:${port}`).pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }
    const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) {
        response.writeHead(404).end();
        return;
      }
      const headers = {
        "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Accept-Ranges": "bytes"
      };
      const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || "");
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
        if (start > end || start >= stat.size) {
          response.writeHead(416, { "Content-Range": `bytes */${stat.size}` }).end();
          return;
        }
        response.writeHead(206, {
          ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Content-Length": end - start + 1
        });
        fs.createReadStream(file, { start, end }).pipe(response);
      } else {
        response.writeHead(200, { ...headers, "Content-Length": stat.size });
        fs.createReadStream(file).pipe(response);
      }
    });
  }).listen(port, "127.0.0.1", () =>
    console.log(`GFX disponible en http://127.0.0.1:${port}`)
  );
} else {
const projects = {
  magus: {
    title: "MAGUS",
    video: "imagenes/film-branding-magus.mp4",
    poster: "imagenes/film-branding-magus.webp",
    links: [
      ["Abrir vídeo", "imagenes/film-branding-magus.mp4"],
      ["Portada El Rookie", "imagenes/magus-02.webp"],
      ["Portada Make It Real", "imagenes/magus-08.webp"],
    ],
  },
  eladio: {
    title: "ELADIO CARRIÓN · FAN BRANDING",
    video: "imagenes/film-eladio-carrion.mp4",
    poster: "imagenes/film-eladio-carrion.webp",
    links: [["Abrir vídeo", "imagenes/film-eladio-carrion.mp4"]],
  },
  kiddkeo: {
    title: "KIDD KEO · FAN BRANDING",
    video: "imagenes/film-kidd-keo.mp4",
    poster: "imagenes/film-kidd-keo.webp",
    links: [["Abrir vídeo", "imagenes/film-kidd-keo.mp4"]],
  },
  carmin: {
    title: "CARMÍN",
    youtubeId: "8_iNv5ftGKc",
    links: [
      ["Ver portada", "imagenes/album-carmin.webp"],
      ["Ver en YouTube", "https://www.youtube.com/watch?v=8_iNv5ftGKc"],
    ],
  },
  trama: {
    title: "TRAMA",
    document: { pages: 29, path: "imagenes" },
    links: [],
  },
  ice: {
    title: "ICE",
    video: "imagenes/ice-full.mp4",
    poster: "imagenes/album-ice.webp",
    links: [["Abrir vídeo", "imagenes/ice-full.mp4"]],
  },
  belleza: {
    title: "BELLEZA ANGUSTIOSA",
    image: "imagenes/belleza-angustiosa.webp",
    imageAlt: "Mariposa blanca posada sobre una flor",
    links: [
      ["Ver imagen", "imagenes/belleza-angustiosa.webp"],
    ],
  },
  archivo: {
    title: "ARCHIVO FOTOGRÁFICO",
    gallery: [
      [
        "imagenes/fotografia-1.webp",
        "Detalle de un tocadiscos",
        "imagenes/fotografia-1.webp",
      ],
      [
        "imagenes/fotografia-2.webp",
        "Retrato en un estudio musical",
        "imagenes/fotografia-2.webp",
      ],
      [
        "imagenes/fotografia-3.webp",
        "Detalle rojo de un Ferrari",
        "imagenes/fotografia-3.webp",
      ],
      [
        "imagenes/fotografia-4.webp",
        "Escena urbana con coches",
        "imagenes/fotografia-4.webp",
      ],
    ],
    links: [],
  },
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const cards = [...document.querySelectorAll(".ring-card:not([data-clone])")];
const dialog = document.getElementById("project-dialog");
const media = document.getElementById("dialog-media");
const menu = document.getElementById("site-menu");
const menuButton = document.getElementById("menu-toggle");
let activeProject = null;
let opener = null;
let activeCarousel = null;

function closeWithAnimation(element, onClose) {
  if (!element.open || element.classList.contains("is-closing")) return;
  if (element === dialog) media.querySelector("video")?.pause();
  if (reducedMotion.matches) {
    element.close();
    onClose?.();
    return;
  }
  element.classList.add("is-closing");
  const finish = (event) => {
    if (event && event.target !== element) return;
    element.removeEventListener("animationend", finish);
    clearTimeout(fallback);
    element.classList.remove("is-closing");
    element.close();
    onClose?.();
  };
  element.addEventListener("animationend", finish);
  const fallback = setTimeout(() => finish(), 500);
}

function clickedOutside(event, element) {
  const box = element.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}

function projectIds() {
  return cards.map((card) => card.dataset.project);
}

function buildPhotoCarousel(gallery, links) {
  const carousel = document.createElement("div");
  carousel.className = "photo-carousel";
  const stage = document.createElement("div");
  stage.className = "carousel-stage";
  const track = document.createElement("div");
  track.className = "carousel-track";
  track.tabIndex = 0;
  track.setAttribute("role", "region");
  track.setAttribute("aria-label", "Fotografías del archivo");
  const thumbs = document.createElement("div");
  thumbs.className = "carousel-thumbs";
  thumbs.setAttribute("role", "group");
  thumbs.setAttribute("aria-label", "Elegir fotografía");
  const counter = document.createElement("span");
  counter.className = "carousel-count";
  counter.setAttribute("aria-live", "polite");
  const originalLink = document.createElement("a");
  originalLink.target = "_blank";
  originalLink.rel = "noopener";
  originalLink.textContent = "Ver foto ↗";
  links.append(originalLink);
  let current = 0;
  let scrollFrame = 0;

  function sync(index) {
    current = Math.max(0, Math.min(gallery.length - 1, index));
    counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
    originalLink.href = gallery[current][2];
    [...thumbs.children].forEach((button, itemIndex) => {
      button.setAttribute("aria-pressed", String(itemIndex === current));
    });
  }
  function go(index) {
    sync((index + gallery.length) % gallery.length);
    track.scrollTo({
      left: current * track.clientWidth,
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  }

  gallery.forEach(([src, alt], index) => {
    const slide = document.createElement("figure");
    slide.className = "carousel-slide";
    const image = document.createElement("img");
    image.src = src;
    image.alt = alt;
    if (index > 0) image.loading = "lazy";
    slide.append(image);
    track.append(slide);

    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.setAttribute("aria-label", `Ver fotografía ${index + 1}`);
    const thumbImage = document.createElement("img");
    thumbImage.src = src;
    thumbImage.alt = "";
    thumbImage.loading = "lazy";
    thumb.append(thumbImage);
    thumb.addEventListener("click", () => go(index));
    thumbs.append(thumb);
  });
  track.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (track.clientWidth)
          sync(Math.round(track.scrollLeft / track.clientWidth));
      });
    },
    { passive: true },
  );

  const previous = document.createElement("button");
  previous.type = "button";
  previous.className = "carousel-arrow is-prev";
  previous.setAttribute("aria-label", "Fotografía anterior");
  previous.textContent = "←";
  previous.addEventListener("click", () => go(current - 1));
  const next = document.createElement("button");
  next.type = "button";
  next.className = "carousel-arrow is-next";
  next.setAttribute("aria-label", "Fotografía siguiente");
  next.textContent = "→";
  next.addEventListener("click", () => go(current + 1));
  stage.append(track, previous, next);
  const footer = document.createElement("div");
  footer.className = "carousel-footer";
  footer.append(counter, thumbs);
  carousel.append(stage, footer);
  sync(0);
  activeCarousel = { step: (direction) => go(current + direction) };
  return carousel;
}

function buildManualViewer(manual) {
  const viewer = document.createElement("div");
  viewer.className = "manual-viewer";
  viewer.setAttribute("role", "region");
  viewer.setAttribute("aria-label", "Manual de identidad de TRAMA");
  const toolbar = document.createElement("div");
  toolbar.className = "manual-toolbar";
  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "←";
  previous.setAttribute("aria-label", "Página anterior del manual");
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "→";
  next.setAttribute("aria-label", "Página siguiente del manual");
  const counter = document.createElement("span");
  counter.className = "manual-counter";
  counter.setAttribute("aria-live", "polite");
  const zoom = document.createElement("button");
  zoom.type = "button";
  zoom.className = "manual-zoom";
  zoom.textContent = "Ampliar";
  zoom.setAttribute("aria-pressed", "false");
  zoom.setAttribute("aria-label", "Ampliar página del manual");
  const stage = document.createElement("div");
  stage.className = "manual-stage";
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute(
    "aria-label",
    "Página del manual; usa las flechas para cambiar de página",
  );
  const image = document.createElement("img");
  image.width = 1800;
  image.height = 1273;
  const status = document.createElement("p");
  status.className = "manual-status";
  status.setAttribute("role", "status");
  stage.append(image, status);
  toolbar.append(previous, counter, next, zoom);
  viewer.append(toolbar, stage);
  let current = 0;
  function showPage(index) {
    current = Math.max(0, Math.min(manual.pages - 1, index));
    counter.textContent = `${current + 1} / ${manual.pages}`;
    previous.disabled = current === 0;
    next.disabled = current === manual.pages - 1;
    status.hidden = false;
    status.textContent = "Cargando página…";
    image.style.visibility = "hidden";
    image.alt = `Página ${current + 1} del manual de identidad de TRAMA`;
    image.src = `${manual.path}/page-${String(current + 1).padStart(2, "0")}.webp`;
    stage.scrollTo(0, 0);
  }
  image.addEventListener("load", () => {
    image.style.visibility = "visible";
    status.hidden = true;
  });
  image.addEventListener("error", () => {
    status.textContent =
      "No se ha podido cargar esta página. Prueba a cambiar de página y volver.";
  });
  previous.addEventListener("click", () => showPage(current - 1));
  next.addEventListener("click", () => showPage(current + 1));
  zoom.addEventListener("click", () => {
    const expanded = stage.classList.toggle("is-zoomed");
    zoom.setAttribute("aria-pressed", String(expanded));
    zoom.textContent = expanded ? "Ajustar" : "Ampliar";
    zoom.setAttribute(
      "aria-label",
      expanded ? "Ajustar página del manual" : "Ampliar página del manual",
    );
    stage.scrollTo(0, 0);
  });
  activeCarousel = { step: (direction) => showPage(current + direction) };
  showPage(0);
  return viewer;
}

function setProject(id) {
  const project = projects[id];
  if (!project) return;
  activeProject = id;
  document.getElementById("dialog-title").textContent = project.title;
  media.querySelector("video")?.pause();
  media.replaceChildren();
  activeCarousel = null;
  media.classList.toggle("is-gallery", Boolean(project.gallery));
  media.classList.toggle("is-video", Boolean(project.youtubeId));
  media.classList.toggle("is-document", Boolean(project.document));
  dialog.classList.toggle("is-document", Boolean(project.document));
  const links = document.getElementById("dialog-links");
  links.replaceChildren();

  if (project.document) {
    media.append(buildManualViewer(project.document));
  } else if (project.youtubeId) {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${project.youtubeId}?rel=0`;
    iframe.title = `Vídeo de ${project.title} en YouTube`;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    media.append(iframe);
  } else if (project.video) {
    const video = document.createElement("video");
    video.src = project.video;
    video.poster = project.poster;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", `Vídeo completo de ${project.title}`);
    media.append(video);
  } else if (project.gallery) {
    media.append(buildPhotoCarousel(project.gallery, links));
  } else {
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.imageAlt;
    media.append(image);
  }

  project.links.forEach(([label, href]) => {
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = `${label} ↗`;
    links.append(link);
  });
  dialog.scrollTop = 0;
}

document.querySelectorAll(".ring-card").forEach((card) =>
  card.addEventListener("click", () => {
    if (card.closest(".ring")?.dataset.dragged === "1") return;
    opener = card;
    setProject(card.dataset.project);
    dialog.showModal();
    media.querySelector("video")?.play().catch(() => {});
    document.getElementById("dialog-close").focus();
  }),
);
document
  .getElementById("dialog-close")
  .addEventListener("click", () => closeWithAnimation(dialog));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog && clickedOutside(event, dialog))
    closeWithAnimation(dialog);
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeWithAnimation(dialog);
});
dialog.addEventListener("close", () => {
  media.querySelector("video")?.pause();
  media.replaceChildren();
  activeCarousel = null;
  opener?.focus();
});

function stepProject(direction) {
  const ids = projectIds();
  const index = ids.indexOf(activeProject);
  setProject(ids[(index + direction + ids.length) % ids.length]);
  media.querySelector("video")?.play().catch(() => {});
}
document
  .getElementById("dialog-prev")
  .addEventListener("click", () => stepProject(-1));
document
  .getElementById("dialog-next")
  .addEventListener("click", () => stepProject(1));
dialog.addEventListener("keydown", (event) => {
  if (event.target.closest("video")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    if (activeCarousel) activeCarousel.step(direction);
    else stepProject(direction);
  }
});

menuButton.addEventListener("click", () => {
  menu.showModal();
  document.getElementById("menu-close").focus();
});
document
  .getElementById("menu-close")
  .addEventListener("click", () => closeWithAnimation(menu));
menu.addEventListener("click", (event) => {
  if (event.target === menu && clickedOutside(event, menu))
    closeWithAnimation(menu);
});
menu.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeWithAnimation(menu);
});
menu.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const hash = link.getAttribute("href");
    closeWithAnimation(menu, () => {
      location.hash = hash;
    });
  });
});

const heroStage = document.getElementById("hero-stage");
const heroSection = document.querySelector(".hero");
const siteHeader = document.querySelector(".site-header");
const folderNav = document.getElementById("folders");
const folders = [...folderNav.querySelectorAll(".folder")];
let activeFolder = 0;
let folderTimer = 0;
let folderPaused = false;
let heroVisible = true;
function activateFolder(index) {
  activeFolder = (index + folders.length) % folders.length;
  folders.forEach((folder, i) =>
    folder.classList.toggle("is-active", i === activeFolder),
  );
}
function scheduleFolderCycle() {
  clearTimeout(folderTimer);
  if (reducedMotion.matches || folderPaused || !heroVisible || document.hidden)
    return;
  folderTimer = setTimeout(() => {
    activateFolder(activeFolder + 1);
    scheduleFolderCycle();
  }, 3600);
}
folders.forEach((folder, index) => {
  folder.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") activateFolder(index);
  });
  folder.addEventListener("focus", () => {
    // Solo el teclado abre al enfocar; en táctil decide el primer toque.
    if (folder.matches(":focus-visible")) activateFolder(index);
  });
  folder.addEventListener("click", (event) => {
    // En táctil, el primer toque abre la carpeta y el segundo entra.
    if (!folder.classList.contains("is-active")) {
      event.preventDefault();
      folderPaused = true;
      activateFolder(index);
      return;
    }
    const target = document.querySelector(folder.getAttribute("href"));
    if (!target || reducedMotion.matches) return;
    event.preventDefault();
    folder.classList.add("is-opening");
    setTimeout(() => {
      folder.classList.remove("is-opening");
      history.pushState(null, "", folder.getAttribute("href"));
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 380);
  });
  folder.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    folders[(index + step + folders.length) % folders.length].focus();
  });
});
folderNav.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "touch") return;
  folderPaused = true;
  scheduleFolderCycle();
});
folderNav.addEventListener("pointerleave", () => {
  folderPaused = false;
  scheduleFolderCycle();
  folders.forEach((folder) => {
    folder.style.removeProperty("--px");
    folder.style.removeProperty("--py");
  });
});
folderNav.addEventListener("focusin", () => {
  folderPaused = true;
  scheduleFolderCycle();
});
folderNav.addEventListener("focusout", (event) => {
  if (folderNav.contains(event.relatedTarget)) return;
  folderPaused = false;
  scheduleFolderCycle();
});
// Paralaje suave de las imágenes dentro de cada carpeta.
heroStage.addEventListener("pointermove", (event) => {
  if (reducedMotion.matches || event.pointerType === "touch") return;
  const box = heroStage.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  folders.forEach((folder, i) => {
    const depth = 10 + i * 3;
    folder.style.setProperty("--px", `${(-x * depth).toFixed(1)}px`);
    folder.style.setProperty("--py", `${(-y * depth).toFixed(1)}px`);
  });
});
document.addEventListener("visibilitychange", scheduleFolderCycle);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    scheduleFolderCycle();
    syncFolderVideos();
  }, { threshold: 0.35 }).observe(heroSection);
}
scheduleFolderCycle();
// Cada carpeta con varias imágenes las va pasando (portadas, fotos y el
// personaje girando); las de vídeo se reproducen cuando están abiertas.
document
  .querySelectorAll(".folder-media-cycle, .folder-media-turn")
  .forEach((box) => {
    const imgs = [...box.querySelectorAll("img")];
    if (imgs.length < 2) return;
    let i = 0;
    imgs[0].classList.add("is-current");
    setInterval(() => {
      if (reducedMotion.matches || document.hidden || !heroVisible) return;
      imgs[i].classList.remove("is-current");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("is-current");
    }, Number(box.dataset.cycle) || 2200);
  });
const folderVideos = folders.map((folder) =>
  folder.querySelector(".folder-media-video video"),
);
function syncFolderVideos() {
  folderVideos.forEach((video, i) => {
    if (!video) return;
    const on = i === activeFolder && heroVisible && !document.hidden && !reducedMotion.matches;
    if (on) {
      if (!video.src) video.src = video.dataset.src;
      video.play().then(() => {
        if (!video.classList.contains("is-playing")) video.classList.add("is-playing");
      }).catch(() => {});
    } else if (!video.paused) video.pause();
  });
}
const folderWatch = new MutationObserver(syncFolderVideos);
folders.forEach((folder) =>
  folderWatch.observe(folder, { attributeFilter: ["class"] }),
);
document.addEventListener("visibilitychange", syncFolderVideos);
syncFolderVideos();

// Pausa las animaciones CSS de las secciones que no están en pantalla.
if ("IntersectionObserver" in window) {
  const offscreen = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) =>
        entry.target.classList.toggle("is-offscreen", !entry.isIntersecting),
      ),
    { rootMargin: "120px 0px" },
  );
  document
    .querySelectorAll("main > section:not(.hero)")
    .forEach((section) => offscreen.observe(section));
}

function splitBounceText(element) {
  const accessibleText = element.innerText.replace(/\s+/g, " ").trim();
  element.setAttribute("aria-label", accessibleText);
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const segmenter =
    "Segmenter" in Intl
      ? new Intl.Segmenter("es", { granularity: "grapheme" })
      : null;
  let index = 0;
  nodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    const parts = node.textContent.match(/\s+|\S+/g) || [];
    parts.forEach((part) => {
      if (/^\s+$/.test(part)) {
        fragment.append(document.createTextNode(" "));
        return;
      }
      const word = document.createElement("span");
      word.className = "bounce-word";
      word.setAttribute("aria-hidden", "true");
      const letters = segmenter
        ? [...segmenter.segment(part)].map((item) => item.segment)
        : Array.from(part);
      letters.forEach((letter) => {
        const char = document.createElement("span");
        char.className = "bounce-char";
        char.textContent = letter;
        char.style.setProperty("--char-delay", `${index++ * 19}ms`);
        word.append(char);
      });
      fragment.append(word);
    });
    node.replaceWith(fragment);
  });
}
if (!reducedMotion.matches) {
  document.querySelectorAll(".bounce-text").forEach(splitBounceText);
}

let scrollFrame = 0;
function updateScrollEffects() {
  scrollFrame = 0;
  siteHeader.classList.toggle("is-scrolled", scrollY > 26);
  // Follow the entire hero height so shrinking continues while the next
  // section rises over it, and reverses naturally when scrolling back up.
  const progress = reducedMotion.matches
    ? 0
    : Math.max(0, Math.min(1, scrollY / Math.max(1, heroSection.offsetHeight)));
  const scale = 1 - progress * 0.12;
  heroStage.style.setProperty("--hero-scale", scale.toFixed(4));
  heroStage.style.setProperty("--hero-shadow", (progress * 0.24).toFixed(3));
  heroStage.style.visibility = progress >= 1 ? "hidden" : "visible";
  heroSection.classList.toggle("is-offscreen", progress >= 1);
}
function scheduleScrollEffects() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
}
window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
window.addEventListener("resize", scheduleScrollEffects);
reducedMotion.addEventListener("change", scheduleScrollEffects);
updateScrollEffects();

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const motionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-entering");
          motionObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(".motion-target")
    .forEach((element) => motionObserver.observe(element));
}

(() => {
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // Luz ambiental: un elemento fijo que se mueve, sin recalcular toda la página.
  const glow = document.createElement("div");
  glow.className = "ambient-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.prepend(glow);
  if (!("showPopover" in HTMLElement.prototype)) return;

  const layer = document.createElement("div");
  layer.className = "cursor-layer";
  layer.setAttribute("popover", "manual");
  layer.setAttribute("aria-hidden", "true");
  const trail = Array.from({ length: 10 }, () => {
    const dot = document.createElement("span");
    dot.className = "cursor-trail";
    layer.append(dot);
    return { dot, x: 0, y: 0 };
  });
  const ring = document.createElement("span");
  ring.className = "cursor-ring";
  layer.append(ring);
  document.body.append(layer);

  const interactive =
    "a[href], button:not(:disabled), summary, [role='button']";
  const nativeControls =
    "iframe, video, input, textarea, [contenteditable='true']";
  const glowSurfaces =
    ".ring-card, .ring-cat, .header-whatsapp, .menu-toggle, .contact a";
  let enabled = false;
  let visible = false;
  let frame = 0;
  let x = 0;
  let y = 0;
  let lastMove = 0;
  let surface = null;

  function hide() {
    visible = false;
    layer.classList.remove("is-visible", "is-pressed", "is-interactive");
    document.documentElement.classList.remove("has-custom-cursor");
    cancelAnimationFrame(frame);
    frame = 0;
    if (layer.matches(":popover-open")) layer.hidePopover();
  }

  function updatePreference() {
    enabled = finePointer.matches && !reduceMotion.matches;
    if (!enabled) hide();
  }

  function render(now) {
    frame = 0;
    if (!visible) return;
    ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (surface) {
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty("--glow-x", `${x - bounds.left}px`);
      surface.style.setProperty("--glow-y", `${y - bounds.top}px`);
    }
    const fade = Math.max(0, 1 - (now - lastMove) / 450);
    let previousX = x;
    let previousY = y;
    trail.forEach((point, index) => {
      point.x += (previousX - point.x) * 0.35;
      point.y += (previousY - point.y) * 0.35;
      const scale = 1 - index / (trail.length + 1);
      point.dot.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) scale(${scale})`;
      point.dot.style.opacity = String(fade * scale * 0.65);
      previousX = point.x;
      previousY = point.y;
    });
    if (fade > 0) frame = requestAnimationFrame(render);
  }

  function queueFrame() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!enabled || event.pointerType !== "mouse") {
        hide();
        return;
      }
      if (event.target.closest(nativeControls)) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      lastMove = performance.now();
      surface = event.target.closest(glowSurfaces);
      if (!visible) {
        trail.forEach((point) => {
          point.x = x;
          point.y = y;
        });
        if (!layer.matches(":popover-open")) layer.showPopover();
        visible = true;
        layer.classList.add("is-visible");
        document.documentElement.classList.add("has-custom-cursor");
      }
      layer.classList.toggle(
        "is-interactive",
        Boolean(event.target.closest(interactive)),
      );
      queueFrame();
    },
    { passive: true },
  );

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse") hide();
      else if (visible) layer.classList.add("is-pressed");
    },
    { passive: true },
  );
  document.addEventListener(
    "pointerover",
    (event) => {
      if (event.target.closest(nativeControls)) hide();
    },
    { passive: true },
  );
  document.addEventListener(
    "pointerup",
    () => layer.classList.remove("is-pressed"),
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hide();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") hide();
  });
  document.querySelectorAll("dialog").forEach((modal) => {
    modal.addEventListener("toggle", () => {
      // Reinsert in the top layer after a dialog opens; never take focus.
      if (visible) {
        if (layer.matches(":popover-open")) layer.hidePopover();
        layer.showPopover();
      }
    });
  });
  finePointer.addEventListener("change", updatePreference);
  reduceMotion.addEventListener("change", updatePreference);
  updatePreference();
})();

(() => {
  // Carrusel curvo de proyectos con línea de escáner en el centro.
  const ring = document.getElementById("ring");
  if (!ring) return;
  const all = [...ring.querySelectorAll(".ring-card")];
  const cats = [...document.querySelectorAll(".ring-cat")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let step = 13;
  let span = step * all.length;
  let offset = 0;
  let target = null;
  let last = 0;
  let visible = false;
  let hover = false;
  let drag = null;
  let frame = 0;
  const norm = (a) => ((((a + span / 2) % span) + span) % span) - span / 2;

  // Medidas en caché: solo se leen al cambiar el tamaño de la ventana.
  let box = null;
  let cardW = 0;
  function measure() {
    box = ring.getBoundingClientRect();
    cardW = all[0].offsetWidth;
  }
  function layout() {
    if (!box || !cardW) measure();
    const radius = Math.max(380, box.width * 0.5);
    const prevStep = step;
    step = (Math.asin(Math.min(0.9, (cardW * 1.14) / radius)) * 180) / Math.PI;
    span = step * all.length;
    if (prevStep !== step) offset *= step / prevStep;
    const center = box.left + box.width / 2;
    all.forEach((card, i) => {
      const angle = norm(i * step + offset);
      const rad = (angle * Math.PI) / 180;
      const x = Math.sin(rad) * radius;
      const z = (1 - Math.cos(rad)) * radius * 0.55;
      const fade = Math.max(0, Math.min(1, (78 - Math.abs(angle)) / 12));
      card.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-angle * 0.9).toFixed(2)}deg)`;
      card.style.opacity = fade.toFixed(3);
      card.style.visibility = fade === 0 ? "hidden" : "visible";
      card.style.zIndex = String(1000 - Math.round(Math.abs(angle) * 5));
    });
    // Primero se escriben todas las posiciones y luego se leen de una vez,
    // para que el navegador calcule el diseño una sola vez por fotograma.
    const cuts = all.map((card) => {
      if (card.style.visibility === "hidden") return null;
      const r = card.getBoundingClientRect();
      return Math.max(0, Math.min(1, (center - r.left) / r.width));
    });
    cuts.forEach((cut, i) => {
      if (cut !== null) all[i].style.setProperty("--cut", `${(cut * 100).toFixed(1)}%`);
    });
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (target !== null) {
      const diff = norm(target - offset);
      offset += diff * Math.min(1, dt * 4);
      if (Math.abs(diff) < 0.05) target = null;
    } else if (!drag) {
      offset -= dt * (hover ? 1.2 : 4.5);
    }
    layout();
    frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  function start() {
    if (frame || motion.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  ring.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "touch") hover = true;
  });
  ring.addEventListener("pointerleave", () => (hover = false));
  ring.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, start: offset, moved: false };
    ring.dataset.dragged = "0";
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 6 && !drag.moved) {
      drag.moved = true;
      ring.classList.add("is-dragging");
      ring.setPointerCapture?.(event.pointerId);
    }
    if (drag.moved) {
      target = null;
      offset = drag.start + dx * 0.12;
      if (motion.matches) layout();
    }
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return;
    ring.dataset.dragged = drag.moved ? "1" : "0";
    ring.classList.remove("is-dragging");
    drag = null;
    setTimeout(() => (ring.dataset.dragged = "0"), 0);
  });
  // Filtrar por categoría y girar hasta el primer proyecto de esa categoría.
  function filter(cat) {
    cats.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
    all.forEach((card) => card.classList.toggle("is-dim", Boolean(cat) && card.dataset.cat !== cat));
    if (!cat) return;
    let best = null;
    all.forEach((card, i) => {
      if (card.dataset.cat !== cat) return;
      const d = norm(i * step + offset);
      if (best === null || Math.abs(d) < Math.abs(best)) best = d;
    });
    if (best !== null) {
      target = offset - best;
      if (motion.matches) {
        offset = target;
        target = null;
        layout();
      }
    }
  }
  cats.forEach((b) =>
    b.addEventListener("click", () =>
      filter(b.getAttribute("aria-pressed") === "true" ? null : b.dataset.cat),
    ),
  );
  // Si se llega desde una carpeta de la portada, se filtra esa categoría.
  function fromHash() {
    const cat = cats.find((b) => "#" + b.id === location.hash);
    if (cat) filter(cat.dataset.cat);
  }
  window.addEventListener("hashchange", fromHash);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) setTimeout(fromHash, 450);
  });
  ring.addEventListener("focusin", (event) => {
    const card = event.target.closest(".ring-card");
    if (card) target = -all.indexOf(card) * step;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  }).observe(ring);
  window.addEventListener("resize", () => {
    measure();
    layout();
  });
  document.addEventListener("visibilitychange", start);
  layout();
  fromHash();
})();

(() => {
  // Personaje girando: avanza solo y se puede arrastrar para girarlo.
  const turn = document.getElementById("turn");
  if (!turn) return;
  const frames = [...turn.querySelectorAll("img")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let timer = 0;
  let visible = false;
  let drag = null;
  frames.forEach((img) => (img.loading = "eager"));
  function show(i) {
    index = (i + frames.length) % frames.length;
    frames.forEach((img, n) => img.classList.toggle("is-on", n === index));
  }
  function schedule() {
    clearInterval(timer);
    if (motion.matches || !visible || drag || document.hidden) return;
    timer = setInterval(() => show(index + 1), 420);
  }
  turn.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, start: index };
    turn.setPointerCapture(event.pointerId);
    turn.classList.add("is-dragging");
    schedule();
  });
  turn.addEventListener("pointermove", (event) => {
    if (!drag) return;
    show(drag.start - Math.round((event.clientX - drag.x) / 36));
  });
  const end = () => {
    drag = null;
    turn.classList.remove("is-dragging");
    schedule();
  };
  turn.addEventListener("pointerup", end);
  turn.addEventListener("pointercancel", end);
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(turn);
})();

(() => {
  const marquee = document.getElementById("disc-marquee");
  const deck = document.getElementById("deck-dialog");
  if (!marquee || !deck) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const albums = [...marquee.querySelectorAll(".disc:not([aria-hidden])")].map(
    (disc) => ({
      title: disc.querySelector(".disc-title").textContent,
      src: disc.querySelector("img").getAttribute("src"),
      yt: disc.dataset.yt || "",
    }),
  );

  // Música: reproductor de YouTube en la pantalla del tocadiscos. La API se
  // carga solo la primera vez que se abre el tocadiscos.
  const screen = document.getElementById("deck-screen");
  let player = null;
  let playerReady = false;
  let loadedId = "";
  let apiPromise = null;
  function loadApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve) => {
      if (window.YT?.Player) return resolve();
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve();
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.append(script);
    });
    return apiPromise;
  }
  let playerPromise = null;
  function ensurePlayer() {
    if (playerPromise) return playerPromise;
    playerPromise = loadApi().then(
      () =>
        new Promise((resolve) => {
          player = new YT.Player("deck-yt", {
            width: "100%",
            height: "100%",
            host: "https://www.youtube-nocookie.com",
            playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
            events: {
              onReady: () => {
                playerReady = true;
                resolve(player);
              },
              onStateChange: (event) => {
                const st = event.data;
                screen.classList.toggle("is-on", st === 1 || st === 3);
                // Si se pausa desde el propio vídeo, el plato también para.
                if ((st === 2 || st === 0) && playing && !swapping) setPlaying(false, true);
                if (st === 1 && !playing) setPlaying(true, true);
              },
            },
          });
        }),
    );
    return playerPromise;
  }
  let swapping = false;
  function syncMusic() {
    const id = albums[current].yt;
    screen.classList.toggle("has-song", Boolean(id));
    if (!id) {
      if (playerReady) player.pauseVideo();
      return;
    }
    if (!deck.open) return;
    ensurePlayer().then(() => {
      if (!deck.open) return;
      if (loadedId !== id) {
        loadedId = id;
        if (playing) player.loadVideoById(id);
        else player.cueVideoById(id);
      } else if (playing) player.playVideo();
      else player.pauseVideo();
      applyRate();
    });
  }
  function applyRate() {
    if (!playerReady) return;
    const want = 1 + Number(pitch.value) / 100;
    const rates = player.getAvailablePlaybackRates?.() || [1];
    // YouTube solo admite ciertas velocidades: se usa la más cercana.
    const best = rates.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), 1);
    player.setPlaybackRate(best);
  }
  const turntable = deck.querySelector(".turntable");
  const record = document.getElementById("deck-record");
  const art = document.getElementById("deck-art");
  const title = document.getElementById("deck-title");
  const link = document.getElementById("deck-link");
  const power = document.getElementById("deck-power");
  const pitch = document.getElementById("deck-pitch");
  const sleeves = [...deck.querySelectorAll(".sleeve")];
  let current = 0;
  let playing = false;
  let angle = 0;
  let speed = 0; // grados por segundo
  let frame = 0;
  let last = 0;
  let swapTimer = 0;
  let opener = null;

  // 33⅓ rpm = 200°/s, ajustado por el pitch (±8 %).
  const targetSpeed = () => (playing ? 200 * (1 + Number(pitch.value) / 100) : 0);
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const target = targetSpeed();
    // Arranque y frenada con inercia, como un plato real.
    speed += (target - speed) * Math.min(1, dt * (playing ? 2.2 : 1.4));
    angle = (angle + speed * dt) % 360;
    record.style.setProperty("--angle", `${angle.toFixed(2)}deg`);
    if (deck.open && (playing || speed > 0.5)) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
      speed = playing ? speed : 0;
    }
  }
  function run() {
    if (frame || motion.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function setPlaying(value, fromPlayer = false) {
    playing = value;
    turntable.classList.toggle("is-playing", playing);
    power.setAttribute("aria-pressed", String(playing));
    run();
    if (!fromPlayer) syncMusic();
  }
  function show(index) {
    current = (index + albums.length) % albums.length;
    const album = albums[current];
    screen.classList.toggle("has-song", Boolean(album.yt));
    title.textContent = album.title;
    link.href = album.src;
    sleeves.forEach((sleeve, i) =>
      sleeve.setAttribute("aria-pressed", String(i === current)),
    );
  }
  function load(index, autoplay = true) {
    const wasPlaying = playing;
    show(index);
    const src = albums[current].src;
    clearTimeout(swapTimer);
    if (motion.matches || !deck.open) {
      art.src = src;
      if (autoplay) setPlaying(true);
      return;
    }
    // El disco sale del plato, entra el nuevo y el brazo vuelve a bajar.
    swapping = true;
    setPlaying(false);
    record.classList.remove("is-entering");
    record.classList.add("is-leaving");
    swapTimer = setTimeout(() => {
      art.src = src;
      angle = 0;
      record.classList.remove("is-leaving");
      void record.offsetWidth;
      record.classList.add("is-entering");
      swapTimer = setTimeout(() => {
        record.classList.remove("is-entering");
        swapping = false;
        if (autoplay || wasPlaying) setPlaying(true);
        else syncMusic();
      }, 650);
    }, wasPlaying ? 520 : 420);
  }
  function open(index) {
    opener = document.activeElement;
    show(index);
    art.src = albums[current].src;
    angle = 0;
    record.classList.remove("is-leaving");
    deck.showModal();
    ensurePlayer();
    clearInterval(stepTimer);
    if (!motion.matches) {
      record.classList.add("is-entering");
      clearTimeout(swapTimer);
      swapTimer = setTimeout(() => {
        record.classList.remove("is-entering");
        setPlaying(true);
      }, 700);
    } else {
      setPlaying(true);
    }
  }
  function close() {
    clearTimeout(swapTimer);
    swapping = false;
    setPlaying(false);
    if (playerReady) player.stopVideo();
    loadedId = "";
    closeWithAnimation(deck, () => opener?.focus({ preventScroll: true }));
  }

  marquee.querySelectorAll(".disc").forEach((disc) =>
    disc.addEventListener("click", () => {
      if (marquee.dataset.dragged === "1") return;
      open(Number(disc.dataset.index));
    }),
  );

  // Los discos pasan de uno en uno: avanzan, se paran en el centro y siguen.
  const track = marquee.querySelector(".disc-track");
  const discs = [...track.querySelectorAll(".disc")];
  let step = 0;
  let stepTimer = 0;
  let marqueeHover = false;
  let marqueeVisible = false;
  function place(index, animate = true) {
    step = index;
    track.classList.toggle("no-anim", !animate);
    const shift = discs[step].offsetLeft - discs[0].offsetLeft;
    track.style.setProperty("--shift", `${-shift}px`);
    discs.forEach((disc, i) => disc.classList.toggle("is-current", i === step));
    markFar(step);
  }
  // Los discos lejos de la pantalla se ocultan (no se ven) para ahorrar
  // memoria y trabajo, sobre todo en el móvil.
  function markFar(center) {
    discs.forEach((disc, i) =>
      disc.classList.toggle("is-far", !motion.matches && Math.abs(i - center) > 2),
    );
  }
  function advance() {
    place(step + 1);
    if (step >= albums.length) {
      // Al llegar a las copias, vuelve sin que se note al primer disco.
      setTimeout(() => {
        place(step - albums.length, false);
        void track.offsetWidth;
        track.classList.remove("no-anim");
      }, 1300);
    }
  }
  function scheduleSteps() {
    clearInterval(stepTimer);
    // Avanzan solos siempre que se vean; solo se paran con el tocadiscos
    // abierto o mientras se navega con el teclado.
    if (marqueeHover || !marqueeVisible || document.hidden || deck.open) return;
    stepTimer = setInterval(advance, 3000);
  }
  marquee.addEventListener("focusin", (event) => {
    const disc = event.target.closest(".disc");
    if (!disc || !disc.matches(":focus-visible")) return;
    place(discs.indexOf(disc));
    marqueeHover = true;
    scheduleSteps();
  });
  marquee.addEventListener("focusout", () => {
    marqueeHover = false;
    scheduleSteps();
  });
  deck.addEventListener("close", () => {
    marqueeHover = false;
    scheduleSteps();
  });
  document.addEventListener("visibilitychange", scheduleSteps);
  window.addEventListener("resize", () => place(step, false));
  new IntersectionObserver(([entry]) => {
    marqueeVisible = entry.isIntersecting;
    scheduleSteps();
  }, { threshold: 0.3 }).observe(marquee);
  // Arrastrar con el ratón, el dedo o el touchpad para pasar discos.
  const offsetOf = (i) => discs[i].offsetLeft - discs[0].offsetLeft;
  let drag = null;
  function settle(index) {
    const n = albums.length;
    track.classList.remove("no-anim");
    place(Math.max(0, Math.min(discs.length - 1, index)));
    if (step >= n) {
      setTimeout(() => {
        place(step - n, false);
        void track.offsetWidth;
        track.classList.remove("no-anim");
      }, 1300);
    }
    scheduleSteps();
  }
  marquee.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, base: 0, moved: false, id: event.pointerId };
    clearInterval(stepTimer);
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(event.clientY - drag.y) > Math.abs(dx)) {
        drag = null;
        scheduleSteps();
        return;
      }
      drag.moved = true;
      // Si estamos en los primeros, saltamos a su copia para poder ir hacia atrás.
      if (step < 2) place(step + albums.length, false);
      drag.base = offsetOf(step);
      marquee.classList.add("is-dragging");
      track.classList.add("no-anim");
    }
    const shift = Math.max(0, Math.min(offsetOf(discs.length - 1), drag.base - dx));
    track.style.setProperty("--shift", `${-shift}px`);
    // El disco más cercano al centro se marca como actual mientras arrastras.
    const near = discs.reduce(
      (best, _, i) => (Math.abs(offsetOf(i) - shift) < Math.abs(offsetOf(best) - shift) ? i : best),
      0,
    );
    discs.forEach((disc, i) => disc.classList.toggle("is-current", i === near));
    markFar(near);
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, x, base } = drag;
    drag = null;
    marquee.classList.remove("is-dragging");
    if (!moved) {
      scheduleSteps();
      return;
    }
    marquee.dataset.dragged = "1";
    setTimeout(() => (marquee.dataset.dragged = "0"), 0);
    const shift = base - (event.clientX - x);
    const gap = offsetOf(1);
    let index = Math.round(shift / gap);
    // Un gesto corto pero claro también pasa de disco.
    if (index === step && Math.abs(event.clientX - x) > gap * 0.15)
      index += event.clientX < x ? 1 : -1;
    settle(index);
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  marquee.addEventListener("dragstart", (event) => event.preventDefault());
  // Desplazamiento horizontal con dos dedos en el touchpad.
  let wheelAcc = 0;
  let wheelLock = 0;
  marquee.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now < wheelLock) return;
      wheelAcc += event.deltaX;
      if (Math.abs(wheelAcc) < 40) return;
      const dir = wheelAcc > 0 ? 1 : -1;
      wheelAcc = 0;
      wheelLock = now + 650;
      clearInterval(stepTimer);
      if (dir < 0 && step < 1) place(step + albums.length, false);
      void track.offsetWidth;
      settle(step + dir);
    },
    { passive: false },
  );
  place(0, false);
  sleeves.forEach((sleeve, i) =>
    sleeve.addEventListener("click", () => {
      if (i !== current) load(i);
    }),
  );
  power.addEventListener("click", () => setPlaying(!playing));
  pitch.addEventListener("input", () => {
    run();
    applyRate();
  });
  document
    .getElementById("deck-prev")
    .addEventListener("click", () => load(current - 1));
  document
    .getElementById("deck-next")
    .addEventListener("click", () => load(current + 1));
  document.getElementById("deck-close").addEventListener("click", close);
  deck.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  deck.addEventListener("click", (event) => {
    if (event.target === deck && clickedOutside(event, deck)) close();
  });
  deck.addEventListener("keydown", (event) => {
    if (event.target === pitch) return;
    if (event.key === "ArrowRight") load(current + 1);
    if (event.key === "ArrowLeft") load(current - 1);
    if (event.key === " " && event.target === deck) {
      event.preventDefault();
      setPlaying(!playing);
    }
  });
})();

(() => {
  // Filmmaking: tira de película en vertical. El fotograma del centro se
  // reproduce en silencio; al pulsarlo se abre con sonido.
  const strip = document.getElementById("film-strip");
  if (!strip) return;
  const frames = [...strip.querySelectorAll(".film-frame")];
  const tabs = [...document.querySelectorAll(".film-tab")];
  const bar = document.getElementById("film-progress");
  const count = document.getElementById("film-count");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const total = String(frames.length).padStart(2, "0");
  let active = -1;
  let visible = false;
  let frame = 0;
  let idle = 0;
  let drag = null;

  const pad = (n) => String(n).padStart(2, "0");
  // Posiciones en caché: se leen al cargar y al cambiar el tamaño.
  let centers = [];
  let widths = [];
  function measure() {
    centers = frames.map((el) => el.offsetLeft + el.offsetWidth / 2);
    widths = frames.map((el) => el.offsetWidth);
  }
  const center = (el) => {
    if (!centers.length) measure();
    return centers[frames.indexOf(el)];
  };
  function scrollToFrame(i, smooth = true) {
    const el = frames[(i + frames.length) % frames.length];
    strip.scrollTo({
      left: center(el) - strip.clientWidth / 2,
      behavior: smooth && !motion.matches ? "smooth" : "auto",
    });
  }
  function play(i) {
    frames.forEach((el, j) => {
      const video = el.querySelector("video");
      if (j === i && visible && !motion.matches) {
        if (!video.src) video.src = el.dataset.src;
        video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    });
  }
  function update() {
    frame = 0;
    if (!centers.length) measure();
    const mid = strip.scrollLeft + strip.clientWidth / 2;
    let best = 0;
    frames.forEach((el, i) => {
      const d = (centers[i] - mid) / widths[i];
      if (Math.abs(d) < Math.abs((centers[best] - mid) / widths[best])) best = i;
      const c = Math.max(-2.2, Math.min(2.2, d));
      el.style.setProperty("--d", c.toFixed(3));
      el.style.setProperty("--ad", Math.abs(c).toFixed(3));
    });
    const max = strip.scrollWidth - strip.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? (strip.scrollLeft / max).toFixed(3) : 0})`;
    if (best !== active) {
      active = best;
      frames.forEach((el, i) => el.classList.toggle("is-active", i === best));
      count.textContent = `${pad(best + 1)} / ${total}`;
      tabs.forEach((t) =>
        t.setAttribute("aria-pressed", String(t.dataset.cat === frames[best].dataset.cat)),
      );
      play(best);
    }
  }
  const queue = () => frame || (frame = requestAnimationFrame(update));
  strip.addEventListener("scroll", () => {
    idle = performance.now();
    queue();
  }, { passive: true });
  window.addEventListener("resize", () => {
    centers = [];
    queue();
  });

  // Código de tiempo del visor: solo corre mientras la tira se ve.
  let tcFrame = 0;
  function tc() {
    tcFrame = 0;
    const el = frames[active];
    if (!el || !visible) return;
    const t = el.querySelector("video").currentTime || 0;
    const f = Math.floor((t % 1) * 30);
    el.querySelector(".film-tc").textContent =
      `00:${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}:${pad(f)}`;
    tcFrame = requestAnimationFrame(tc);
  }

  // Arrastrar con el ratón (en táctil el desplazamiento es nativo).
  strip.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5 && !drag.moved) {
      drag.moved = true;
      strip.classList.add("is-dragging");
    }
    if (drag.moved) strip.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    strip.classList.remove("is-dragging");
    if (moved) {
      strip.dataset.dragged = "1";
      setTimeout(() => (strip.dataset.dragged = "0"), 0);
      scrollToFrame(active);
    }
  });

  document.getElementById("film-prev").addEventListener("click", () => scrollToFrame(active - 1));
  document.getElementById("film-next").addEventListener("click", () => scrollToFrame(active + 1));
  tabs.forEach((t) =>
    t.addEventListener("click", () =>
      scrollToFrame(frames.findIndex((el) => el.dataset.cat === t.dataset.cat)),
    ),
  );

  // Avanza solo cuando nadie está tocando la tira.
  setInterval(() => {
    if (!visible || motion.matches || dialog.open || drag) return;
    if (performance.now() - idle < 9000) return;
    if (strip.matches(":hover")) return;
    scrollToFrame(active + 1);
    idle = performance.now() - 2500;
  }, 7000);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play(visible ? active : -1);
    if (visible && !tcFrame) tcFrame = requestAnimationFrame(tc);
  }, { threshold: 0.35 }).observe(strip);

  // Visor a pantalla completa con sonido.
  const dialog = document.getElementById("film-dialog");
  const player = document.getElementById("film-player");
  let open = 0;
  function show(i) {
    open = (i + frames.length) % frames.length;
    const el = frames[open];
    document.getElementById("film-dialog-title").textContent = el.dataset.title;
    document.getElementById("film-dialog-sub").textContent = el.dataset.sub;
    document.getElementById("film-dcount").textContent = `${pad(open + 1)} / ${total}`;
    player.poster = el.querySelector("img").src;
    player.src = el.dataset.src;
    player.play().catch(() => {});
  }
  function close() {
    if (!dialog.open) return;
    player.pause();
    dialog.classList.add("is-closing");
    setTimeout(() => {
      dialog.classList.remove("is-closing");
      dialog.close();
    }, motion.matches ? 0 : 280);
  }
  frames.forEach((el, i) =>
    el.addEventListener("click", () => {
      if (strip.dataset.dragged === "1") return;
      if (i !== active) {
        scrollToFrame(i);
        return;
      }
      el.querySelector("video").pause();
      show(i);
      dialog.showModal();
    }),
  );
  document.getElementById("film-close").addEventListener("click", close);
  document.getElementById("film-dprev").addEventListener("click", () => show(open - 1));
  document.getElementById("film-dnext").addEventListener("click", () => show(open + 1));
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    scrollToFrame(open, false);
    play(active);
  });

  // Llegar con #coches-de-lujo o #promocionales.
  function fromHash() {
    const t = tabs.find((b) => "#" + b.id === location.hash);
    if (t) t.click();
  }
  window.addEventListener("hashchange", fromHash);
  requestAnimationFrame(() => {
    scrollToFrame(0, false);
    update();
    fromHash();
  });
})();

}
