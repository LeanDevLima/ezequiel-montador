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

  // 3. Interactive Leaflet Map (Região Oeste da Grande São Paulo)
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
