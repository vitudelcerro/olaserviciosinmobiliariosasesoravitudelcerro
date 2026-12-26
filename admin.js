const url = window.OLA_SUPABASE_URL;
const anonKey = window.OLA_SUPABASE_ANON_KEY;
const modeBadge = document.querySelector("#mode-badge");
const loginPanel = document.querySelector("#login-panel");
const deniedPanel = document.querySelector("#denied-panel");
const dashboard = document.querySelector("#dashboard");
const loginStatus = document.querySelector("#login-status");
const dashboardStatus = document.querySelector("#dashboard-status");
const list = document.querySelector("#property-list");
const signOutButton = document.querySelector("#sign-out");

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
});
document.querySelector("#login-form").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches("input")) {
    event.preventDefault();
    document.querySelector("#login-button").click();
  }
});

function showStatus(element, message, isError = false) {
  element.textContent = message;
  element.className = `status is-visible${isError ? " is-error" : ""}`;
}

function clearStatus(element) {
  element.textContent = "";
  element.className = "status";
}

function isAdmin(session) {
  return session?.user?.app_metadata?.role === "admin";
}

function makePropertyRow(property, supabase) {
  const row = document.createElement("article");
  row.className = "property-row";
  const details = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = property.title;
  const summary = document.createElement("p");
  summary.textContent = `${property.operation === "Comprar" ? "Venta" : "Alquiler"} · ${property.location} · ${property.price}`;
  const remove = document.createElement("button");
  remove.className = "button button-danger";
  remove.type = "button";
  remove.textContent = "Eliminar";
  remove.addEventListener("click", async () => {
    if (!window.confirm(`¿Eliminar "${property.title}" del catálogo?`)) return;
    remove.disabled = true;
    try {
      const { error } = await supabase.from("properties").delete().eq("id", property.id);
      if (error) throw error;
      if (property.image_path) {
        const { error: storageError } = await supabase.storage
          .from("property-images")
          .remove([property.image_path]);
        if (storageError) {
          showStatus(dashboardStatus, `La propiedad se eliminó, pero no se pudo borrar su imagen: ${storageError.message}`, true);
        } else {
          showStatus(dashboardStatus, "Propiedad eliminada.");
        }
      } else {
        showStatus(dashboardStatus, "Propiedad eliminada.");
      }
      await refreshProperties(supabase);
    } catch (error) {
      showStatus(dashboardStatus, `No se pudo eliminar: ${error.message}`, true);
    } finally {
      remove.disabled = false;
    }
  });
  details.append(title, summary);
  row.append(details, remove);
  return row;
}

async function refreshProperties(supabase) {
  list.replaceChildren();
  const { data, error } = await supabase
    .from("properties")
    .select("id,title,operation,location,price,image_path,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!data.length) {
    const empty = document.createElement("p");
    empty.className = "empty-list";
    empty.textContent = "Todavía no hay propiedades publicadas.";
    list.append(empty);
    return;
  }
  list.append(...data.map((property) => makePropertyRow(property, supabase)));
}

function makeReviewRow(review, supabase) {
  const row = document.createElement("article");
  row.className = "property-row review-admin-row";
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = review.reviewer_name;
  const comment = document.createElement("p");
  comment.textContent = review.comment;
  const ratings = document.createElement("p");
  ratings.textContent = `Calidad ${review.quality_rating}/5 · Atención ${review.attention_rating}/5 · Precio ${review.price_rating}/5 · ${review.is_approved ? "Publicada" : "Pendiente"}`;
  details.append(name, comment, ratings);

  const actions = document.createElement("div");
  actions.className = "review-admin-actions";
  if (!review.is_approved) {
    const approve = document.createElement("button");
    approve.className = "button button-primary";
    approve.type = "button";
    approve.textContent = "Aprobar";
    approve.addEventListener("click", async () => {
      approve.disabled = true;
      try {
        const { error } = await supabase.from("customer_reviews").update({ is_approved: true }).eq("id", review.id);
        if (error) throw error;
        await refreshReviews(supabase);
        showStatus(dashboardStatus, "Opinión aprobada y visible en el sitio.");
      } catch (error) {
        showStatus(dashboardStatus, `No se pudo aprobar: ${error.message}`, true);
      } finally {
        approve.disabled = false;
      }
    });
    actions.append(approve);
  }

  const remove = document.createElement("button");
  remove.className = "button button-danger";
  remove.type = "button";
  remove.textContent = review.is_approved ? "Eliminar" : "Rechazar";
  remove.addEventListener("click", async () => {
    const action = review.is_approved ? "eliminar esta opinión" : "rechazar y eliminar esta opinión";
    if (!window.confirm(`¿Querés ${action}?`)) return;
    remove.disabled = true;
    try {
      const { error } = await supabase.from("customer_reviews").delete().eq("id", review.id);
      if (error) throw error;
      await refreshReviews(supabase);
      showStatus(dashboardStatus, "Opinión eliminada.");
    } catch (error) {
      showStatus(dashboardStatus, `No se pudo eliminar: ${error.message}`, true);
    } finally {
      remove.disabled = false;
    }
  });
  actions.append(remove);
  row.append(details, actions);
  return row;
}

async function refreshReviews(supabase) {
  const reviewList = document.querySelector("#review-list");
  reviewList.replaceChildren();
  const { data, error } = await supabase
    .from("customer_reviews")
    .select("id,reviewer_name,comment,quality_rating,attention_rating,price_rating,is_approved,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!data.length) {
    const empty = document.createElement("p");
    empty.className = "empty-list";
    empty.textContent = "Todavía no hay opiniones enviadas.";
    reviewList.append(empty);
    return;
  }
  reviewList.append(...data.map((review) => makeReviewRow(review, supabase)));
}

function validateImageUrl(value) {
  if (!value) return "";
  const parsed = new URL(value);
  if (parsed.protocol !== "https:") throw new Error("La URL de imagen debe comenzar con https://.");
  return parsed.href;
}

async function uploadImage(supabase, file) {
  if (!file || file.size === 0) return { image: "", image_path: "" };
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("La imagen debe ser JPG, PNG o WebP.");
  }
  if (file.size > 8 * 1024 * 1024) throw new Error("La imagen no puede superar los 8 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "img";
  const imagePath = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from("property-images")
    .upload(imagePath, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from("property-images").getPublicUrl(imagePath);
  return { image: data.publicUrl, image_path: imagePath };
}

async function startPanel(supabase, session) {
  clearStatus(loginStatus);
  loginPanel.hidden = Boolean(session);
  signOutButton.hidden = !session;
  deniedPanel.hidden = !session || isAdmin(session);
  dashboard.hidden = !isAdmin(session);
  if (!session) {
    modeBadge.textContent = "Sesión cerrada";
    return;
  }
  if (!isAdmin(session)) {
    modeBadge.textContent = "Sin permisos";
    return;
  }
  modeBadge.textContent = "Supabase · Asesor";
  try {
    await Promise.all([refreshProperties(supabase), refreshReviews(supabase)]);
  } catch (error) {
    showStatus(dashboardStatus, `No se pudieron cargar los datos del panel: ${error.message}`, true);
  }
}

async function initialize() {
  if (!url || !anonKey) {
    modeBadge.textContent = "Falta configurar Supabase";
    document.querySelectorAll("#login-form input, #login-button").forEach((control) => {
      control.disabled = true;
    });
    showStatus(loginStatus, "Completá la URL del proyecto y la clave pública en supabase-config.js para habilitar el acceso.", true);
    return;
  }

  modeBadge.textContent = "Conectando…";
  try {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabase = createClient(url, anonKey);
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    await startPanel(supabase, data.session);
    supabase.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => startPanel(supabase, session));
    });

    document.querySelector("#login-button").addEventListener("click", async () => {
      clearStatus(loginStatus);
      const button = document.querySelector("#login-button");
      const form = document.querySelector("#login-form");
      if (!form.reportValidity()) return;
      button.disabled = true;
      try {
        const formData = new FormData(form);
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: String(formData.get("email")).trim(),
          password: String(formData.get("password"))
        });
        if (loginError) throw loginError;
        await startPanel(supabase, loginData.session);
      } catch (error) {
        showStatus(loginStatus, `No se pudo iniciar sesión: ${error.message}`, true);
      } finally {
        button.disabled = false;
      }
    });

    signOutButton.addEventListener("click", async () => {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) showStatus(dashboardStatus, `No se pudo cerrar sesión: ${signOutError.message}`, true);
    });

    document.querySelector("#property-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      clearStatus(dashboardStatus);
      const button = document.querySelector("#publish-button");
      button.disabled = true;
      let uploadedPath = "";
      try {
        const formData = new FormData(event.currentTarget);
        const file = formData.get("photo");
        const imageUrl = validateImageUrl(String(formData.get("imageUrl") || "").trim());
        const uploaded = file && file.size
          ? await uploadImage(supabase, file)
          : { image: imageUrl || "assets/house-coast.svg", image_path: "" };
        uploadedPath = uploaded.image_path;
        const property = {
          title: String(formData.get("title")).trim(),
          operation: String(formData.get("operation")),
          location: String(formData.get("location")).trim(),
          type: String(formData.get("type")),
          price: String(formData.get("price")).trim(),
          beds: Number(formData.get("beds")),
          baths: Number(formData.get("baths")),
          area: Number(formData.get("area")),
          image: uploaded.image,
          image_path: uploaded.image_path,
          description: String(formData.get("description") || "").trim()
        };
        const { error } = await supabase.from("properties").insert(property);
        if (error) throw error;
        form.reset();
        showStatus(dashboardStatus, "Propiedad publicada en el catálogo.");
        try {
          await refreshProperties(supabase);
        } catch (error) {
          showStatus(dashboardStatus, `La propiedad se publicó, pero no se pudo actualizar la lista: ${error.message}`, true);
        }
      } catch (error) {
        if (uploadedPath) {
          const { error: cleanupError } = await supabase.storage.from("property-images").remove([uploadedPath]);
          if (cleanupError) console.error("No se pudo limpiar una imagen que no llegó a publicarse:", cleanupError);
        }
        showStatus(dashboardStatus, `No se pudo publicar: ${error.message}`, true);
      } finally {
        button.disabled = false;
      }
    });

    document.querySelector("#refresh-button").addEventListener("click", async () => {
      clearStatus(dashboardStatus);
      try {
        await refreshProperties(supabase);
      } catch (error) {
        showStatus(dashboardStatus, `No se pudieron actualizar las propiedades: ${error.message}`, true);
      }
    });

    document.querySelector("#review-refresh-button").addEventListener("click", async () => {
      clearStatus(dashboardStatus);
      try {
        await refreshReviews(supabase);
      } catch (error) {
        showStatus(dashboardStatus, `No se pudieron actualizar las opiniones: ${error.message}`, true);
      }
    });

    document.querySelector("#export-button").addEventListener("click", async () => {
      clearStatus(dashboardStatus);
      try {
        const { data: properties, error: exportError } = await supabase
          .from("properties")
          .select("title,operation,location,type,price,beds,baths,area,image,description")
          .order("created_at", { ascending: false });
        if (exportError) throw exportError;
        const blob = new Blob([JSON.stringify(properties, null, 2)], { type: "application/json" });
        const download = document.createElement("a");
        const objectUrl = URL.createObjectURL(blob);
        download.href = objectUrl;
        download.download = "ola-propiedades.json";
        download.click();
        URL.revokeObjectURL(objectUrl);
      } catch (error) {
        showStatus(dashboardStatus, `No se pudo exportar: ${error.message}`, true);
      }
    });
  } catch (error) {
    modeBadge.textContent = "Error de conexión";
    showStatus(loginStatus, `No se pudo conectar con Supabase: ${error.message}`, true);
  }
}

initialize();
