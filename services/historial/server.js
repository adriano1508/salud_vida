const http = require("node:http");
const path = require("node:path");
const { nextId, parsePath, readBody, readJsonFile, sendJson, writeJsonFile } = require("../../shared/http");

const port = Number(process.env.PORT || 4002);
const dataFile = path.join(__dirname, "..", "..", "data", "historial.json");
const farmaciaFile = path.join(__dirname, "..", "..", "data", "farmacia.json");
const initialData = { historiales: [], reportes: [] };
const initialFarmaciaData = { medicamentos: [] };
let requestCount = 0;

function loadData() {
  const data = readJsonFile(dataFile, initialData);
  return {
    ...initialData,
    ...data,
    historiales: data.historiales || [],
    reportes: data.reportes || []
  };
}

function saveData(data) {
  writeJsonFile(dataFile, data);
}

function loadFarmaciaData() {
  return readJsonFile(farmaciaFile, initialFarmaciaData);
}

function saveFarmaciaData(data) {
  writeJsonFile(farmaciaFile, data);
}

function buildReporte(historial, correoPaciente) {
  return {
    id: Date.now(),
    codigo: `SV-${String(historial.id).padStart(5, "0")}-${new Date().getFullYear()}`,
    historialId: historial.id,
    paciente: historial.paciente,
    documento: historial.documento,
    correoPaciente: correoPaciente || historial.correoPaciente || "",
    diagnostico: historial.diagnostico,
    tratamiento: historial.tratamiento,
    notas: historial.notas,
    entregaMedicamento: historial.entregaMedicamento || null,
    estado: "pendiente_recojo",
    emitidoEn: new Date().toISOString()
  };
}

const server = http.createServer(async (req, res) => {
  requestCount += 1;
  const url = parsePath(req);

  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (url.pathname === "/health") return sendJson(res, 200, { status: "ok", service: "historial" });
  if (url.pathname === "/metrics") {
    res.writeHead(200, { "content-type": "text/plain; version=0.0.4" });
    return res.end(`salud_vida_historial_requests_total ${requestCount}\n`);
  }

  if (url.pathname === "/api/v1/historial" && req.method === "GET") {
    const data = loadData();
    const documento = url.searchParams.get("documento");
    let historiales = data.historiales;

    if (documento) {
      historiales = historiales.filter((item) => item.documento === documento);
    }

    return sendJson(res, 200, { data: historiales });
  }

  if (url.pathname === "/api/v1/historial/reportes" && req.method === "GET") {
    const data = loadData();
    return sendJson(res, 200, { data: data.reportes });
  }

  const reportMatch = url.pathname.match(/^\/api\/v1\/historial\/(\d+)\/reporte$/);
  if (reportMatch && req.method === "POST") {
    const body = await readBody(req);
    const data = loadData();
    const historial = data.historiales.find((item) => Number(item.id) === Number(reportMatch[1]));

    if (!historial) {
      return sendJson(res, 404, { error: "Historial no encontrado" });
    }

    const reporte = buildReporte(historial, body.correoPaciente);
    data.reportes.push(reporte);
    saveData(data);

    return sendJson(res, 201, { data: reporte });
  }

  if (url.pathname === "/api/v1/historial/reportes/eliminar-seleccionados" && req.method === "POST") {
    const body = await readBody(req);
    const ids = Array.isArray(body.ids) ? body.ids.map(Number) : [];

    if (!ids.length) {
      return sendJson(res, 400, { error: "Debes seleccionar al menos un reporte" });
    }

    const data = loadData();
    const before = data.reportes.length;
    data.reportes = data.reportes.filter((reporte) => !ids.includes(Number(reporte.id)));
    saveData(data);

    return sendJson(res, 200, { deleted: before - data.reportes.length, data: data.reportes });
  }

  const deleteReportMatch = url.pathname.match(/^\/api\/v1\/historial\/reportes\/(\d+)\/eliminar$/);
  if (deleteReportMatch && req.method === "POST") {
    const data = loadData();
    const before = data.reportes.length;
    data.reportes = data.reportes.filter((reporte) => Number(reporte.id) !== Number(deleteReportMatch[1]));

    if (data.reportes.length === before) {
      return sendJson(res, 404, { error: "Reporte no encontrado" });
    }

    saveData(data);
    return sendJson(res, 200, { deleted: 1, data: data.reportes });
  }

  if (url.pathname === "/api/v1/historial" && req.method === "POST") {
    const body = await readBody(req);

    if (!body.paciente || !body.documento || !body.diagnostico) {
      return sendJson(res, 400, { error: "Paciente, documento y diagnostico son obligatorios" });
    }

    const data = loadData();
    const farmaciaData = loadFarmaciaData();
    const medicamentoId = Number(body.medicamentoId || 0);
    const cantidadEntregada = Number(body.cantidadEntregada || 0);
    let entregaMedicamento = null;

    if (medicamentoId && cantidadEntregada > 0) {
      const medicamento = farmaciaData.medicamentos.find((item) => Number(item.id) === medicamentoId);

      if (!medicamento) {
        return sendJson(res, 404, { error: "Medicamento no encontrado en farmacia" });
      }

      if (Number(medicamento.stock) < cantidadEntregada) {
        return sendJson(res, 409, { error: `Stock insuficiente. Disponible: ${medicamento.stock}` });
      }

      medicamento.stock = Number(medicamento.stock) - cantidadEntregada;
      entregaMedicamento = {
        medicamentoId: medicamento.id,
        nombre: medicamento.nombre,
        cantidad: cantidadEntregada,
        stockRestante: medicamento.stock
      };
    }

    const historial = {
      id: nextId(data.historiales),
      pacienteId: Number(body.pacienteId || nextId(data.historiales) + 100),
      documento: String(body.documento).trim(),
      correoPaciente: String(body.correoPaciente || "").trim(),
      paciente: String(body.paciente).trim(),
      diagnostico: String(body.diagnostico).trim(),
      tratamiento: String(body.tratamiento || "Pendiente").trim(),
      notas: String(body.notas || "Sin notas adicionales").trim(),
      entregaMedicamento,
      creadoEn: new Date().toISOString()
    };

    data.historiales.push(historial);
    saveData(data);
    if (entregaMedicamento) saveFarmaciaData(farmaciaData);

    return sendJson(res, 201, { data: historial });
  }

  return sendJson(res, 404, { error: "Ruta de historial no encontrada" });
});

server.listen(port, () => {
  console.log(`Microservicio Historial en http://localhost:${port}`);
});
