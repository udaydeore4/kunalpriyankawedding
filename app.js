/* ==========================================================
   Kunal & Priyanka — Royal Paramparik & Floral Motion Engine
   ========================================================== */

const SHUBH_MUHURAT = new Date("2026-12-25T18:38:00+05:30").getTime();
let currentLang = "en";
let isOpened = false;
let reelActive = false;
let reelRaf = null;
let toastTimer = null;

/* ----------------------------------------------------------
   1. MANDALA WATERMARKS & SEAL ORNAMENTS
   ---------------------------------------------------------- */
function buildMandalaSvg() {
  let rings = "";
  for (let i = 0; i < 16; i++) {
    rings += `<path d="M160,26 Q172,56 160,82 Q148,56 160,26 Z" fill="none" stroke="#B88420" stroke-width="1" transform="rotate(${i * 22.5} 160 160)"/>`;
  }
  return `
    <circle cx="160" cy="160" r="146" fill="none" stroke="#8E1B24" stroke-width="1.1" stroke-dasharray="4 6"/>
    <circle cx="160" cy="160" r="120" fill="none" stroke="#B88420" stroke-width="1"/>
    <circle cx="160" cy="160" r="78" fill="none" stroke="#E68A00" stroke-width="0.9" stroke-dasharray="3 4"/>
    ${rings}
  `;
}

function hydrateDecor() {
  const triGroup = document.getElementById("sealTriangles");
  if (triGroup) {
    let t = "";
    for (let i = 0; i < 12; i++) {
      t += `<polygon points="90,8 95,18 85,18" transform="rotate(${i * 30} 90 90)"/>`;
    }
    triGroup.innerHTML = t;
  }

  const mL = document.getElementById("coupleMandalaLeft");
  const mR = document.getElementById("coupleMandalaRight");
  const mE = document.getElementById("eventsMandalaLeft");
  if (mL) mL.innerHTML = buildMandalaSvg();
  if (mR) mR.innerHTML = buildMandalaSvg();
  if (mE) mE.innerHTML = buildMandalaSvg();

  const buildDhol = (flip) => `
    <svg width="58" height="44" viewBox="-42 -28 84 56" aria-hidden="true">
      <g transform="scale(${flip ? -0.78 : 0.78}, 0.78)">
        <g transform="rotate(-24)">
          <polygon points="-32,-3 26,-6 38,-13 38,13 26,6 -32,3" fill="rgba(230,138,0,0.16)" stroke="#8E1B24" stroke-width="1.3"/>
          <circle cx="-34" cy="0" r="2.2" fill="#B88420"/>
        </g>
        <g transform="rotate(14) translate(0,6)">
          <path d="M-22,-13 Q0,-17 22,-13 L22,13 Q0,17 -22,13 Z" fill="#FFFDF8" stroke="#8E1B24" stroke-width="1.5"/>
          <path d="M-19,-11 L-12,11 L-4,-12 L4,12 L12,-11 L19,11" fill="none" stroke="#B88420" stroke-width="1.1"/>
          <ellipse cx="-22" cy="0" rx="5" ry="13" fill="rgba(230,138,0,0.22)" stroke="#8E1B24" stroke-width="1.4"/>
          <ellipse cx="22" cy="0" rx="5" ry="13" fill="rgba(230,138,0,0.22)" stroke="#8E1B24" stroke-width="1.4"/>
        </g>
      </g>
    </svg>`;
  const fL = document.getElementById("footerDholLeft");
  const fR = document.getElementById("footerDholRight");
  const fLotus = document.getElementById("footerLotus");
  if (fL) fL.innerHTML = buildDhol(false);
  if (fR) fR.innerHTML = buildDhol(true);
  if (fLotus) {
    let lp = "";
    for (let i = 0; i < 12; i++) {
      lp += `<path d="M0,-17 Q3,-11 0,-7 Q-3,-11 0,-17 Z" fill="rgba(142,27,36,0.16)" stroke="#B88420" stroke-width="0.9" transform="rotate(${i * 30})"/>`;
    }
    fLotus.innerHTML = `<svg width="38" height="38" viewBox="-20 -20 40 40" aria-hidden="true">${lp}<circle cx="0" cy="0" r="4" fill="#8E1B24"/></svg>`;
  }
}

/* ----------------------------------------------------------
   2. INTRO SPLIT-CURTAIN UNVEIL & REPLAY
   ---------------------------------------------------------- */
const introCurtain = document.getElementById("intro-curtain");
const openNimantranBtn = document.getElementById("open-nimantran-btn");
const sealOpenBtn = document.getElementById("seal-open-btn");
const replayIntroBtn = document.getElementById("replay-intro-btn");

function openShubhNimantran() {
  if (isOpened) return;
  isOpened = true;
  burstPetals(window.innerWidth / 2, window.innerHeight / 2, 46);
  introCurtain.classList.add("opening");

  setTimeout(() => {
    document.body.classList.remove("locked");
    document.body.classList.add("revealed");
  }, 360);

  setTimeout(() => {
    introCurtain.classList.add("opened");
  }, 960);
}

function replayIntro() {
  stopReel(false);
  isOpened = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.classList.remove("revealed");
  document.body.classList.add("locked");
  introCurtain.classList.remove("opened", "opening");
}

openNimantranBtn.addEventListener("click", openShubhNimantran);
sealOpenBtn.addEventListener("click", openShubhNimantran);
replayIntroBtn.addEventListener("click", replayIntro);

/* ----------------------------------------------------------
   3. BILINGUAL SWITCHER (EN / मराठी — ALWAYS KUNAL FIRST)
   ---------------------------------------------------------- */
const langBtn = document.getElementById("lang-toggle-btn");
const langBtnText = document.getElementById("lang-btn-text");

function applyLang(lang) {
  currentLang = lang;
  document.documentElement.classList.toggle("lang-mr", lang === "mr");
  document.documentElement.lang = lang === "mr" ? "mr" : "en";
  langBtnText.textContent = lang === "mr" ? "English" : "मराठी";
  document.title = lang === "mr"
    ? "कुणाल व प्रियंका — शुभविवाह निमंत्रण"
    : "Kunal & Priyanka — Shubh Vivah Invitation";

  document.querySelectorAll("[data-en][data-mr]").forEach((el) => {
    el.textContent = lang === "mr" ? el.dataset.mr : el.dataset.en;
  });

  document.getElementById("reel-btn-text").textContent = currentLang === "mr"
    ? (reelActive ? "थांबवा" : "रील पहा")
    : (reelActive ? "Pause Reel" : "Play Reel");

  updateCountdown();
  if (typeof updateCalendarLinks === "function") updateCalendarLinks();
  if (typeof updateGalleryStatus === "function") updateGalleryStatus();
}

langBtn.addEventListener("click", () => {
  applyLang(currentLang === "en" ? "mr" : "en");
});

/* ----------------------------------------------------------
   4. SCROLL PROGRESS BAR, REVEAL OBSERVER & PLAY REEL
   ---------------------------------------------------------- */
const scrollProgress = document.getElementById("scroll-progress");
const reelBtn = document.getElementById("reel-toggle-btn");
const toastBox = document.getElementById("toast-box");

function showToast(msg) {
  toastBox.textContent = msg;
  toastBox.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("show"), 2600);
}

function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
  scrollProgress.style.width = `${pct.toFixed(1)}%`;
}

let scrollTick = false;
window.addEventListener("scroll", () => {
  if (!scrollTick) {
    scrollTick = true;
    requestAnimationFrame(() => {
      updateScrollProgress();
      scrollTick = false;
    });
  }
}, { passive: true });

function stopReel(notify = false) {
  reelActive = false;
  if (reelRaf) cancelAnimationFrame(reelRaf);
  reelRaf = null;
  document.getElementById("reel-btn-text").textContent = currentLang === "mr" ? "रील पहा" : "Play Reel";
  if (notify) {
    showToast(currentLang === "mr" ? "मोशन रील पूर्ण झाली" : "Motion Reel complete");
  }
}

function stepReel() {
  if (!reelActive) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (window.scrollY >= maxScroll - 2) {
    stopReel(true);
    return;
  }
  window.scrollBy({ top: 1.8, behavior: "instant" });
  reelRaf = requestAnimationFrame(stepReel);
}

reelBtn.addEventListener("click", () => {
  if (reelActive) {
    stopReel(false);
    return;
  }
  reelActive = true;
  document.getElementById("reel-btn-text").textContent = currentLang === "mr" ? "थांबवा" : "Pause Reel";
  showToast(currentLang === "mr" ? "मोशन रील सुरू — थांबवण्यासाठी स्क्रोल करा" : "Motion Reel started — scroll anytime to pause");
  stepReel();
});

window.addEventListener("wheel", () => { if (reelActive) stopReel(false); }, { passive: true });
window.addEventListener("touchmove", () => { if (reelActive) stopReel(false); }, { passive: true });

/* Reveal Observer */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, { threshold: 0.04 });

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (target) target.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  });
});

/* ----------------------------------------------------------
   5. SECTION 2: 3D CARD TILT, PORTRAIT PREVIEW & PETAL BURST
   ---------------------------------------------------------- */
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    if (window.innerWidth < 768) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    const rx = (0.5 - y) * 7;
    const ry = (x - 0.5) * 7;
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

function bindPortraitInput(inputId, imgId, placeholderId, nameLabel) {
  const input = document.getElementById(inputId);
  const img = document.getElementById(imgId);
  const placeholder = document.getElementById(placeholderId);
  if (!input || !img || !placeholder) return;

  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    img.src = url;
    img.hidden = false;
    placeholder.style.display = "none";
    showToast(currentLang === "mr" ? `${nameLabel} फोटो लोड केला` : `${nameLabel} portrait updated`);
  });
}

bindPortraitInput("groomPhotoInput", "groomPreviewImg", "groomPlaceholder", "Kunal");
bindPortraitInput("bridePhotoInput", "bridePreviewImg", "bridePlaceholder", "Priyanka");

const coupleHeartBtn = document.getElementById("coupleHeartBtn");
if (coupleHeartBtn) {
  coupleHeartBtn.addEventListener("click", (e) => {
    const rect = coupleHeartBtn.getBoundingClientRect();
    burstPetals(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
    showToast(currentLang === "mr" ? "कुणाल व प्रियंका — शुभमंगल!" : "Blessings & joy for Kunal & Priyanka!");
  });
}

/* ----------------------------------------------------------
   5B. SECTION 3: PRE-WEDDING JHAROKHA GALLERY & LIGHTBOX
   ---------------------------------------------------------- */
const galleryPhotos = [null, null, null, null];
const GALLERY_CAPTIONS = [
  { en: "THE BEGINNING • Pre-Wedding Portrait I", mr: "सुंदर सुरुवात • प्री-वेडिंग छायाचित्र १" },
  { en: "FOREVER STARTS HERE • Pre-Wedding Portrait II", mr: "कायमची साथ • प्री-वेडिंग छायाचित्र २" },
  { en: "WRITTEN IN THE STARS • Pre-Wedding Portrait III", mr: "जन्मोजन्मीची गाठ • प्री-वेडिंग छायाचित्र ३" },
  { en: "TWO HEARTS, ONE SOUL • Pre-Wedding Portrait IV", mr: "दोन मने, एक जीव • प्री-वेडिंग छायाचित्र ४" }
];
let activeLightboxIdx = -1;

const galleryStatusText = document.getElementById("galleryStatusText");
const openFirstLightboxBtn = document.getElementById("openFirstLightboxBtn");
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

function toLocaleDigit(n) {
  return currentLang === "mr" ? String(n).replace(/\d/g, (d) => MR_DIGITS[Number(d)]) : String(n);
}

function updateGalleryStatus() {
  const count = galleryPhotos.filter(Boolean).length;
  if (galleryStatusText) {
    galleryStatusText.textContent = currentLang === "mr"
      ? `${toLocaleDigit(count)} / ४ फोटो जोडले`
      : `${count} / 4 Couple Photos Added`;
  }
  if (openFirstLightboxBtn) {
    openFirstLightboxBtn.disabled = count === 0;
  }
}

function openLightbox(slotIdx) {
  if (!galleryPhotos[slotIdx]) return;
  activeLightboxIdx = slotIdx;
  lightboxImg.src = galleryPhotos[slotIdx];
  lightboxCaption.textContent = currentLang === "mr"
    ? GALLERY_CAPTIONS[slotIdx].mr
    : GALLERY_CAPTIONS[slotIdx].en;
  galleryLightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  galleryLightbox.hidden = true;
  document.body.style.overflow = "";
}

function stepLightbox(dir) {
  const filled = galleryPhotos.map((u, idx) => (u ? idx : -1)).filter((idx) => idx !== -1);
  if (!filled.length) return;
  const curPos = filled.indexOf(activeLightboxIdx);
  const nextPos = (curPos + dir + filled.length) % filled.length;
  openLightbox(filled[nextPos]);
}

[0, 1, 2, 3].forEach((idx) => {
  const input = document.getElementById(`galleryInput${idx}`);
  const img = document.getElementById(`galleryImg${idx}`);
  const empty = document.getElementById(`galleryEmpty${idx}`);
  const zoomBtn = document.querySelector(`.zoom-trigger[data-slot="${idx}"]`);
  const uploadLbl = document.querySelector(`label[for="galleryInput${idx}"] span`);

  if (input) {
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      galleryPhotos[idx] = url;
      img.src = url;
      img.hidden = false;
      empty.style.display = "none";
      if (zoomBtn) zoomBtn.hidden = false;
      if (uploadLbl) {
        uploadLbl.dataset.en = "Change Photo";
        uploadLbl.dataset.mr = "फोटो बदला";
        uploadLbl.textContent = currentLang === "mr" ? "फोटो बदला" : "Change Photo";
      }
      updateGalleryStatus();
      showToast(currentLang === "mr" ? `फ्रेम ${toLocaleDigit(idx + 1)} अपडेट झाली` : `Frame 0${idx + 1} updated`);
    });
  }

  if (img) img.addEventListener("click", () => openLightbox(idx));
  if (zoomBtn) zoomBtn.addEventListener("click", () => openLightbox(idx));
});

if (openFirstLightboxBtn) {
  openFirstLightboxBtn.addEventListener("click", () => {
    const first = galleryPhotos.findIndex(Boolean);
    if (first !== -1) openLightbox(first);
  });
}

document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
document.getElementById("lightboxPrev").addEventListener("click", () => stepLightbox(-1));
document.getElementById("lightboxNext").addEventListener("click", () => stepLightbox(1));
galleryLightbox.addEventListener("click", (e) => { if (e.target === galleryLightbox) closeLightbox(); });
window.addEventListener("keydown", (e) => {
  if (galleryLightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") stepLightbox(-1);
  if (e.key === "ArrowRight") stepLightbox(1);
});

/* ----------------------------------------------------------
   5C. SECTION 4: CELEBRATIONS FILTER TABS & ICS CALENDAR
   ---------------------------------------------------------- */
const eventsGrid = document.getElementById("eventsGrid");
const eventTabs = document.querySelectorAll(".event-tab");
const eventCards = document.querySelectorAll(".event-card");

eventTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;
    eventTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });

    let visibleCount = 0;
    eventCards.forEach((card) => {
      const match = filter === "all" || card.dataset.day === filter;
      card.hidden = !match;
      if (match) {
        visibleCount++;
        card.classList.add("visible");
      }
    });
    if (eventsGrid) {
      eventsGrid.classList.toggle("single-filtered", visibleCount === 1);
    }
  });
});

const CALENDAR_EVENTS = {
  haldi: {
    start: "20261224T170000",
    end: "20261224T220000",
    en: {
      summary: "Kunal & Priyanka - Haldi & Sangeet",
      location: "Geeta Lawns & Resort, Near D.N. Patil Petrol Pump, At Gangapur, Nashik, Maharashtra",
      desc: "Haldi & Sangeet Ceremony for Kunal & Priyanka (5:00 PM onwards) at Geeta Lawns & Resort, Gangapur, Nashik."
    },
    mr: {
      summary: "कुणाल व प्रियंका - हळद व संगीत",
      location: "गीता लॉन्स अँड रिसॉर्ट, डी. एन. पाटील पेट्रोल पंपाजवळ, गंगापूर, नाशिक",
      desc: "कुणाल व प्रियंका यांचा हळद व संगीत सोहळा (सायं. ५:०० वाजल्यापासून) — गीता लॉन्स अँड रिसॉर्ट, गंगापूर, नाशिक."
    }
  },
  vivah: {
    start: "20261225T183800",
    end: "20261225T223800",
    en: {
      summary: "Kunal & Priyanka - Shubh Vivah (Muhurat 6:38 PM)",
      location: "Geeta Lawns & Resort, Near D.N. Patil Petrol Pump, At Gangapur, Nashik, Maharashtra",
      desc: "Shubh Vivah Ceremony of Kunal & Priyanka (Shubh Muhurat: 6:38 PM) at Geeta Lawns & Resort, Gangapur, Nashik."
    },
    mr: {
      summary: "कुणाल व प्रियंका - शुभविवाह (मुहूर्त सायं. ६:३८ वा.)",
      location: "गीता लॉन्स अँड रिसॉर्ट, डी. एन. पाटील पेट्रोल पंपाजवळ, गंगापूर, नाशिक",
      desc: "कुणाल व प्रियंका यांचा शुभविवाह सोहळा (शुभमुहूर्त : सायं. ६:३८ वा.) — गीता लॉन्स अँड रिसॉर्ट, गंगापूर, नाशिक."
    }
  }
};

function buildGoogleCalendarUrl(ev, lang) {
  const copy = ev[lang] || ev.en;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: copy.summary,
    dates: `${ev.start}/${ev.end}`,
    ctz: "Asia/Kolkata",
    location: copy.location,
    details: copy.desc
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function updateCalendarLinks() {
  document.querySelectorAll(".event-cal-btn").forEach((btn) => {
    const ev = CALENDAR_EVENTS[btn.dataset.cal];
    if (!ev) return;
    btn.setAttribute("href", buildGoogleCalendarUrl(ev, currentLang));
  });
}

document.querySelectorAll(".event-cal-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const ev = CALENDAR_EVENTS[btn.dataset.cal];
    if (!ev) return;
    btn.setAttribute("href", buildGoogleCalendarUrl(ev, currentLang));
    showToast(currentLang === "mr" ? "गुगल कॅलेंडर उघडत आहे..." : "Opening calendar to save event...");
  });
});

updateCalendarLinks();

/* ----------------------------------------------------------
   5D. SECTION 5: COPY VENUE ADDRESS & FOOTER REPLAY
   ---------------------------------------------------------- */
const copyAddressBtn = document.getElementById("copyAddressBtn");
if (copyAddressBtn) {
  copyAddressBtn.addEventListener("click", async () => {
    const addr = currentLang === "mr"
      ? "गीता लॉन्स अँड रिसॉर्ट, डी. एन. पाटील पेट्रोल पंपाजवळ, गंगापूर, नाशिक"
      : "Geeta Lawns & Resort, Near D.N. Patil Petrol Pump, At Gangapur, Nashik, Maharashtra";
    try {
      await navigator.clipboard.writeText(addr);
      showToast(currentLang === "mr" ? "पत्ता कॉपी केला आहे" : "Venue address copied to clipboard");
    } catch {
      showToast(addr);
    }
  });
}

const footerReplayBtn = document.getElementById("footerReplayBtn");
if (footerReplayBtn) {
  footerReplayBtn.addEventListener("click", replayIntro);
}

/* ----------------------------------------------------------
   6. LIVE COUNTDOWN TIMER (25 DEC 2026 • 6:38 PM IST)
   ---------------------------------------------------------- */
const MR_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
function formatNum(n) {
  const s = String(n).padStart(2, "0");
  return currentLang === "mr" ? s.replace(/\d/g, (d) => MR_DIGITS[Number(d)]) : s;
}

function updateCountdown() {
  const diff = Math.max(0, SHUBH_MUHURAT - Date.now());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById("cd-days").textContent = formatNum(d);
  document.getElementById("cd-hours").textContent = formatNum(h);
  document.getElementById("cd-mins").textContent = formatNum(m);
  document.getElementById("cd-secs").textContent = formatNum(s);
}

/* ----------------------------------------------------------
   7. LIGHTWEIGHT 60FPS CANVAS PETALS (ZERO DOM THRASH)
   ---------------------------------------------------------- */
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
const PETAL_COLORS = [
  "rgba(230, 138, 0, 0.52)",
  "rgba(142, 27, 36, 0.4)",
  "rgba(31, 92, 54, 0.3)",
  "rgba(244, 198, 92, 0.54)"
];
const petals = [];
let particleRaf = null;
let lastTrail = 0;

window.addEventListener("pointermove", (e) => {
  const now = performance.now();
  if (now - lastTrail < 85 || petals.length > 36) return;
  lastTrail = now;
  petals.push({
    x: e.clientX,
    y: e.clientY,
    vx: (Math.random() - 0.5) * 0.9,
    vy: -0.6 - Math.random() * 0.7,
    size: 3.5 + Math.random() * 2,
    rot: 0,
    vRot: 0,
    life: 0.9,
    isSpark: true,
    color: "rgba(244, 198, 92, 0.8)"
  });
}, { passive: true });

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function makePetal(x, y, burst = false) {
  return {
    x: x ?? Math.random() * window.innerWidth,
    y: y ?? Math.random() * window.innerHeight,
    vx: burst ? (Math.random() - 0.5) * 5.5 : (Math.random() - 0.5) * 0.4,
    vy: burst ? (Math.random() - 0.65) * 4.5 : 0.55 + Math.random() * 0.65,
    size: 4.5 + Math.random() * 4.5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.025,
    life: burst ? 1 : Infinity,
    isSpark: false,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
  };
}

function burstPetals(x, y, n = 24) {
  for (let i = 0; i < n; i++) petals.push(makePetal(x, y, true));
}

function renderParticles() {
  if (document.hidden) {
    particleRaf = null;
    return;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vRot;

    if (p.life !== Infinity) {
      if (!p.isSpark) p.vy += 0.08;
      p.life -= p.isSpark ? 0.032 : 0.018;
      if (p.life <= 0) { petals.splice(i, 1); continue; }
    } else if (p.y > canvas.height + 16) {
      p.y = -14;
      p.x = Math.random() * canvas.width;
    }

    ctx.save();
    ctx.globalAlpha = p.life === Infinity ? 1 : p.life;
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    if (p.isSpark) {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  particleRaf = requestAnimationFrame(renderParticles);
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !particleRaf) {
    particleRaf = requestAnimationFrame(renderParticles);
  }
});

/* Boot */
hydrateDecor();
resizeCanvas();
const initialCount = window.innerWidth < 768 ? 10 : 14;
for (let i = 0; i < initialCount; i++) petals.push(makePetal());
particleRaf = requestAnimationFrame(renderParticles);
updateCountdown();
setInterval(updateCountdown, 1000);
updateScrollProgress();
window.addEventListener("resize", resizeCanvas);
