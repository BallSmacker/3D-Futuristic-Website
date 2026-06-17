/**
 * Techfest 30 — Main JavaScript
 * Three.js hero, GSAP animations, particles, custom cursor
 */

(function () {
  "use strict";

  /* =========================================
     LOADING SCREEN
     ========================================= */
  const loader = document.getElementById("loader");

  function hideLoader() {
    setTimeout(() => {
      loader.classList.add("hidden");
      document.body.classList.add("loaded");
      initAnimations();
    }, 2200);
  }

  window.addEventListener("load", hideLoader);

  /* =========================================
     CUSTOM CURSOR
     ========================================= */
  const cursor = document.getElementById("cursor");
  const cursorFollower = document.getElementById("cursorFollower");
  let mouseX = 0;
  let mouseY = 0;
  let followerX = 0;
  let followerY = 0;

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + "px";
      cursor.style.top = mouseY + "px";
    });

    function animateFollower() {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      cursorFollower.style.left = followerX + "px";
      cursorFollower.style.top = followerY + "px";
      requestAnimationFrame(animateFollower);
    }
    animateFollower();

    const hoverTargets = "a, button, .domain-card, .event-card, .future-card, .social-icon, .back-to-top";
    document.querySelectorAll(hoverTargets).forEach((el) => {
      el.addEventListener("mouseenter", () => cursorFollower.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursorFollower.classList.remove("hover"));
    });
  }

  /* =========================================
     FLOATING PARTICLES BACKGROUND
     ========================================= */
  const particlesCanvas = document.getElementById("particles-canvas");
  const pCtx = particlesCanvas.getContext("2d");
  let particles = [];
  const PARTICLE_COUNT = 80;

  function resizeParticles() {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * particlesCanvas.width,
        y: Math.random() * particlesCanvas.height,
        radius: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.5 + 0.1,
        color: Math.random() > 0.5 ? "#00E5FF" : "#8B5CF6",
      });
    }
  }

  function drawParticles() {
    pCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);

    particles.forEach((p, i) => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = particlesCanvas.width;
      if (p.x > particlesCanvas.width) p.x = 0;
      if (p.y < 0) p.y = particlesCanvas.height;
      if (p.y > particlesCanvas.height) p.y = 0;

      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      pCtx.fillStyle = p.color;
      pCtx.globalAlpha = p.opacity;
      pCtx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          pCtx.beginPath();
          pCtx.moveTo(p.x, p.y);
          pCtx.lineTo(p2.x, p2.y);
          pCtx.strokeStyle = p.color;
          pCtx.globalAlpha = (1 - dist / 120) * 0.15;
          pCtx.lineWidth = 0.5;
          pCtx.stroke();
        }
      }
    });

    pCtx.globalAlpha = 1;
    requestAnimationFrame(drawParticles);
  }

  resizeParticles();
  createParticles();
  drawParticles();
  window.addEventListener("resize", () => {
    resizeParticles();
    createParticles();
  });

  /* =========================================
     THREE.JS HERO SCENE — AI Core Hologram
     ========================================= */
  const heroContainer = document.getElementById("hero-canvas");
  let scene, camera, renderer, coreGroup, floatingObjects = [];
  let targetRotX = 0;
  let targetRotY = 0;
  let mouseNormX = 0;
  let mouseNormY = 0;
  let clock;

  function initThreeJS() {
    if (typeof THREE === "undefined") return;

    clock = new THREE.Clock();
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050816, 0.035);

    const width = heroContainer.clientWidth;
    const height = heroContainer.clientHeight;

    camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    heroContainer.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x111133, 0.5);
    scene.add(ambientLight);

    const pointBlue = new THREE.PointLight(0x00e5ff, 2, 20);
    pointBlue.position.set(3, 2, 4);
    scene.add(pointBlue);

    const pointPurple = new THREE.PointLight(0x8b5cf6, 2, 20);
    pointPurple.position.set(-3, -2, 4);
    scene.add(pointPurple);

    const pointPink = new THREE.PointLight(0xec4899, 1, 15);
    pointPink.position.set(0, 3, 2);
    scene.add(pointPink);

    // AI Core group
    coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Central icosahedron — holographic core
    const coreGeo = new THREE.IcosahedronGeometry(1.2, 1);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x00e5ff,
      emissive: 0x003344,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.85,
      wireframe: true,
      shininess: 100,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Inner solid core
    const innerGeo = new THREE.IcosahedronGeometry(0.6, 0);
    const innerMat = new THREE.MeshPhongMaterial({
      color: 0x8b5cf6,
      emissive: 0x4a2080,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.9,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Orbital rings
    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.TorusGeometry(1.8 + i * 0.5, 0.02, 8, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x00e5ff : 0x8b5cf6,
        transparent: true,
        opacity: 0.6,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 + i * 0.4;
      ring.rotation.y = i * 0.6;
      ring.userData.ringIndex = i;
      coreGroup.add(ring);
    }

    // Torus knot accent
    const knotGeo = new THREE.TorusKnotGeometry(0.9, 0.15, 100, 16);
    const knotMat = new THREE.MeshPhongMaterial({
      color: 0x00e5ff,
      emissive: 0x002233,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.5,
      wireframe: true,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    knot.scale.set(0.7, 0.7, 0.7);
    coreGroup.add(knot);

    // Floating geometric objects
    const shapes = [
      new THREE.OctahedronGeometry(0.3),
      new THREE.TetrahedronGeometry(0.35),
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.DodecahedronGeometry(0.25),
      new THREE.TorusGeometry(0.2, 0.06, 8, 16),
      new THREE.ConeGeometry(0.2, 0.5, 6),
    ];

    const colors = [0x00e5ff, 0x8b5cf6, 0xec4899, 0x00e5ff, 0x8b5cf6, 0x00e5ff];

    shapes.forEach((geo, i) => {
      const mat = new THREE.MeshPhongMaterial({
        color: colors[i],
        emissive: colors[i],
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.7,
        wireframe: i % 2 === 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / shapes.length) * Math.PI * 2;
      const radius = 3 + Math.random() * 1.5;
      mesh.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 3,
        Math.sin(angle) * radius - 1
      );
      mesh.userData = {
        angle,
        radius,
        speed: 0.2 + Math.random() * 0.3,
        floatOffset: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
      };
      floatingObjects.push(mesh);
      scene.add(mesh);
    });

    // Grid floor
    const gridHelper = new THREE.GridHelper(20, 40, 0x00e5ff, 0x0a0f2e);
    gridHelper.position.y = -3;
    gridHelper.material.opacity = 0.15;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // Mouse interaction
    document.addEventListener("mousemove", onHeroMouseMove);

    animateThree();
  }

  function onHeroMouseMove(e) {
    mouseNormX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNormY = (e.clientY / window.innerHeight) * 2 - 1;
    targetRotY = mouseNormX * 0.4;
    targetRotX = mouseNormY * 0.25;
  }

  function animateThree() {
    if (!renderer) return;
    requestAnimationFrame(animateThree);

    const elapsed = clock.getElapsedTime();

    // Smooth camera / group rotation from mouse
    coreGroup.rotation.y += (targetRotY - coreGroup.rotation.y) * 0.05;
    coreGroup.rotation.x += (targetRotX - coreGroup.rotation.x) * 0.05;

    // Animate core
    coreGroup.children.forEach((child, i) => {
      if (i === 0) child.rotation.y = elapsed * 0.3;
      if (i === 1) {
        child.rotation.x = elapsed * 0.5;
        child.rotation.z = elapsed * 0.3;
      }
      if (child.geometry && child.geometry.type === "TorusGeometry" && child.userData.ringIndex !== undefined) {
        child.rotation.z = elapsed * (0.2 + child.userData.ringIndex * 0.15);
      }
      if (child.geometry && child.geometry.type === "TorusKnotGeometry") {
        child.rotation.x = elapsed * 0.2;
        child.rotation.y = elapsed * 0.15;
      }
    });

    // Floating objects orbit
    floatingObjects.forEach((obj) => {
      const d = obj.userData;
      obj.position.x = Math.cos(elapsed * d.speed + d.angle) * d.radius;
      obj.position.z = Math.sin(elapsed * d.speed + d.angle) * d.radius - 1;
      obj.position.y = Math.sin(elapsed * 0.5 + d.floatOffset) * 1.5;
      obj.rotation.x += d.rotSpeed;
      obj.rotation.y += d.rotSpeed * 1.5;
    });

    // Subtle camera sway
    camera.position.x += (mouseNormX * 0.5 - camera.position.x) * 0.03;
    camera.position.y += (-mouseNormY * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  function onThreeResize() {
    if (!renderer || !camera) return;
    const w = heroContainer.clientWidth;
    const h = heroContainer.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  initThreeJS();
  window.addEventListener("resize", onThreeResize);

  /* =========================================
     NAVIGATION
     ========================================= */
  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const navLinkEls = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 50);
  });

  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("active", isOpen);
    navToggle.setAttribute("aria-expanded", isOpen);
  });

  navLinkEls.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Active nav link on scroll
  const sections = document.querySelectorAll("section[id], footer[id]");
  const observerNav = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinkEls.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => observerNav.observe(s));

  /* =========================================
     GSAP SCROLL ANIMATIONS
     ========================================= */
  function initAnimations() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.to(".hero-badge", { opacity: 1, y: 0, duration: 1, delay: 0.2, ease: "power3.out" });
    gsap.to(".hero-title", { opacity: 1, y: 0, duration: 1.2, delay: 0.4, ease: "power3.out" });
    gsap.to(".hero-subtitle", { opacity: 1, y: 0, duration: 1, delay: 0.6, ease: "power3.out" });
    gsap.to(".hero-cta", { opacity: 1, y: 0, duration: 1, delay: 0.8, ease: "power3.out" });

    // Fade-up reveals
    gsap.utils.toArray(".reveal-up").forEach((el) => {
      if (el.closest(".hero")) return;
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
      });
    });

    // Section headers parallax
    gsap.utils.toArray(".section-header").forEach((header) => {
      gsap.to(header, {
        scrollTrigger: {
          trigger: header,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
        y: -30,
      });
    });

    // Domain cards stagger
    gsap.from(".domain-card", {
      scrollTrigger: {
        trigger: ".domains-grid",
        start: "top 80%",
      },
      opacity: 0,
      y: 60,
      stagger: 0.15,
      duration: 0.8,
      ease: "power3.out",
    });

    // Timeline milestones
    gsap.utils.toArray(".milestone").forEach((milestone, i) => {
      gsap.from(milestone, {
        scrollTrigger: {
          trigger: milestone,
          start: "top 85%",
        },
        opacity: 0,
        x: window.innerWidth > 768 ? -40 : 0,
        y: window.innerWidth > 768 ? 0 : 40,
        duration: 0.7,
        delay: i * 0.1,
        ease: "power3.out",
      });
    });

    // Event cards
    gsap.from(".event-card", {
      scrollTrigger: {
        trigger: ".events-grid",
        start: "top 80%",
      },
      opacity: 0,
      y: 80,
      stagger: 0.12,
      duration: 0.9,
      ease: "power3.out",
    });

    // Future cards
    gsap.from(".future-card", {
      scrollTrigger: {
        trigger: ".future-grid",
        start: "top 80%",
      },
      opacity: 0,
      scale: 0.9,
      stagger: 0.1,
      duration: 0.7,
      ease: "back.out(1.4)",
    });

    // Section transition glow on scroll
    gsap.utils.toArray(".section").forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => section.classList.add("in-view"),
        onLeave: () => section.classList.remove("in-view"),
        onEnterBack: () => section.classList.add("in-view"),
        onLeaveBack: () => section.classList.remove("in-view"),
      });
    });
  }

  /* =========================================
     DOMAIN CARD GLOW TRACKING
     ========================================= */
  document.querySelectorAll(".domain-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mouse-x", x + "%");
      card.style.setProperty("--mouse-y", y + "%");
    });
  });

  /* =========================================
     EVENT CARD TILT EFFECT
     ========================================= */
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const inner = card.querySelector(".event-card-inner");

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    card.addEventListener("mouseleave", () => {
      inner.style.transform = "rotateX(0) rotateY(0) scale(1)";
    });
  });

  /* =========================================
     ANIMATED STAT COUNTERS
     ========================================= */
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const num = entry.target.querySelector(".stat-number");
          if (num && !num.dataset.animated) {
            num.dataset.animated = "true";
            animateCounter(num);
          }
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll(".stat-item").forEach((item) => statsObserver.observe(item));

  /* =========================================
     FUTURE BAR ANIMATIONS
     ========================================= */
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target.querySelector(".future-bar span");
          if (bar) {
            const width = bar.style.width;
            bar.style.width = "0";
            bar.parentElement.classList.add("animated");
            requestAnimationFrame(() => {
              bar.style.width = width;
            });
          }
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll(".future-card").forEach((card) => barObserver.observe(card));

  /* =========================================
     BACK TO TOP
     ========================================= */
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    backToTop.style.opacity = window.scrollY > 500 ? "1" : "0";
    backToTop.style.pointerEvents = window.scrollY > 500 ? "auto" : "none";
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Initial back-to-top state
  backToTop.style.opacity = "0";
  backToTop.style.transition = "opacity 0.3s, transform 0.3s";

})();
