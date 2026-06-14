const { execSync } = require("node:child_process");

const ports = [3000, 4001, 4002, 4003];

function commandOutput(command) {
  try {
    return execSync(command, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
}

function findWindowsPids(port) {
  const output = commandOutput(`netstat -ano -p tcp | findstr :${port}`);
  return output
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/).at(-1))
    .filter((pid) => pid && /^\d+$/.test(pid));
}

const pids = new Set();

for (const port of ports) {
  for (const pid of findWindowsPids(port)) {
    pids.add(pid);
  }
}

if (!pids.size) {
  console.log("No hay procesos usando los puertos del proyecto.");
  process.exit(0);
}

let stopped = 0;

for (const pid of pids) {
  try {
    execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
    console.log(`Proceso detenido: ${pid}`);
    stopped += 1;
  } catch {
    console.log(`No se pudo detener el proceso: ${pid}`);
  }
}

if (stopped === pids.size) {
  console.log("Puertos liberados. Ahora puedes ejecutar: npm.cmd run start:all");
} else {
  console.log("Algunos procesos no se pudieron detener. Cierra las terminales antiguas de VS Code o ejecuta los taskkill como administrador.");
}
