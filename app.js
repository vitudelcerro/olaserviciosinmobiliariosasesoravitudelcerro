let properties = [
  {
    id: 1,
    title: "Casa de luz en el bosque",
    location: "Cariló, Buenos Aires",
    type: "Casa",
    operation: "Comprar",
    price: "USD 248.000",
    amount: 248000,
    beds: 3,
    baths: 2,
    area: 168,
    image: "assets/house-coast.svg",
    description: "Una casa luminosa entre árboles, con espacios amplios, galería y jardín privado. Un refugio tranquilo a minutos del mar."
  },
  {
    id: 2,
    title: "Aires de ciudad",
    location: "Palermo, Buenos Aires",
    type: "Departamento",
    operation: "Alquilar",
    price: "USD 1.200 / mes",
    amount: 1200,
    beds: 2,
    baths: 2,
    area: 94,
    image: "assets/city-apartment.svg",
    description: "Diseño contemporáneo, balcón aterrazado y una ubicación ideal para disfrutar todo lo que el barrio tiene para ofrecer."
  },
  {
    id: 3,
    title: "Refugio entre montañas",
    location: "San Martín de los Andes, Neuquén",
    type: "Casa de campo",
    operation: "Comprar",
    price: "USD 315.000",
    amount: 315000,
    beds: 4,
    baths: 3,
    area: 212,
    image: "assets/mountain-cabin.svg",
    description: "Madera, piedra y grandes ventanales en una casa rodeada de naturaleza. El lugar perfecto para bajar el ritmo."
  },
  {
    id: 4,
    title: "Un clásico renovado",
    location: "Recoleta, Buenos Aires",
    type: "Departamento",
    operation: "Comprar",
    price: "USD 189.000",
    amount: 189000,
    beds: 2,
    baths: 1,
    area: 82,
    image: "assets/apartment-interior.svg",
    description: "Detalles originales, interiores renovados y una luz increíble. Un departamento con carácter en un edificio de época."
  },
  {
    id: 5,
    title: "Casa patio del sol",
    location: "Córdoba, Córdoba",
    type: "Casa",
    operation: "Alquilar",
    price: "USD 850 / mes",
    amount: 850,
    beds: 3,
    baths: 2,
    area: 145,
    image: "assets/patio-house.svg",
    description: "Patio verde, cocina integrada y rincones pensados para compartir. Un hogar cálido en una zona residencial."
  },
  {
    id: 6,
    title: "Casa abierta al paisaje",
    location: "Villa La Angostura, Neuquén",
    type: "Casa de campo",
    operation: "Comprar",
    price: "USD 420.000",
    amount: 420000,
    beds: 4,
    baths: 3,
    area: 236,
    image: "assets/lakeside-home.svg",
    description: "Arquitectura integrada al entorno, vistas abiertas y una galería que invita a disfrutar cada estación."
  }
];

const grid = document.querySelector("#property-grid");
const countLabel = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#property-dialog");
const dialogContent = document.querySelector("#dialog-content");
const favorites = new Set();
const whatsappNumber = "5493512131842";
let operation = "Comprar";
let searchTerm = "";
let propertyType = "Todas";
let showFavorites = false;

function visibleProperties() {
  return properties.filter((property) => {
    const matchesOperation = property.operation === operation;
    const matchesTerm = `${property.location} ${property.title}`.toLowerCase().includes(searchTerm);
    const matchesType = propertyType === "Todas" || property.type === propertyType;
    const matchesFavorite = !showFavorites || favorites.has(String(property.id));
    return matchesOperation && matchesTerm && matchesType && matchesFavorite;
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderProperties() {
  const results = visibleProperties();
  grid.innerHTML = results.map((property) => `
    <article class="property-card" data-property="${escapeHtml(property.id)}" tabindex="0" aria-label="${escapeHtml(property.title)}, ${escapeHtml(property.location)}, ${escapeHtml(property.price)}">
      <div class="property-image">
        <img src="${escapeHtml(property.image)}" alt="" loading="lazy" />
        <span class="property-badge">${property.operation === "Comprar" ? "EN VENTA" : "EN ALQUILER"}</span>
        <button class="favorite-button ${favorites.has(String(property.id)) ? "is-favorite" : ""}" type="button" data-favorite="${escapeHtml(property.id)}" aria-label="${favorites.has(String(property.id)) ? "Quitar de favoritos" : "Agregar a favoritos"}" aria-pressed="${favorites.has(String(property.id))}">${favorites.has(String(property.id)) ? "♥" : "♡"}</button>
      </div>
      <div class="property-info">
        <p class="property-location">${escapeHtml(property.location)}</p>
        <h3 class="property-title">${escapeHtml(property.title)}</h3>
        <div class="property-meta">
          <span><b>⌂</b> ${escapeHtml(property.beds)} dorm.</span>
          <span><b>◇</b> ${escapeHtml(property.baths)} baños</span>
          <span><b>↔</b> ${escapeHtml(property.area)} m²</span>
        </div>
        <div class="property-price"><strong>${escapeHtml(property.price)}</strong><span>${escapeHtml(property.type)}</span></div>
      </div>
    </article>
  `).join("");
  countLabel.textContent = results.length
    ? `${results.length} ${results.length === 1 ? "propiedad encontrada" : "propiedades encontradas"}`
    : "No hay propiedades para esta búsqueda";
  grid.hidden = results.length === 0;
  emptyState.hidden = results.length !== 0;
  document.querySelector("#favorite-count").textContent = favorites.size;
}

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function showProperty(propertyId) {
  const property = properties.find((item) => String(item.id) === String(propertyId));
  if (!property) return;
  dialogContent.innerHTML = `
    <div class="dialog-image"><img src="${escapeHtml(property.image)}" alt="" /></div>
    <div class="dialog-details">
      <p class="property-location">${escapeHtml(property.location)} · ${escapeHtml(property.type)}</p>
      <h2>${escapeHtml(property.title)}</h2>
      <p>${escapeHtml(property.description)}</p>
      <div class="property-meta"><span>${escapeHtml(property.beds)} dormitorios</span><span>${escapeHtml(property.baths)} baños</span><span>${escapeHtml(property.area)} m²</span></div>
      <p><strong>${escapeHtml(property.price)}</strong></p>
      <a class="contact-button" href="${whatsappLink(`Hola, quisiera más información sobre ${property.title} en ${property.location}.`)}" target="_blank" rel="noopener noreferrer">Consultar por esta propiedad <span>↗</span></a>
    </div>
  `;
  dialog.showModal();
}

async function loadPublishedProperties() {
  const url = window.OLA_SUPABASE_URL;
  const key = window.OLA_SUPABASE_ANON_KEY;
  if (!url || !key) return;

  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const supabase = createClient(url, key);
  const { data, error } = await supabase
    .from("properties")
    .select("id,title,operation,location,type,price,beds,baths,area,image,description")
    .order("created_at", { ascending: false });
  if (error) throw error;

  properties = data || [];
}

async function initializeProperties() {
  try {
    await loadPublishedProperties();
    renderProperties();
  } catch (error) {
    console.error("No se pudieron cargar las propiedades publicadas:", error);
    countLabel.textContent = "No se pudieron cargar las propiedades. Volvé a intentar más tarde.";
    grid.hidden = true;
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "No pudimos cargar el catálogo";
    emptyState.querySelector("p").textContent = "Estamos teniendo un problema. Escribinos por WhatsApp y te ayudamos.";
  }
}

document.querySelectorAll(".search-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    operation = tab.dataset.operation;
    document.querySelectorAll(".search-tab").forEach((item) => item.classList.toggle("active", item === tab));
    renderProperties();
  });
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  searchTerm = document.querySelector("#location-input").value.trim().toLowerCase();
  propertyType = document.querySelector("#type-select").value;
  showFavorites = false;
  document.querySelector("#favorites-filter").setAttribute("aria-pressed", "false");
  initializeProperties();
  document.querySelector("#propiedades").scrollIntoView({ behavior: "smooth" });
});

grid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    event.stopPropagation();
    const id = favoriteButton.dataset.favorite;
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    renderProperties();
    return;
  }
  const card = event.target.closest("[data-property]");
  if (card) showProperty(card.dataset.property);
});

grid.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-property]")) {
    event.preventDefault();
    showProperty(event.target.dataset.property);
  }
});

document.querySelector("#favorites-filter").addEventListener("click", (event) => {
  showFavorites = !showFavorites;
  event.currentTarget.setAttribute("aria-pressed", String(showFavorites));
  renderProperties();
});

document.querySelector("#clear-search").addEventListener("click", () => {
  document.querySelector("#location-input").value = "";
  document.querySelector("#type-select").value = "Todas";
  searchTerm = "";
  propertyType = "Todas";
  showFavorites = false;
  document.querySelector("#favorites-filter").setAttribute("aria-pressed", "false");
  renderProperties();
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  document.querySelector(".main-nav").classList.toggle("is-open", !isOpen);
});
document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    document.querySelector(".main-nav").classList.remove("is-open");
  });
});

renderProperties();
