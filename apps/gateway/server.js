const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { sendJson } = require("../../shared/http");

const port = Number(process.env.PORT || 3000);
const angularDir = path.join(__dirname, "..", "..", "frontend-angular", "dist", "salud-vida-angular", "browser");
const fallbackPublicDir = path.join(__dirname, "..", "..", "frontend");
const publicDir = fs.existsSync(path.join(angularDir, "index.html")) ? angularDir : fallbackPublicDir;

const services = [
  { name: "citas", prefix: "/api/v1/citas", port: 4001 },
  { name: "historial", prefix: "/api/v1/historial", port: 4002 },
  { name: "farmacia", prefix: "/api/v1/farmacia", port: 4003 }
];

let requestCount = 0;

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const types = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml"
  };
  return types[ext] || "application/octet-stream";
}

function serveStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.normalize(path.join(publicDir, requestedPath));

  if (!filePath.startsWith(publicDir)) {
    sendJson(res, 403, { error: "Acceso no permitido" });
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      fs.readFile(path.join(publicDir, "index.html"), (indexError, html) => {
        if (indexError) {
          sendJson(res, 500, { error: "No se pudo cargar el frontend" });
          return;
        }

        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(html);
      });
      return;
    }

    res.writeHead(200, { "content-type": contentType(filePath) });
    res.end(data);
  });
}

function proxy(req, res, targetPort) {
  const options = {
    hostname: "localhost",
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: req.headers
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, {
      ...proxyRes.headers,
      "access-control-allow-origin": "*"
    });
    proxyRes.pipe(res);
  });

  proxyReq.on("error", () => {
    sendJson(res, 502, {
      error: "Servicio no disponible",
      targetPort
    });
  });

  req.pipe(proxyReq);
}

function checkService(service) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${service.port}/health`, (res) => {
      res.resume();
      resolve({ name: service.name, port: service.port, status: res.statusCode === 200 ? "ok" : "error" });
    });

    req.on("error", () => resolve({ name: service.name, port: service.port, status: "offline" }));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve({ name: service.name, port: service.port, status: "timeout" });
    });
  });
}

const server = http.createServer(async (req, res) => {
  requestCount += 1;

  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  if (req.url === "/health") {
    sendJson(res, 200, { status: "ok", service: "api-gateway" });
    return;
  }

  if (req.url === "/api/v1/status") {
    const serviceStatus = await Promise.all(services.map(checkService));
    sendJson(res, 200, {
      gateway: { status: "ok", port },
      services: serviceStatus
    });
    return;
  }

  if (req.url === "/metrics") {
    res.writeHead(200, { "content-type": "text/plain; version=0.0.4" });
    res.end(`salud_vida_gateway_requests_total ${requestCount}\n`);
    return;
  }

  if (req.url === "/api/v1/auth/login" && req.method === "POST") {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      let credentials = {};
      try {
        credentials = data ? JSON.parse(data) : {};
      } catch {
        credentials = {};
      }

      if (credentials.username !== "salud_vida" || credentials.password !== "123456789") {
        sendJson(res, 401, { error: "Usuario o contrasena incorrectos" });
        return;
      }

      sendJson(res, 200, {
        token: "jwt-local-salud-vida",
        type: "Bearer",
        user: {
          name: "Salud Vida",
          role: "Administrador"
        },
        message: "Login correcto"
      });
    });
    return;
  }

  const service = services.find((item) => req.url.startsWith(item.prefix));
  if (service) {
    proxy(req, res, service.port);
    return;
  }

  if (req.method === "GET") {
    serveStatic(req, res);
    return;
  }

  sendJson(res, 404, { error: "Ruta no encontrada" });
});

server.listen(port, () => {
  console.log(`API Gateway y frontend en http://localhost:${port}`);
});
