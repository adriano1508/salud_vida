const titles = {
  dashboard: ["Panel", "Resumen operativo de la plataforma."],
  citas: ["Citas", "Reserva, consulta y cancela citas medicas."],
  historial: ["Historial", "Registra y consulta informacion clinica basica."],
  farmacia: ["Farmacia", "Administra inventario y alertas de stock."]
};

const state = {
  token: localStorage.getItem("saludVidaToken") || "",
  user: localStorage.getItem("saludVidaUser") || ""
};

const $ = (selector) => document.querySelector(selector);

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2600);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: state.token ? `Bearer ${state.token}` : "",
      ...(options.headers || {})
    }
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Error en la solicitud");
  }

  return payload;
}

function formToJson(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function updateSession() {
  $("#sessionUser").textContent = state.user || "Sin sesion";
  $("#loginButton").textContent = state.token ? "Cerrar sesion" : "Ingresar";
}

async function login() {
  if (state.token) {
    localStorage.removeItem("saludVidaToken");
    localStorage.removeItem("saludVidaUser");
    state.token = "";
    state.user = "";
    updateSession();
    toast("Sesion cerrada");
    return;
  }

  const payload = await api("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: "admin@saludvida.local",
      password: "demo"
    })
  });

  state.token = payload.token;
  state.user = payload.user.name;
  localStorage.setItem("saludVidaToken", state.token);
  localStorage.setItem("saludVidaUser", state.user);
  updateSession();
  toast("Sesion iniciada con login local demo");
}

function switchView(view) {
  document.querySelectorAll(".view").forEach((item) => item.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
  document.getElementById(view).classList.add("active");
  document.querySelector(`[data-view="${view}"]`).classList.add("active");
  $("#pageTitle").textContent = titles[view][0];
  $("#pageSubtitle").textContent = titles[view][1];
}

async function loadStatus() {
  const payload = await api("/api/v1/status");
  const services = [payload.gateway, ...payload.services];

  $("#serviceStatus").innerHTML = services
    .map((service) => {
      const status = service.status === "ok" ? "ok" : "danger";
      const name = service.name || "api-gateway";
      return `
        <article class="item">
          <div class="item-header">
            <h3>${name}</h3>
            <span class="badge ${status}">${service.status}</span>
          </div>
          <p>Puerto: ${service.port}</p>
        </article>
      `;
    })
    .join("");
}

async function loadSchedules() {
  const payload = await api("/api/v1/citas/disponibilidad");
  const available = payload.data.filter((item) => item.disponible);
  $("#scheduleSelect").innerHTML = available
    .map((item) => `<option value="${item.id}">${item.fecha} ${item.hora} - ${item.especialidad} - ${item.sede}</option>`)
    .join("");
}

async function loadAppointments() {
  const payload = await api("/api/v1/citas");
  $("#appointmentsList").innerHTML =
    payload.data
      .map((item) => {
        const horario = item.horario || {};
        const statusClass = item.estado === "confirmada" ? "ok" : "danger";
        const cancelButton =
          item.estado === "confirmada" ? `<button data-cancel="${item.id}">Cancelar</button>` : "";

        return `
          <article class="item">
            <div class="item-header">
              <div>
                <h3>${item.paciente}</h3>
                <p>${item.documento} · ${item.telefono}</p>
                <p>${horario.fecha || ""} ${horario.hora || ""} · ${horario.especialidad || ""}</p>
                <p>${horario.sede || ""} · ${horario.medico || ""}</p>
              </div>
              <span class="badge ${statusClass}">${item.estado}</span>
            </div>
            ${cancelButton}
          </article>
        `;
      })
      .join("") || "<p>No hay citas registradas.</p>";

  document.querySelectorAll("[data-cancel]").forEach((button) => {
    button.addEventListener("click", async () => {
      await api(`/api/v1/citas/${button.dataset.cancel}/cancelar`, { method: "PUT" });
      toast("Cita cancelada");
      await loadAll();
    });
  });
}

async function loadHistory() {
  const payload = await api("/api/v1/historial");
  $("#historyList").innerHTML =
    payload.data
      .map(
        (item) => `
          <article class="item">
            <h3>${item.paciente}</h3>
            <p>${item.documento} · ${formatDate(item.creadoEn)}</p>
            <p><strong>Diagnostico:</strong> ${item.diagnostico}</p>
            <p><strong>Tratamiento:</strong> ${item.tratamiento}</p>
            <p>${item.notas}</p>
          </article>
        `
      )
      .join("") || "<p>No hay historiales registrados.</p>";
}

async function loadMedicines() {
  const payload = await api("/api/v1/farmacia/stock");
  $("#medicineList").innerHTML =
    payload.data
      .map((item) => {
        const badge = item.alerta ? `<span class="badge warn">Stock bajo</span>` : `<span class="badge ok">Stock ok</span>`;
        return `
          <article class="item">
            <div class="item-header">
              <div>
                <h3>${item.nombre}</h3>
                <p>${item.categoria} · ${item.sede}</p>
                <p>Stock: ${item.stock} · Minimo: ${item.stockMinimo}</p>
              </div>
              ${badge}
            </div>
          </article>
        `;
      })
      .join("") || "<p>No hay medicamentos registrados.</p>";
}

async function loadStats() {
  const [citas, historial, farmacia] = await Promise.all([
    api("/api/v1/citas"),
    api("/api/v1/historial"),
    api("/api/v1/farmacia/stock")
  ]);

  $("#statCitas").textContent = citas.data.length;
  $("#statHistorial").textContent = historial.data.length;
  $("#statFarmacia").textContent = farmacia.data.length;
  $("#statAlertas").textContent = farmacia.data.filter((item) => item.alerta).length;
}

async function loadAll() {
  await Promise.all([loadStatus(), loadSchedules(), loadAppointments(), loadHistory(), loadMedicines(), loadStats()]);
}

function bindEvents() {
  $("#loginButton").addEventListener("click", () => login().catch((error) => toast(error.message)));
  $("#refreshStatus").addEventListener("click", () => loadStatus().catch((error) => toast(error.message)));
  $("#refreshAppointments").addEventListener("click", () => loadAppointments().catch((error) => toast(error.message)));
  $("#refreshHistory").addEventListener("click", () => loadHistory().catch((error) => toast(error.message)));
  $("#refreshMedicines").addEventListener("click", () => loadMedicines().catch((error) => toast(error.message)));

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  $("#appointmentForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    await api("/api/v1/citas", {
      method: "POST",
      body: JSON.stringify(formToJson(event.currentTarget))
    });
    event.currentTarget.reset();
    toast("Cita registrada");
    await loadAll();
  });

  $("#historyForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    await api("/api/v1/historial", {
      method: "POST",
      body: JSON.stringify(formToJson(event.currentTarget))
    });
    event.currentTarget.reset();
    toast("Historial guardado");
    await loadAll();
  });

  $("#medicineForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    await api("/api/v1/farmacia/stock", {
      method: "POST",
      body: JSON.stringify(formToJson(event.currentTarget))
    });
    event.currentTarget.reset();
    toast("Medicamento agregado");
    await loadAll();
  });
}

bindEvents();
updateSession();
loadAll().catch((error) => toast(error.message));
