const { spawn } = require("node:child_process");

const processes = [
  ["gateway", "apps/gateway/server.js", process.env.PORT || "3000"],
  ["citas", "services/citas/server.js", "4001"],
  ["historial", "services/historial/server.js", "4002"],
  ["farmacia", "services/farmacia/server.js", "4003"]
];

const children = processes.map(([name, file, port]) => {
  const child = spawn(process.execPath, [file], {
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PORT: port
    }
  });

  child.stdout.on("data", (data) => process.stdout.write(`[${name}] ${data}`));
  child.stderr.on("data", (data) => process.stderr.write(`[${name}] ${data}`));
  child.on("exit", (code) => {
    console.log(`[${name}] finalizo con codigo ${code}`);
  });

  return child;
});

function stopAll() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit(0);
});
