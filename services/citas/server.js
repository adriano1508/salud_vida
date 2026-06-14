const http = require("node:http");
const path = require("node:path");
const { nextId, parsePath, readBody, readJsonFile, sendJson, writeJsonFile } = require("../../shared/http");

const port = Number(process.env.PORT || 4001);
const dataFile = path.join(__dirname, "..", "..", "data", "citas.json");
const initialData = {
  sedes: ["H.I. Los Olivos", "H. San Miguel", "H.I. Comas"],
  especialidades: [
    "Medicina general",
    "Medicina interna",
    "Medicina familiar",
    "Ginecologia y obstetricia",
    "Pediatria",
    "Traumatologia",
    "Cardiologia",
    "Neurologia",
    "Dermatologia",
    "Oftalmologia",
    "Otorrinolaringologia",
    "Gastroenterologia",
    "Endocrinologia",
    "Neumologia",
    "Urologia",
    "Nefrologia",
    "Psiquiatria",
    "Psicologia",
    "Odontologia",
    "Nutricion",
    "Laboratorio clinico",
    "Radiologia",
    "Ecografia",
    "Emergencia"
  ],
  categoriasEspecialidades: [
    {
      categoria: "Atencion primaria",
      especialidades: ["Medicina general", "Medicina interna", "Medicina familiar", "Pediatria", "Ginecologia y obstetricia"]
    },
    {
      categoria: "Especialidades medicas",
      especialidades: [
        "Cardiologia",
        "Neurologia",
        "Dermatologia",
        "Gastroenterologia",
        "Endocrinologia",
        "Neumologia",
        "Nefrologia",
        "Urologia",
        "Psiquiatria"
      ]
    },
    {
      categoria: "Especialidades quirurgicas y apoyo",
      especialidades: ["Traumatologia", "Oftalmologia", "Otorrinolaringologia", "Odontologia", "Nutricion", "Psicologia"]
    },
    {
      categoria: "Diagnostico y emergencia",
      especialidades: ["Laboratorio clinico", "Radiologia", "Ecografia", "Emergencia"]
    }
  ],
  capacidadNormal: 30,
  capacidadEmergenciaGrave: 10,
  citas: []
};
let requestCount = 0;

function loadData() {
  const data = readJsonFile(dataFile, initialData);
  return {
    ...initialData,
    ...data,
    sedes: data.sedes || initialData.sedes,
    especialidades: data.especialidades || initialData.especialidades,
    categoriasEspecialidades: data.categoriasEspecialidades || initialData.categoriasEspecialidades,
    citas: data.citas || []
  };
}

function saveData(data) {
  writeJsonFile(dataFile, data);
}

function activeCitas(data, sede, especialidad, tipoAtencion) {
  return data.citas.filter((cita) => {
    return (
      cita.estado === "confirmada" &&
      cita.sede === sede &&
      cita.especialidad === especialidad &&
      (tipoAtencion ? cita.tipoAtencion === tipoAtencion : true)
    );
  });
}

function availabilityFor(data, sede, especialidad) {
  const normalUsados = activeCitas(data, sede, especialidad, "normal").length;
  const emergenciaUsados = activeCitas(data, sede, especialidad, "emergencia_grave").length;

  return {
    id: `${sede}__${especialidad}`,
    sede,
    especialidad,
    capacidadNormal: data.capacidadNormal,
    capacidadEmergenciaGrave: data.capacidadEmergenciaGrave,
    cuposNormalesDisponibles: Math.max(data.capacidadNormal - normalUsados, 0),
    cuposEmergenciaDisponibles: Math.max(data.capacidadEmergenciaGrave - emergenciaUsados, 0),
    pacientesNormales: normalUsados,
    pacientesEmergenciaGrave: emergenciaUsados
  };
}

function allAvailability(data) {
  return data.sedes.flatMap((sede) => {
    return data.especialidades.map((especialidad) => availabilityFor(data, sede, especialidad));
  });
}

function findEmergencyDerivation(data, sede, especialidad) {
  return data.sedes
    .filter((candidate) => candidate !== sede)
    .map((candidate) => availabilityFor(data, candidate, especialidad))
    .find((availability) => availability.cuposEmergenciaDisponibles > 0);
}

const server = http.createServer(async (req, res) => {
  requestCount += 1;
  const url = parsePath(req);

  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (url.pathname === "/health") return sendJson(res, 200, { status: "ok", service: "citas" });
  if (url.pathname === "/metrics") {
    res.writeHead(200, { "content-type": "text/plain; version=0.0.4" });
    return res.end(`salud_vida_citas_requests_total ${requestCount}\n`);
  }

  if (url.pathname === "/api/v1/citas/disponibilidad" && req.method === "GET") {
    const data = loadData();
    const sede = url.searchParams.get("sede");
    const especialidad = url.searchParams.get("especialidad");

    let disponibilidad = allAvailability(data);
    if (sede) disponibilidad = disponibilidad.filter((item) => item.sede.toLowerCase().includes(sede.toLowerCase()));
    if (especialidad) {
      disponibilidad = disponibilidad.filter((item) => item.especialidad.toLowerCase().includes(especialidad.toLowerCase()));
    }

    return sendJson(res, 200, {
      sedes: data.sedes,
      especialidades: data.especialidades,
      categoriasEspecialidades: data.categoriasEspecialidades,
      data: disponibilidad
    });
  }

  if (url.pathname === "/api/v1/citas" && req.method === "GET") {
    const data = loadData();
    return sendJson(res, 200, { data: data.citas });
  }

  if (url.pathname === "/api/v1/citas" && req.method === "POST") {
    const body = await readBody(req);
    const data = loadData();
    const tipoAtencion = body.tipoAtencion === "emergencia_grave" ? "emergencia_grave" : "normal";

    if (!body.paciente || !body.documento || !body.telefono || !body.sede || !body.especialidad) {
      return sendJson(res, 400, { error: "Paciente, documento, telefono, sede y especialidad son obligatorios" });
    }

    if (!data.sedes.includes(body.sede)) {
      return sendJson(res, 404, { error: "Sede no encontrada" });
    }

    if (!data.especialidades.includes(body.especialidad)) {
      return sendJson(res, 404, { error: "Especialidad no encontrada" });
    }

    let sedeFinal = body.sede;
    let derivacion = null;
    const disponibilidad = availabilityFor(data, body.sede, body.especialidad);

    if (tipoAtencion === "normal" && disponibilidad.cuposNormalesDisponibles <= 0) {
      return sendJson(res, 409, { error: "La sede ya alcanzo los 30 pacientes para esta especialidad" });
    }

    if (tipoAtencion === "emergencia_grave" && disponibilidad.cuposEmergenciaDisponibles <= 0) {
      const alternativa = findEmergencyDerivation(data, body.sede, body.especialidad);

      if (!alternativa) {
        return sendJson(res, 409, {
          error: "Todas las sedes estan llenas para emergencias graves en esta especialidad"
        });
      }

      sedeFinal = alternativa.sede;
      derivacion = {
        desde: body.sede,
        hacia: alternativa.sede,
        motivo: "La sede seleccionada ya ocupo los 10 cupos de emergencia grave"
      };
    }

    const cita = {
      id: nextId(data.citas),
      paciente: String(body.paciente).trim(),
      documento: String(body.documento).trim(),
      telefono: String(body.telefono).trim(),
      sede: sedeFinal,
      sedeSolicitada: body.sede,
      especialidad: body.especialidad,
      tipoAtencion,
      derivacion,
      estado: "confirmada",
      creadaEn: new Date().toISOString()
    };

    data.citas.push(cita);
    saveData(data);

    return sendJson(res, 201, { data: cita });
  }

  const cancelMatch = url.pathname.match(/^\/api\/v1\/citas\/(\d+)\/cancelar$/);
  if (cancelMatch && req.method === "PUT") {
    const data = loadData();
    const cita = data.citas.find((item) => Number(item.id) === Number(cancelMatch[1]));

    if (!cita) return sendJson(res, 404, { error: "Cita no encontrada" });

    cita.estado = "cancelada";
    saveData(data);

    return sendJson(res, 200, { data: cita });
  }

  if (url.pathname === "/api/v1/citas" && req.method === "DELETE") {
    const body = await readBody(req);
    const ids = Array.isArray(body.ids) ? body.ids.map(Number) : [];

    if (!ids.length) return sendJson(res, 400, { error: "Debes seleccionar al menos una cita para eliminar" });

    const data = loadData();
    const before = data.citas.length;
    data.citas = data.citas.filter((cita) => !ids.includes(Number(cita.id)));
    saveData(data);

    return sendJson(res, 200, { deleted: before - data.citas.length, data: data.citas });
  }

  const deleteMatch = url.pathname.match(/^\/api\/v1\/citas\/(\d+)$/);
  if (deleteMatch && req.method === "DELETE") {
    const data = loadData();
    const before = data.citas.length;
    data.citas = data.citas.filter((item) => Number(item.id) !== Number(deleteMatch[1]));

    if (data.citas.length === before) return sendJson(res, 404, { error: "Cita no encontrada" });

    saveData(data);
    return sendJson(res, 200, { deleted: 1, data: data.citas });
  }

  return sendJson(res, 404, { error: "Ruta de citas no encontrada" });
});

server.listen(port, () => {
  console.log(`Microservicio Citas en http://localhost:${port}`);
});
