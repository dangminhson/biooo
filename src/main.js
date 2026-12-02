import { PROFILE } from "./profile.config.js";
import {
  MainScrubScene,
  PillarsHelixScene,
  WorkflowDeviceScene,
  FooterEmblemScene,
} from "./scene3d.js";
import { initArcade } from "./arcade.js";

const $ = (id) => document.getElementById(id);

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function bandAlpha(p, fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd) {
  if (p < fadeInStart || p > fadeOutEnd) return 0;
  if (p < fadeInEnd) return (p - fadeInStart) / (fadeInEnd - fadeInStart);
  if (p > fadeOutStart) return 1 - (p - fadeOutStart) / (fadeOutEnd - fadeOutStart);
  return 1;
}

/* ==========================================================================
   1. ĐỔ DỮ LIỆU TIẾNG VIỆT TỪ PROFILE CONFIG
   ========================================================================== */
function hydrateProfile() {
  $("brandName").textContent = PROFILE.brand.name;
  $("heroTitle").textContent = PROFILE.hero.title;
  $("heroSubtitle").textContent = PROFILE.hero.subtitle;
  $("heroRoleTag").textContent = PROFILE.hero.roleTag;
  $("heroChips").innerHTML = PROFILE.hero.chips
    .map((c) => `<span class="hero-chip">${c}</span>`)
    .join("");

  $("introHeadline").textContent = PROFILE.intro.headline;
  $("introSub").textContent = PROFILE.intro.sub;

  $("whatIDoLabel").textContent = PROFILE.whatIDo.label;
  $("whatIDoStatement").textContent = PROFILE.whatIDo.statement;
  $("metricsList").innerHTML = PROFILE.whatIDo.metrics
    .map(
      (m) => `
      <div class="metric-row">
        <span class="metric-label">${m.label}</span>
        <span class="metric-val">${m.value}</span>
      </div>`
    )
    .join("");

  $("artifactTitle").textContent = PROFILE.artifact.title;
  $("artifactDesc").textContent = PROFILE.artifact.desc;
  $("artifactMeta").innerHTML = PROFILE.artifact.meta
    .map(
      (m) => `
      <div class="meta-block">
        <div class="meta-block-label">${m.label}</div>
        <div class="meta-block-value">${m.value}</div>
      </div>`
    )
    .join("");

  $("philosophyStatements").innerHTML = PROFILE.philosophy
    .map(
      (item, i) => `
      <div class="philosophy-item ${i === 0 ? "active" : ""}" data-idx="${i}">
        <span class="philosophy-kicker">${item.kicker}</span>
        <p class="philosophy-text">${item.text}</p>
      </div>`
    )
    .join("");

  $("breatherTitle").textContent = PROFILE.breather.title;
  $("breatherSub").textContent = PROFILE.breather.sub;
  $("breatherPills").innerHTML = PROFILE.breather.pills
    .map((p) => `<span class="breather-pill">${p}</span>`)
    .join("");

  $("pillarTabs").innerHTML = PROFILE.pillars
    .map(
      (p, i) => `
      <button class="pillar-tab-btn ${i === 0 ? "active" : ""}" data-pillar-idx="${i}" role="tab">
        ${p.tab}
      </button>`
    )
    .join("");

  $("bridgeKicker").textContent = PROFILE.bridge.kicker;
  $("bridgeHeadline").textContent = PROFILE.bridge.headline;
  $("lensRefractText").textContent = PROFILE.bridge.lensWord;

  $("workflowTitle").textContent = PROFILE.workflow.title;
  $("workflowDesc").textContent = PROFILE.workflow.desc;
  $("workflowPhases").innerHTML = PROFILE.workflow.phases
    .map(
      (phase, idx) => `
      <article class="workflow-phase-block ${idx === 0 ? "active" : ""}" data-phase-idx="${idx}" data-phase-name="${phase.name}">
        <div class="phase-head">
          <div class="phase-diamond"><span>${phase.num}</span></div>
          <h3 class="phase-name">${phase.name}</h3>
        </div>
        <div class="phase-steps">
          ${phase.items
            .map(
              (s) => `
            <div class="phase-step-item">
              <span class="step-code">${s.code}</span>
              <span>${s.text}</span>
            </div>`
            )
            .join("")}
        </div>
      </article>`
    )
    .join("");

  $("worksTitle").textContent = PROFILE.works.title;
  $("worksSub").textContent = PROFILE.works.sub;
  $("worksTableBody").innerHTML = PROFILE.works.items
    .map(
      (w, idx) => `
      <tr class="works-row" data-work-idx="${idx}">
        <td class="works-project-name">${w.project}</td>
        <td>${w.domain}</td>
        <td>${w.role}</td>
        <td><span class="status-pill">${w.status}</span></td>
        <td>${w.year}</td>
        <td>
          <button class="row-read-btn" type="button" data-work-idx="${idx}">
            <span>Chi tiết</span>
            <span class="four-dot-icon" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          </button>
        </td>
      </tr>`
    )
    .join("");

  // Cửa sổ Live Web khác
  $("liveWindowEyebrow").textContent = PROFILE.liveWindow.eyebrow;
  $("liveWindowTitle").textContent = PROFILE.liveWindow.title;
  $("liveWindowDesc").textContent = PROFILE.liveWindow.desc;
  $("liveWindowUrl").textContent = PROFILE.liveWindow.url;

  // Góc giải trí Arcade
  $("arcadeEyebrow").textContent = PROFILE.arcade.eyebrow;
  $("arcadeTitle").textContent = PROFILE.arcade.title;
  $("arcadeDesc").textContent = PROFILE.arcade.desc;

  // Chân dung Đặng Minh Sơn (solo)
  $("portraitAvatar").src = PROFILE.portrait.avatar;
  $("portraitCaption").textContent = PROFILE.portrait.avatarCaption;
  $("portraitEyebrow").textContent = PROFILE.portrait.eyebrow;
  $("portraitTitle").textContent = PROFILE.portrait.title;
  $("portraitBio").textContent = PROFILE.portrait.bio;
  $("traitsGrid").innerHTML = PROFILE.portrait.traits
    .map(
      (t) => `
      <article class="trait-card">
        <span class="trait-tag">${t.tag}</span>
        <h3 class="trait-title">${t.title}</h3>
        <p class="trait-desc">${t.desc}</p>
      </article>`
    )
    .join("");

  // Ghi chú
  $("notesTrack").innerHTML = PROFILE.notes
    .map(
      (n) => `
      <article class="note-card" data-theme="${n.theme}">
        <div class="note-meta">
          <span>${n.date}</span>
          <span>• ${n.tag}</span>
        </div>
        <div>
          <h3 class="note-title">${n.title}</h3>
          <p class="note-excerpt">${n.excerpt}</p>
        </div>
      </article>`
    )
    .join("");

  // Kỷ niệm tập thể lớp TIN K119 CVA
  $("classEyebrow").textContent = PROFILE.classSection.eyebrow;
  $("classTitle").textContent = PROFILE.classSection.title;
  $("classSubtitle").textContent = PROFILE.classSection.subtitle;

  $("classDeck").innerHTML = PROFILE.classSection.slides
    .map(
      (s, i) => `
      <div class="class-photo-card" data-slide-idx="${i}">
        <img src="${s.image}" alt="${s.title}" loading="lazy" />
        <span class="class-photo-badge">${s.code} · ${s.tag}</span>
      </div>`
    )
    .join("");

  $("classThumbNav").innerHTML = PROFILE.classSection.slides
    .map(
      (s, i) => `
      <button class="class-dot-btn ${i === 0 ? "active" : ""}" data-slide-idx="${i}" type="button">
        Ảnh 0${i + 1}
      </button>`
    )
    .join("");

  // CTA & Footer
  $("ctaTitle").textContent = PROFILE.cta.title;
  $("ctaSub").textContent = PROFILE.cta.sub;
  $("ctaEmailBtn").href = `mailto:${PROFILE.brand.email}`;
  $("footerLocation").textContent = PROFILE.brand.location;
  $("footerAvailability").textContent = PROFILE.brand.availability;
  $("footerCopyright").textContent = PROFILE.brand.copyright;
  $("footerSocials").innerHTML = PROFILE.socials
    .map((s) => `<li><a href="${s.url}" target="_blank" rel="noreferrer">${s.label}</a></li>`)
    .join("");
}

/* ==========================================================================
   2. KHỞI TẠO TƯƠNG TÁC & CÁC CẢNH 3D
   ========================================================================== */
function initApp() {
  hydrateProfile();

  const mainScene = new MainScrubScene($("main3dCanvas"));
  const pillarsScene = new PillarsHelixScene($("pillars3dCanvas"));
  const workflowScene = new WorkflowDeviceScene($("workflow3dCanvas"));
  const footerScene = new FooterEmblemScene($("footer3dCanvas"));

  const visibilityMap = [
    { el: $("hero"), scene: mainScene },
    { el: $("pillars"), scene: pillarsScene },
    { el: $("workflow"), scene: workflowScene },
    { el: document.querySelector("footer"), scene: footerScene },
  ];

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const match = visibilityMap.find((v) => v.el === entry.target);
        if (match) match.scene.isVisible = entry.isIntersecting;
      }
    },
    { rootMargin: "200px 0px" }
  );
  visibilityMap.forEach((v) => v.el && io.observe(v.el));

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    mainScene.setMouse(nx, ny);
  });

  window.addEventListener("resize", () => {
    mainScene.resize();
    pillarsScene.resize();
    workflowScene.resize();
    footerScene.resize();
  });

  // Bản sắc 4 tab
  let activePillarIdx = -1;
  function setActivePillar(idx) {
    if (idx === activePillarIdx) return;
    activePillarIdx = idx;
    const pillar = PROFILE.pillars[idx];
    $("pillarHeading").textContent = pillar.title;
    $("pillarBody").textContent = pillar.body;

    document.querySelectorAll(".pillar-tab-btn").forEach((btn, i) => {
      btn.classList.toggle("active", i === idx);
    });

    $("pillarCards").innerHTML = pillar.cards
      .map(
        (c) => `
        <div class="pillar-kpi-card">
          <div class="kpi-value">${c.kpi}</div>
          <div class="kpi-label">${c.label}</div>
        </div>`
      )
      .join("");
  }
  setActivePillar(0);

  $("pillarTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".pillar-tab-btn");
    if (!btn) return;
    const idx = Number(btn.dataset.pillarIdx);
    const section = $("pillars");
    const top = section.offsetTop;
    const scrollable = section.offsetHeight - window.innerHeight;
    const targetY = top + scrollable * ((idx + 0.15) / PROFILE.pillars.length);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  });

  // Tin K119 3D Photo Deck
  let activeClassSlide = -1;
  const classCards = Array.from(document.querySelectorAll(".class-photo-card"));
  const classDots = Array.from(document.querySelectorAll(".class-dot-btn"));

  function updateClassDeck(activeIdx) {
    if (activeIdx !== activeClassSlide) {
      activeClassSlide = activeIdx;
      const slide = PROFILE.classSection.slides[activeIdx];
      $("classSlideTag").textContent = slide.tag;
      $("classSlideTitle").textContent = slide.title;
      $("classSlideDesc").textContent = slide.desc;
      $("classCounter").textContent = slide.code;
      classDots.forEach((d, i) => d.classList.toggle("active", i === activeIdx));
    }

    // Tạo hiệu ứng xếp lớp 3D theo vị trí tương đối với ảnh đang chọn
    classCards.forEach((card, i) => {
      const offset = i - activeIdx;
      if (offset === 0) {
        card.style.opacity = "1";
        card.style.zIndex = "5";
        card.style.filter = "brightness(1)";
        card.style.transform = "translate3d(0, 0, 0) rotateY(0deg) scale(1)";
      } else if (offset > 0) {
        card.style.opacity = String(Math.max(0.32, 0.85 - offset * 0.28));
        card.style.zIndex = String(5 - offset);
        card.style.filter = "brightness(0.7)";
        card.style.transform = `translate3d(${offset * 34}px, ${offset * 14}px, ${-offset * 90}px) rotateY(-8deg) scale(${1 - offset * 0.06})`;
      } else {
        card.style.opacity = "0";
        card.style.zIndex = "1";
        card.style.filter = "brightness(0.6)";
        card.style.transform = "translate3d(-70px, -20px, -120px) rotateY(12deg) scale(0.9)";
      }
    });
  }
  updateClassDeck(0);

  $("classThumbNav").addEventListener("click", (e) => {
    const btn = e.target.closest(".class-dot-btn");
    if (!btn) return;
    const idx = Number(btn.dataset.slideIdx);
    const sec = $("tink119");
    if (window.innerWidth <= 1024) {
      updateClassDeck(idx);
    } else {
      const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight);
      const targetY = sec.offsetTop + scrollable * ((idx + 0.15) / PROFILE.classSection.slides.length);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  });

  // Lightbox phóng to ảnh tập thể lớp
  const openLightbox = (idx) => {
    const slide = PROFILE.classSection.slides[idx];
    if (!slide) return;
    $("lightboxImg").src = slide.image;
    $("lightboxImg").alt = slide.title;
    $("lightboxCaption").textContent = `${slide.code} — ${slide.title}`;
    $("photoLightbox").classList.add("open");
    $("photoLightbox").setAttribute("aria-hidden", "false");
  };

  const closeLightbox = () => {
    $("photoLightbox").classList.remove("open");
    $("photoLightbox").setAttribute("aria-hidden", "true");
  };

  $("classDeck").addEventListener("click", (e) => {
    const card = e.target.closest(".class-photo-card");
    if (card) openLightbox(Number(card.dataset.slideIdx));
  });
  $("lightboxClose").addEventListener("click", closeLightbox);
  $("lightboxBackdrop").addEventListener("click", closeLightbox);

  // Modal dự án
  const openModal = (idx) => {
    const w = PROFILE.works.items[idx];
    if (!w) return;
    $("modalDomain").textContent = `${w.domain} · ${w.year}`;
    $("modalTitle").textContent = w.project;
    $("modalSummary").textContent = w.summary;
    $("modalMetaGrid").innerHTML = `
      <div>
        <div class="modal-meta-label">VAI TRÒ</div>
        <div class="modal-meta-val">${w.role}</div>
      </div>
      <div>
        <div class="modal-meta-label">GIÁ TRỊ</div>
        <div class="modal-meta-val">${w.impact}</div>
      </div>
      <div style="grid-column: 1 / -1;">
        <div class="modal-meta-label">THÀNH PHẦN</div>
        <div class="modal-meta-val">${w.deliverables}</div>
      </div>
    `;
    $("projectModal").classList.add("open");
    $("projectModal").setAttribute("aria-hidden", "false");
  };

  const closeModal = () => {
    $("projectModal").classList.remove("open");
    $("projectModal").setAttribute("aria-hidden", "true");
  };

  $("worksTableBody").addEventListener("click", (e) => {
    const row = e.target.closest("[data-work-idx]");
    if (row) openModal(Number(row.dataset.workIdx));
  });
  $("modalClose").addEventListener("click", closeModal);
  $("modalBackdrop").addEventListener("click", closeModal);

  // Cửa sổ Live Web (sonwei.vercel.app)
  $("iframeReloadBtn").addEventListener("click", () => {
    const frame = $("liveWebIframe");
    frame.src = PROFILE.liveWindow.url;
  });
  $("iframeExpandBtn").addEventListener("click", () => {
    const expanded = $("browserFrame").classList.toggle("is-expanded");
    $("iframeExpandBtn").textContent = expanded ? "⤡ Thu gọn" : "⤢ Mở rộng";
  });

  // Khởi tạo Góc Giải Trí 3 Mini Games
  initArcade({
    canvas: $("arcadeCanvas"),
    scoreEl: $("arcadeScore"),
    bestEl: $("arcadeBest"),
    overlayEl: $("arcadeOverlay"),
    overlayTitleEl: $("arcadeOverlayTitle"),
    overlaySubEl: $("arcadeOverlaySub"),
    startBtn: $("arcadeStartBtn"),
    gameTabs: Array.from(document.querySelectorAll(".arcade-tab-btn")),
    controlsHintEl: $("arcadeHint"),
    touchControlsEl: $("arcadeTouchBar"),
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    }
  });

  // Sao chép email
  $("copyEmailBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.brand.email);
      $("copyToast").textContent = `Đã sao chép địa chỉ: ${PROFILE.brand.email}`;
    } catch {
      $("copyToast").textContent = `Email: ${PROFILE.brand.email}`;
    }
    setTimeout(() => {
      $("copyToast").textContent = "";
    }, 3200);
  });

  // Ghi chú carousel
  let noteIndex = 0;
  const updateNotes = (delta) => {
    const total = PROFILE.notes.length;
    noteIndex = (noteIndex + delta + total) % total;
    $("notesCounter").textContent = `${noteIndex + 1} / ${total}`;
    const cards = document.querySelectorAll(".note-card");
    cards.forEach((c, i) => {
      c.style.transform = i === noteIndex ? "translateY(-6px)" : "";
      c.style.opacity = window.innerWidth <= 1024 ? (i === noteIndex ? "1" : "0.65") : "1";
    });
  };
  $("notesPrev").addEventListener("click", () => updateNotes(-1));
  $("notesNext").addEventListener("click", () => updateNotes(1));

  // Menu di động
  const mobileBtn = $("mobileMenuBtn");
  const mobileDrawer = $("mobileDrawer");
  mobileBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    mobileBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  });
  mobileDrawer.addEventListener("click", (e) => {
    if (e.target.matches("a")) {
      mobileDrawer.classList.remove("open");
      mobileBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ========================================================================
     3. VÒNG LẶP ĐỒNG BỘ CUỘN & RENDER 3D
     ======================================================================== */
  const scrubEl = $("hero");
  const pillarsEl = $("pillars");
  const bridgeEl = $("bridge");
  const classEl = $("tink119");
  const headerEl = $("siteHeader");
  const apertureEl = $("apertureOverlay");
  const ringCircumference = 2 * Math.PI * 196;

  const themedSections = Array.from(document.querySelectorAll("[data-header-theme]"));
  const phaseBlocks = Array.from(document.querySelectorAll(".workflow-phase-block"));
  const philItems = Array.from(document.querySelectorAll(".philosophy-item"));

  function updateScrollDrivenUI() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const docMax = document.documentElement.scrollHeight - vh;

    $("scrollProgressFill").style.width = `${docMax > 0 ? (scrollY / docMax) * 100 : 0}%`;

    // --- A. Chuỗi 3D chính (0.0 -> 1.0) ---
    const scrubTop = scrubEl.offsetTop;
    const scrubRange = Math.max(1, scrubEl.offsetHeight - vh);
    const p = clamp01((scrollY - scrubTop) / scrubRange);
    mainScene.setProgress(p);

    const heroA = 1 - Math.min(1, p / 0.16);
    const introA = bandAlpha(p, 0.12, 0.2, 0.28, 0.36);
    const metricsA = bandAlpha(p, 0.32, 0.4, 0.5, 0.57);
    const artifactA = bandAlpha(p, 0.54, 0.62, 0.72, 0.79);
    const philA = clamp01((p - 0.76) / 0.1);

    $("layerHero").style.opacity = heroA.toFixed(3);
    $("layerHero").classList.toggle("is-interactive", heroA > 0.2);

    $("layerIntro").style.opacity = introA.toFixed(3);
    $("layerIntro").style.transform = `translateY(${(1 - introA) * 18}px)`;

    $("layerMetrics").style.opacity = metricsA.toFixed(3);
    $("layerMetrics").style.transform = `translateY(${(1 - metricsA) * 16}px)`;

    $("layerArtifact").style.opacity = artifactA.toFixed(3);
    $("layerArtifact").style.transform = `translateY(${(1 - artifactA) * 16}px)`;

    $("layerPhilosophy").style.opacity = philA.toFixed(3);
    const bgWhiteAlpha = clamp01((p - 0.78) / 0.08);
    $("philosophyBg").style.opacity = bgWhiteAlpha.toFixed(3);

    const apShow = bandAlpha(p, 0.12, 0.22, 0.96, 1.02);
    const isNarrow = window.innerWidth <= 768;
    const apShiftX = isNarrow ? 0 : clamp01((p - 0.77) / 0.1) * -22;
    const apScale = 0.84 + clamp01((p - 0.15) / 0.45) * 0.18;
    apertureEl.style.opacity = (apShow * (1 - bgWhiteAlpha * 0.45)).toFixed(3);
    apertureEl.style.transform = `translateX(${apShiftX}vw) scale(${apScale.toFixed(3)})`;
    apertureEl.classList.toggle("light-mode", bgWhiteAlpha > 0.5);

    const philProgress = clamp01((p - 0.79) / 0.2);
    const activePhil = Math.min(
      PROFILE.philosophy.length - 1,
      Math.floor(philProgress * PROFILE.philosophy.length)
    );
    philItems.forEach((el, idx) => {
      el.classList.toggle("active", idx === activePhil);
    });

    // --- B. Bản sắc cá nhân (0.0 -> 1.0) ---
    const pilTop = pillarsEl.offsetTop;
    const pilRange = Math.max(1, pillarsEl.offsetHeight - vh);
    const pilP = clamp01((scrollY - pilTop) / pilRange);
    const pilIdx = Math.min(PROFILE.pillars.length - 1, Math.floor(pilP * PROFILE.pillars.length));
    setActivePillar(pilIdx);
    pillarsScene.setProgress(pilP, pilIdx);

    const fillRatio = 0.2 + pilP * 0.8;
    $("pillarRingFill").style.strokeDashoffset = (ringCircumference * (1 - fillRatio)).toFixed(1);

    // --- C. Thấu kính khúc xạ ---
    const brRect = bridgeEl.getBoundingClientRect();
    if (brRect.top < vh && brRect.bottom > 0) {
      const brNorm = (vh * 0.5 - (brRect.top + brRect.height * 0.5)) / vh;
      const moveX = brNorm * 140;
      const moveY = Math.sin(brNorm * Math.PI) * -18;
      $("refractiveLensBox").style.transform = `translate(calc(-50% + ${moveX.toFixed(1)}px), calc(-50% + ${moveY.toFixed(1)}px))`;
    }

    // --- D. Quy trình 4 bước ---
    let bestPhaseIdx = 0;
    let bestDist = Infinity;
    phaseBlocks.forEach((blk, idx) => {
      const r = blk.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height * 0.35 - vh * 0.45);
      if (dist < bestDist) {
        bestDist = dist;
        bestPhaseIdx = idx;
      }
    });
    phaseBlocks.forEach((blk, idx) => blk.classList.toggle("active", idx === bestPhaseIdx));
    workflowScene.setPhase(bestPhaseIdx);
    const activeName = phaseBlocks[bestPhaseIdx]?.dataset.phaseName || "";
    $("workflowPhaseReadout").textContent = `0${bestPhaseIdx + 1} / ${activeName.toUpperCase()}`;

    // --- E. Tập thể lớp TIN K119 CVA (cuộn 3D deck) ---
    if (window.innerWidth > 1024) {
      const clsTop = classEl.offsetTop;
      const clsRange = Math.max(1, classEl.offsetHeight - vh);
      const clsP = clamp01((scrollY - clsTop) / clsRange);
      const clsIdx = Math.min(
        PROFILE.classSection.slides.length - 1,
        Math.floor(clsP * PROFILE.classSection.slides.length)
      );
      updateClassDeck(clsIdx);
    }

    // --- F. Tự đổi theme header sáng/tối ---
    let headerTheme = "dark";
    if (p > 0.81 && scrollY < scrubTop + scrubEl.offsetHeight - 40) {
      headerTheme = "light";
    } else {
      for (const sec of themedSections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= 44 && r.bottom >= 44) {
          headerTheme = sec.dataset.headerTheme || "dark";
          break;
        }
      }
    }
    headerEl.setAttribute("data-theme", headerTheme);
  }

  window.addEventListener("scroll", updateScrollDrivenUI, { passive: true });
  updateScrollDrivenUI();

  function tick() {
    mainScene.render();
    pillarsScene.render();
    workflowScene.render();
    footerScene.render();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

initApp();
