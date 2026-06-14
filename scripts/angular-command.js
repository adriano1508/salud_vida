const { execFile } = require("node:child_process");
const path = require("node:path");

const command = process.argv[2];
const allowedCommands = new Set(["install", "start", "build"]);

if (!allowedCommands.has(command)) {
  console.error("Comando Angular no permitido. Usa install, start o build.");
  process.exit(1);
}

const rootDir = path.join(__dirname, "..");
const angularDir = path.join(rootDir, "frontend-angular");
const npmCommand = process.platform === "win32" ? "cmd.exe" : "npm";
const npmArgs = command === "install" ? ["install"] : ["run", command];
const args = process.platform === "win32" ? ["/c", "npm.cmd", ...npmArgs] : npmArgs;

const child = execFile(npmCommand, args, {
  cwd: angularDir,
  windowsHide: false
});

child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);

child.on("exit", (code) => {
  process.exit(code || 0);
});
