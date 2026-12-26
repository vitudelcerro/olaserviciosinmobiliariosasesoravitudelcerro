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
const reviewsDialog = document.querySelector("#reviews-dialog");
const reviewList = document.querySelector("#review-list");
const reviewNotice = document.querySelector("#reviews-notice");
const reviewStatus = document.querySelector("#review-status");
const favorites = new Set();
const whatsappNumber = "5493512131842";
const demoReviews = [
  { reviewer_name: "Sol (ficticio)", comment: "Alquilé un departamento y me acompañaron con mucha paciencia. La atención fue cálida y todo quedó claro desde el primer día.", quality_rating: 5, attention_rating: 5, price_rating: 4 },
  { reviewer_name: "Nico (ficticio)", comment: "Vendí mi casa con OLÁ. Me explicaron cada paso y estuvieron atentos durante todo el proceso.", quality_rating: 5, attention_rating: 5, price_rating: 4 },
  { reviewer_name: "Meli (ficticio)", comment: "Encontré un lote para mi proyecto. Me pasaron información completa y respondieron rápido todas mis consultas.", quality_rating: 5, attention_rating: 5, price_rating: 5 },
  { reviewer_name: "Toto (ficticio)", comment: "Buscábamos un galpón para trabajar y nos ayudaron a comparar opciones sin apurarnos. Muy buen trato.", quality_rating: 4, attention_rating: 5, price_rating: 5 },
  { reviewer_name: "Cami (ficticio)", comment: "La compra de mi departamento fue mucho más simple de lo que esperaba. Me sentí acompañada y bien asesorada.", quality_rating: 5, attention_rating: 5, price_rating: 4 },
  { reviewer_name: "Fran (ficticio)", comment: "Alquilamos una casa y valoramos la rapidez para coordinar visitas y la claridad con las condiciones.", quality_rating: 5, attention_rating: 4, price_rating: 5 },
  { reviewer_name: "Luz (ficticio)", comment: "Vendimos un lote con una atención excelente. Nos mantuvieron al tanto y resolvieron nuestras dudas con amabilidad.", quality_rating: 5, attention_rating: 5, price_rating: 4 }
];
let supabaseClientPromise;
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

async function getSupabaseClient() {
  const url = window.OLA_SUPABASE_URL;
  const key = window.OLA_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!supabaseClientPromise) {
    supabaseClientPromise = import("https://esm.sh/@supabase/supabase-js@2")
      .then(({ createClient }) => createClient(url, key))
      .catch((error) => {
        supabaseClientPromise = null;
        throw error;
      });
  }
  return supabaseClientPromise;
}

function renderReviewCards(reviews) {
  if (!reviews.length) {
    reviewList.innerHTML = '<p class="review-empty">Todavía no hay opiniones publicadas. ¡Podés ser la primera persona en compartir la tuya!</p>';
    return;
  }
  reviewList.innerHTML = reviews.map((review) => {
    const rating = (label, value) => `
      <span class="review-rating">${label}
        <span class="review-stars" aria-label="${value} de 5 estrellas">${"★".repeat(value)}${"☆".repeat(5 - value)}</span>
      </span>`;
    const date = review.created_at
      ? new Intl.DateTimeFormat("es-AR", { year: "numeric", month: "short" }).format(new Date(review.created_at))
      : "Ejemplo";
    return `
      <article class="review-card">
        <div class="review-card-top">
          <strong>${escapeHtml(review.reviewer_name)}</strong>
          <span class="review-date">${escapeHtml(date)}</span>
        </div>
        <p class="review-comment">${escapeHtml(review.comment)}</p>
        <div class="review-ratings">
          ${rating("Calidad", Number(review.quality_rating))}
          ${rating("Atención", Number(review.attention_rating))}
          ${rating("Precio", Number(review.price_rating))}
        </div>
      </article>`;
  }).join("");
}

async function loadReviews() {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    renderReviewCards(demoReviews);
    reviewNotice.hidden = false;
    return;
  }
  const { data, error } = await supabase
    .from("customer_reviews")
    .select("reviewer_name,comment,quality_rating,attention_rating,price_rating,created_at")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(7);
  if (error) throw error;
  const reviews = data || [];
  renderReviewCards(reviews.length ? reviews : demoReviews);
  reviewNotice.hidden = reviews.length > 0;
  if (!reviews.length) {
    reviewNotice.textContent = "Aún no hay opiniones reales aprobadas. Las reseñas y apodos siguientes son ficticios y solo sirven como demostración.";
  }
}

document.querySelector("#reviews-trigger").addEventListener("click", async () => {
  renderReviewCards(demoReviews);
  reviewNotice.hidden = false;
  reviewNotice.textContent = "Reseñas y apodos ficticios, creados solo como demostración. No corresponden a clientes reales.";
  reviewStatus.className = "review-status";
  reviewsDialog.showModal();
  try {
    await loadReviews();
  } catch (error) {
    console.error("No se pudieron cargar las opiniones aprobadas:", error);
    reviewStatus.textContent = "No se pudieron actualizar las opiniones. Probá de nuevo más tarde.";
    reviewStatus.className = "review-status is-visible is-error";
  }
});

document.querySelector("#reviews-close").addEventListener("click", () => reviewsDialog.close());
reviewsDialog.addEventListener("click", (event) => {
  if (event.target === reviewsDialog) reviewsDialog.close();
});

document.querySelector("#review-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  reviewStatus.className = "review-status";
  const submitButton = document.querySelector("#review-submit");
  submitButton.disabled = true;
  try {
    const supabase = await getSupabaseClient();
    if (!supabase) {
      throw new Error("El envío de opiniones se habilita al conectar Supabase. Revisá la guía de configuración del proyecto.");
    }
    const formData = new FormData(form);
    const review = {
      reviewer_name: String(formData.get("reviewerName")).trim(),
      comment: String(formData.get("comment")).trim(),
      quality_rating: Number(formData.get("qualityRating")),
      attention_rating: Number(formData.get("attentionRating")),
      price_rating: Number(formData.get("priceRating")),
      is_approved: false
    };
    const { error } = await supabase.from("customer_reviews").insert(review);
    if (error) throw error;
    form.reset();
    reviewStatus.textContent = "¡Gracias! Tu opinión quedó pendiente de revisión antes de publicarse.";
    reviewStatus.className = "review-status is-visible";
  } catch (error) {
    reviewStatus.textContent = error.message || "No se pudo enviar la opinión. Probá nuevamente.";
    reviewStatus.className = "review-status is-visible is-error";
  } finally {
    submitButton.disabled = false;
  }
});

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
  const supabase = await getSupabaseClient();
  if (!supabase) return;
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
    initializeProperties();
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
