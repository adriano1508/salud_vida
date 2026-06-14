const http = require("node:http");
const path = require("node:path");
const { nextId, parsePath, readBody, readJsonFile, sendJson, writeJsonFile } = require("../../shared/http");

const port = Number(process.env.PORT || 4003);
const dataFile = path.join(__dirname, "..", "..", "data", "farmacia.json");
const initialData = { medicamentos: [] };
let requestCount = 0;

function loadData() {
  return readJsonFile(dataFile, initialData);
}

function saveData(data) {
  writeJsonFile(dataFile, data);
}

function withAlert(medicamento) {
  return {
    ...medicamento,
    alerta: Number(medicamento.stock) <= Number(medicamento.stockMinimo)
  };
}

const server = http.createServer(async (req, res) => {
  requestCount += 1;
  const url = parsePath(req);

  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (url.pathname === "/health") return sendJson(res, 200, { status: "ok", service: "farmacia" });
  if (url.pathname === "/metrics") {
    res.writeHead(200, { "content-type": "text/plain; version=0.0.4" });
    return res.end(`salud_vida_farmacia_requests_total ${requestCount}\n`);
  }

  if (url.pathname === "/api/v1/farmacia/stock" && req.method === "GET") {
    const data = loadData();
    const sede = url.searchParams.get("sede");
    const buscar = url.searchParams.get("buscar");
    let medicamentos = data.medicamentos;

    if (sede) medicamentos = medicamentos.filter((item) => item.sede.toLowerCase().includes(sede.toLowerCase()));
    if (buscar) medicamentos = medicamentos.filter((item) => item.nombre.toLowerCase().includes(buscar.toLowerCase()));

    return sendJson(res, 200, { data: medicamentos.map(withAlert) });
  }

  if (url.pathname === "/api/v1/farmacia/stock" && req.method === "POST") {
    const body = await readBody(req);

    if (!body.nombre || !body.sede) {
      return sendJson(res, 400, { error: "Nombre y sede son obligatorios" });
    }

    const data = loadData();
    const medicamento = {
      id: nextId(data.medicamentos),
      nombre: String(body.nombre).trim(),
      categoria: String(body.categoria || "General").trim(),
      stock: Number(body.stock || 0),
      stockMinimo: Number(body.stockMinimo || 10),
      sede: String(body.sede).trim()
    };

    data.medicamentos.push(medicamento);
    saveData(data);

    return sendJson(res, 201, { data: withAlert(medicamento) });
  }

  const updateMatch = url.pathname.match(/^\/api\/v1\/farmacia\/stock\/(\d+)$/);
  if (updateMatch && req.method === "PUT") {
    const body = await readBody(req);
    const data = loadData();
    const medicamento = data.medicamentos.find((item) => Number(item.id) === Number(updateMatch[1]));

    if (!medicamento) {
      return sendJson(res, 404, { error: "Medicamento no encontrado" });
    }

    if (body.stock !== undefined) medicamento.stock = Number(body.stock);
    if (body.stockMinimo !== undefined) medicamento.stockMinimo = Number(body.stockMinimo);
    if (body.nombre) medicamento.nombre = String(body.nombre).trim();
    if (body.categoria) medicamento.categoria = String(body.categoria).trim();
    if (body.sede) medicamento.sede = String(body.sede).trim();

    saveData(data);
    return sendJson(res, 200, { data: withAlert(medicamento) });
  }

  if (url.pathname === "/api/v1/farmacia/stock" && req.method === "DELETE") {
    const body = await readBody(req);
    const ids = Array.isArray(body.ids) ? body.ids.map(Number) : [];

    if (!ids.length) {
      return sendJson(res, 400, { error: "Debes enviar al menos un medicamento para eliminar" });
    }

    const data = loadData();
    const before = data.medicamentos.length;
    data.medicamentos = data.medicamentos.filter((item) => !ids.includes(Number(item.id)));
    const deleted = before - data.medicamentos.length;
    saveData(data);

    return sendJson(res, 200, { deleted, data: data.medicamentos.map(withAlert) });
  }

  if (url.pathname === "/api/v1/farmacia/stock/eliminar-seleccionados" && req.method === "POST") {
    const body = await readBody(req);
    const ids = Array.isArray(body.ids) ? body.ids.map(Number) : [];

    if (!ids.length) {
      return sendJson(res, 400, { error: "Debes seleccionar al menos un medicamento para eliminar" });
    }

    const data = loadData();
    const before = data.medicamentos.length;
    data.medicamentos = data.medicamentos.filter((item) => !ids.includes(Number(item.id)));
    const deleted = before - data.medicamentos.length;
    saveData(data);

    return sendJson(res, 200, { deleted, data: data.medicamentos.map(withAlert) });
  }

  if (updateMatch && req.method === "DELETE") {
    const data = loadData();
    const before = data.medicamentos.length;
    data.medicamentos = data.medicamentos.filter((item) => Number(item.id) !== Number(updateMatch[1]));

    if (data.medicamentos.length === before) {
      return sendJson(res, 404, { error: "Medicamento no encontrado" });
    }

    saveData(data);
    return sendJson(res, 200, { deleted: 1, data: data.medicamentos.map(withAlert) });
  }

  const deletePostMatch = url.pathname.match(/^\/api\/v1\/farmacia\/stock\/(\d+)\/eliminar$/);
  if (deletePostMatch && req.method === "POST") {
    const data = loadData();
    const before = data.medicamentos.length;
    data.medicamentos = data.medicamentos.filter((item) => Number(item.id) !== Number(deletePostMatch[1]));

    if (data.medicamentos.length === before) {
      return sendJson(res, 404, { error: "Medicamento no encontrado" });
    }

    saveData(data);
    return sendJson(res, 200, { deleted: 1, data: data.medicamentos.map(withAlert) });
  }

  return sendJson(res, 404, { error: "Ruta de farmacia no encontrada" });
});

server.listen(port, () => {
  console.log(`Microservicio Farmacia en http://localhost:${port}`);
});
