/* ===== روابط واتساب (برسالة جاهزة) ===== */
const WA_LINK = "https://wa.me/201080872577?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C+%D8%B4%D9%81%D8%AA+%D8%A7%D9%84%D9%85%D9%88%D9%82%D8%B9+%D9%88%D8%B9%D8%A7%D9%8A%D8%B2+%D8%A3%D8%AA%D9%83%D9%84%D9%85+%D8%B9%D9%86+%D8%AA%D8%B5%D9%85%D9%8A%D9%85+%D9%84%D9%85%D8%AD%D9%84%D9%8A.";
document.querySelectorAll("a.wa, #nav-wa").forEach(a => { a.href = WA_LINK; a.target = "_blank"; a.rel = "noopener"; });

/* ===== الهيدر ===== */
const nav = document.getElementById("nav");
const burger = document.getElementById("burger");
burger?.addEventListener("click", () => nav.classList.toggle("open"));
document.querySelectorAll(".links a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
const onScroll = () => nav.classList.toggle("on", window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ===== المعرض ===== */
const grid = document.getElementById("grid");
const CATS = { brand: "شعارات وهوية", ad: "إعلانات", poster: "بوسترات وفعاليات" };
let shown = WORKS.slice();
let current = 0;

function render(filter = "all") {
  shown = filter === "all" ? WORKS.slice() : WORKS.filter(w => w.cat === filter);
  grid.innerHTML = shown.map((w, i) => `
    <button class="item reveal" data-i="${i}" aria-label="افتح ${w.t}">
      <img src="${w.img}" alt="${w.t}" width="${w.w}" height="${w.h}" style="aspect-ratio:${w.w}/${w.h}" decoding="async">
      <span class="item-cap"><b>${w.t}</b><span>${CATS[w.cat] || ""}</span></span>
    </button>`).join("");
  observeReveal();
}

document.getElementById("filters")?.addEventListener("click", e => {
  const b = e.target.closest(".chip-btn");
  if (!b) return;
  document.querySelectorAll(".chip-btn").forEach(x => x.classList.toggle("is-on", x === b));
  render(b.dataset.filter);
});

/* ===== لايت بوكس ===== */
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbCap = document.getElementById("lb-cap");

function openLb(i) {
  if (!shown.length) return;
  current = (i + shown.length) % shown.length;
  const w = shown[current];
  lbImg.src = w.img;
  lbImg.alt = w.t;
  lbCap.textContent = `${w.t} · ${w.c}`;
  lb.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeLb() {
  lb.hidden = true;
  document.body.style.overflow = "";
}
grid?.addEventListener("click", e => {
  const item = e.target.closest(".item");
  if (item) openLb(Number(item.dataset.i));
});
document.getElementById("lb-close")?.addEventListener("click", closeLb);
document.getElementById("lb-prev")?.addEventListener("click", () => openLb(current - 1));
document.getElementById("lb-next")?.addEventListener("click", () => openLb(current + 1));
lb?.addEventListener("click", e => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") openLb(current + 1);
  if (e.key === "ArrowRight") openLb(current - 1);
});

/* ===== الريل ===== */
const video = document.getElementById("reel-video");
const reelFrame = video?.closest(".reel-frame");
function startReel(){
  if (!video) return;
  video.muted = false;
  video.controls = true;
  const p = video.play();
  if (p && p.catch) p.catch(() => { video.controls = true; });
}
document.getElementById("reel-play")?.addEventListener("click", startReel);
video?.addEventListener("click", () => { if (video.paused) startReel(); });
video?.addEventListener("play", () => reelFrame.classList.add("playing"));
video?.addEventListener("pause", () => reelFrame.classList.remove("playing"));
video?.addEventListener("ended", () => { reelFrame.classList.remove("playing"); video.controls = false; });

/* ===== حركة عند التمرير ===== */
let io;
function observeReveal() {
  const vh = window.innerHeight || 800;
  document.querySelectorAll(".reveal:not(.in)").forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < vh && r.bottom > -vh) el.classList.add("in");
  });
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
    return;
  }
  io = io || new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal:not(.in)").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 8) * 45}ms`;
    io.observe(el);
  });
}

document.querySelectorAll(".section .sec-title, .svc-card, .steps li, details, .cta-in > *").forEach(el => {
  el.classList.add("reveal");
});

render();
observeReveal();
