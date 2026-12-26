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
const voiceStatus = document.querySelector("#voice-status");
const reviewsDialog = document.querySelector("#reviews-dialog");
const reviewList = document.querySelector("#review-list");
const reviewStatus = document.querySelector("#review-status");
const favorites = new Set();
const whatsappNumber = "5493512131842";
let supabaseClientPromise;
let operation = "Comprar";
let searchTerm = "";
let propertyType = "Todas";
let showFavorites = false;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;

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
        <a
          class="map-link"
          href="${googleMapsLink(property)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver zona de ${escapeHtml(property.title)} en Google Maps"
        >Ver zona en Google Maps <span aria-hidden="true">↗</span></a>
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

function googleMapsLink(property) {
  const coordinates = Number.isFinite(Number(property.latitude))
    && Number.isFinite(Number(property.longitude))
    && property.latitude !== null
    && property.longitude !== null
    ? `${property.latitude},${property.longitude}`
    : property.location;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`;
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
    renderReviewCards([]);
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
  renderReviewCards(reviews);
}

document.querySelector("#reviews-trigger").addEventListener("click", async () => {
  renderReviewCards([]);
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
      <a class="map-link dialog-map-link" href="${googleMapsLink(property)}" target="_blank" rel="noopener noreferrer">Ver zona en Google Maps <span aria-hidden="true">↗</span></a>
      <a class="contact-button" href="${whatsappLink(`Hola, quisiera más información sobre ${property.title} en ${property.location}.`)}" target="_blank" rel="noopener noreferrer">Consultar por esta propiedad <span>↗</span></a>
      <button class="voice-button primary dialog-speak" type="button" data-speak-property="${escapeHtml(property.id)}">Escuchar esta propiedad</button>
    </div>
  `;
  dialog.showModal();
}

function speak(text) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    voiceStatus.textContent = "La lectura en voz alta no está disponible en este navegador. Podés usar el lector de pantalla del dispositivo.";
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((item) => /^es-AR/i.test(item.lang))
    || voices.find((item) => /^es([_-]|$)/i.test(item.lang));
  utterance.lang = voice?.lang || "es-AR";
  if (voice) utterance.voice = voice;
  voiceStatus.textContent = "Preparando lectura en voz alta.";
  utterance.onstart = () => {
    voiceStatus.textContent = "Reproduciendo lectura. Usá “Detener audio” para interrumpirla.";
  };
  utterance.onend = () => {
    voiceStatus.textContent = "Terminó la lectura. Podés escuchar otra vez o seguir usando el lector de pantalla.";
  };
  utterance.onerror = (event) => {
    if (event.error !== "canceled" && event.error !== "interrupted") {
      voiceStatus.textContent = "No se pudo reproducir la voz. Revisá el volumen y la función de texto a voz del dispositivo, o usá su lector de pantalla.";
    }
  };
  window.speechSynthesis.speak(utterance);
}

function propertySpeech(property) {
  return `${property.title}. ${property.operation === "Comprar" ? "En venta" : "En alquiler"}. ${property.location}. ${property.type}. Precio: ${property.price}. ${property.beds} dormitorios, ${property.baths} baños, ${property.area} metros cuadrados. ${property.description}`;
}

function startVoiceSearch() {
  if (!SpeechRecognition) {
    voiceStatus.textContent = "La búsqueda por voz no está disponible en este navegador. Podés escribir en el campo Ubicación o usar el lector de pantalla.";
    return;
  }

  recognition?.abort();
  recognition = new SpeechRecognition();
  recognition.lang = "es-AR";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.onstart = () => {
    voiceStatus.textContent = "Te escucho. Decí una ciudad, barrio o dirección.";
  };
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();
    document.querySelector("#location-input").value = transcript;
    searchTerm = transcript.toLocaleLowerCase("es-AR");
    showFavorites = false;
    document.querySelector("#favorites-filter").setAttribute("aria-pressed", "false");
    renderProperties();
    const results = visibleProperties();
    const response = results.length
      ? `Encontré ${results.length} ${results.length === 1 ? "propiedad" : "propiedades"} para ${transcript}. ${results.map(propertySpeech).join(" Siguiente propiedad. ")}`
      : `No encontré propiedades para ${transcript}. Probá con otra ciudad o barrio.`;
    voiceStatus.textContent = `Resultados para: ${transcript}. Iniciando lectura.`;
    speak(response);
    document.querySelector("#propiedades").scrollIntoView({ behavior: "smooth" });
  };
  recognition.onerror = (event) => {
    if (event.error === "aborted") return;
    const message = event.error === "not-allowed"
      ? "No se dio permiso para usar el micrófono. Podés escribir la búsqueda o usar el lector de pantalla."
      : "No se entendió la búsqueda. Intentá de nuevo o escribí una ubicación.";
    voiceStatus.textContent = message;
  };
  recognition.onend = () => {
    if (voiceStatus.textContent.startsWith("Te escucho.")) {
      voiceStatus.textContent = "No se recibió una búsqueda. Intentá de nuevo o escribí una ubicación.";
    }
  };
  recognition.start();
}

document.querySelector("#read-properties").addEventListener("click", () => {
  const results = visibleProperties();
  if (!results.length) {
    speak("No encontramos propiedades con los filtros seleccionados.");
    return;
  }
  speak(`Encontramos ${results.length} ${results.length === 1 ? "propiedad" : "propiedades"}. ${results.map(propertySpeech).join(" Siguiente propiedad. ")}`);
});

document.querySelector("#voice-search").addEventListener("click", startVoiceSearch);
document.querySelector("#stop-voice").addEventListener("click", () => {
  window.speechSynthesis?.cancel();
  recognition?.abort();
  voiceStatus.textContent = "Audio detenido.";
});
dialogContent.addEventListener("click", (event) => {
  const button = event.target.closest("[data-speak-property]");
  if (!button) return;
  const property = properties.find((item) => String(item.id) === button.dataset.speakProperty);
  if (property) speak(propertySpeech(property));
});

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
  if (event.target.closest("a")) return;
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

const installButton = document.querySelector("#install-app");
const installStatus = document.querySelector("#install-status");
let deferredInstallPrompt;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    installStatus.textContent = "Para instalar, abrí el menú del navegador y elegí Instalar app o Añadir a pantalla de inicio.";
    return;
  }

  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  installStatus.textContent = outcome === "accepted"
    ? "Se inició la instalación de OLÁ."
    : "La instalación se canceló. Podés volver a intentarlo desde este botón.";
  deferredInstallPrompt = null;
  installButton.hidden = outcome === "accepted";
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
  installStatus.textContent = "OLÁ quedó instalada en tu dispositivo.";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("No se pudo registrar la aplicación para uso sin conexión:", error);
    });
  });
}

renderProperties();
