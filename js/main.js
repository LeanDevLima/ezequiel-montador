document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Footer Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Portfolio Carousel (Services Section)
  const carousel = document.getElementById("portfolioCarousel");
  const viewport = document.getElementById("carouselViewport");
  const track = document.getElementById("carouselTrack");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");
  const dotsContainer = document.getElementById("carouselDots");
  const statusEl = document.getElementById("carouselStatus");

  if (carousel && viewport && track && prevBtn && nextBtn && dotsContainer) {
    const slides = Array.from(track.querySelectorAll(".portfolio-slide"));
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let currentIndex = 0;
    let slidesPerView = 1;
    let maxIndex = 0;
    let autoplayTimer = null;
    let isPaused = false;

    const getSlidesPerView = () => {
      if (window.innerWidth >= 992) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    };

    const getStepWidth = () => {
      if (!slides.length) return 0;
      const slideWidth = slides[0].getBoundingClientRect().width;
      const trackStyle = window.getComputedStyle(track);
      const gap = parseFloat(trackStyle.columnGap || trackStyle.gap || "0");
      return slideWidth + gap;
    };

    const buildDots = () => {
      dotsContainer.innerHTML = "";
      for (let i = 0; i <= maxIndex; i += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Ir para posição ${i + 1} de ${maxIndex + 1}`);
        dot.setAttribute("aria-selected", String(i === currentIndex));
        if (i === currentIndex) {
          dot.classList.add("is-active");
        }
        dot.addEventListener("click", () => {
          goTo(i);
          restartAutoplay();
        });
        dotsContainer.appendChild(dot);
      }
    };

    const updateUI = (animate = true) => {
      if (!animate) {
        track.classList.add("no-transition");
      } else {
        track.classList.remove("no-transition");
      }

      const offset = currentIndex * getStepWidth();
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;

      const dots = dotsContainer.querySelectorAll(".carousel-dot");
      dots.forEach((dot, idx) => {
        const active = idx === currentIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });

      if (statusEl) {
        const start = currentIndex + 1;
        const end = Math.min(currentIndex + slidesPerView, slides.length);
        statusEl.textContent =
          start === end
            ? `Exibindo serviço ${start} de ${slides.length}`
            : `Exibindo serviços ${start} a ${end} de ${slides.length}`;
      }

      if (!animate) {
        // Force reflow so subsequent transitions animate cleanly
        void track.offsetWidth;
        track.classList.remove("no-transition");
      }
    };

    const goTo = (index) => {
      if (index < 0) {
        currentIndex = maxIndex;
      } else if (index > maxIndex) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }
      updateUI(true);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const startAutoplay = () => {
      if (prefersReducedMotion || isPaused || maxIndex === 0) return;
      stopAutoplay();
      autoplayTimer = window.setInterval(() => {
        goTo(currentIndex + 1);
      }, 5000);
    };

    const restartAutoplay = () => {
      stopAutoplay();
      startAutoplay();
    };

    const syncLayout = () => {
      slidesPerView = getSlidesPerView();
      maxIndex = Math.max(0, slides.length - slidesPerView);
      if (currentIndex > maxIndex) {
        currentIndex = maxIndex;
      }
      buildDots();
      updateUI(false);
    };

    prevBtn.addEventListener("click", () => {
      goTo(currentIndex - 1);
      restartAutoplay();
    });

    nextBtn.addEventListener("click", () => {
      goTo(currentIndex + 1);
      restartAutoplay();
    });

    // Keyboard navigation when carousel or its controls are focused
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(currentIndex - 1);
        restartAutoplay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(currentIndex + 1);
        restartAutoplay();
      }
    });

    // Pause autoplay on hover or focus
    carousel.addEventListener("mouseenter", () => {
      isPaused = true;
      stopAutoplay();
    });

    carousel.addEventListener("mouseleave", () => {
      isPaused = false;
      startAutoplay();
    });

    carousel.addEventListener("focusin", () => {
      isPaused = true;
      stopAutoplay();
    });

    carousel.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) {
        isPaused = false;
        startAutoplay();
      }
    });

    // Touch & pointer drag/swipe support
    let isDragging = false;
    let startX = 0;
    let deltaX = 0;

    const onDragStart = (clientX) => {
      isDragging = true;
      startX = clientX;
      deltaX = 0;
      stopAutoplay();
      viewport.classList.add("is-dragging");
      track.classList.add("no-transition");
    };

    const onDragMove = (clientX) => {
      if (!isDragging) return;
      deltaX = clientX - startX;
      const baseOffset = currentIndex * getStepWidth();
      track.style.transform = `translate3d(${-baseOffset + deltaX}px, 0, 0)`;
    };

    const onDragEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove("is-dragging");
      track.classList.remove("no-transition");

      const threshold = 45;
      if (deltaX <= -threshold) {
        goTo(currentIndex + 1);
      } else if (deltaX >= threshold) {
        goTo(currentIndex - 1);
      } else {
        updateUI(true);
      }
      startAutoplay();
    };

    viewport.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          onDragStart(e.touches[0].clientX);
        }
      },
      { passive: true }
    );

    viewport.addEventListener(
      "touchmove",
      (e) => {
        if (isDragging && e.touches.length === 1) {
          onDragMove(e.touches[0].clientX);
        }
      },
      { passive: true }
    );

    viewport.addEventListener("touchend", onDragEnd);
    viewport.addEventListener("touchcancel", onDragEnd);

    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      onDragStart(e.clientX);
    });

    window.addEventListener("mousemove", (e) => {
      if (isDragging) {
        onDragMove(e.clientX);
      }
    });

    window.addEventListener("mouseup", () => {
      if (isDragging) {
        onDragEnd();
      }
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(syncLayout, 100);
    });

    syncLayout();
    startAutoplay();
  }

  // 4. Interactive Leaflet Map (Região Oeste da Grande São Paulo)
  const mapContainer = document.getElementById("map");
  if (!mapContainer || typeof L === "undefined") {
    return;
  }

  const map = L.map("map", {
    center: [-23.55, -46.78],
    zoom: 11,
    scrollWheelZoom: false
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    maxZoom: 18
  }).addTo(map);

  // Highlighted coverage radius for Região Oeste da Grande SP
  L.circle([-23.555, -46.815], {
    color: "#1d4ed8",
    weight: 2,
    opacity: 0.7,
    fillColor: "#2563eb",
    fillOpacity: 0.12,
    radius: 19500
  }).addTo(map);

  const cities = {
    osasco: {
      name: "Osasco",
      coords: [-23.5329, -46.7916],
      desc: "Atendimento completo em todos os bairros de Osasco."
    },
    barueri: {
      name: "Barueri",
      coords: [-23.5112, -46.8763],
      desc: "Atendimento em Barueri, Alphaville e Tamboré."
    },
    carapicuiba: {
      name: "Carapicuíba",
      coords: [-23.5227, -46.8357],
      desc: "Atendimento rápido em toda a região de Carapicuíba."
    },
    cotia: {
      name: "Cotia",
      coords: [-23.6039, -46.9193],
      desc: "Atendimento em Cotia e Granja Viana."
    },
    taboao: {
      name: "Taboão da Serra",
      coords: [-23.6098, -46.7582],
      desc: "Atendimento residencial e comercial em Taboão da Serra."
    },
    embu: {
      name: "Embu das Artes",
      coords: [-23.6489, -46.8522],
      desc: "Atendimento em Embu das Artes e região."
    },
    itapevi: {
      name: "Itapevi",
      coords: [-23.5489, -46.9344],
      desc: "Atendimento agendado em Itapevi."
    },
    jandira: {
      name: "Jandira",
      coords: [-23.5276, -46.9026],
      desc: "Atendimento completo em Jandira."
    },
    parnaiba: {
      name: "Santana de Parnaíba",
      coords: [-23.4439, -46.9178],
      desc: "Atendimento em Santana de Parnaíba e condomínios."
    },
    "zona-oeste": {
      name: "Zona Oeste de São Paulo",
      coords: [-23.5489, -46.725],
      desc: "Atendimento em Pinheiros, Lapa, Butantã, Perdizes e região."
    }
  };

  const markers = {};

  Object.entries(cities).forEach(([key, city]) => {
    const marker = L.marker(city.coords).addTo(map);
    marker.bindPopup(`<strong>${city.name}</strong><br>${city.desc}`);
    markers[key] = marker;
  });

  // City chip click interaction
  const chips = document.querySelectorAll(".city-chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cityKey = chip.getAttribute("data-city");
      const city = cities[cityKey];
      if (!city) return;

      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");

      map.flyTo(city.coords, 12, { duration: 0.7 });
      if (markers[cityKey]) {
        markers[cityKey].openPopup();
      }
    });
  });
});
