import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const androidDir = path.join(projectRoot, "android");
const apkOutputsDir = path.join(androidDir, "app", "build", "outputs", "apk");

function readEnvValue(envPath, key) {
  if (!existsSync(envPath)) return undefined;
  const content = readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const k = line.slice(0, eqIndex).trim();
    if (k !== key) continue;
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    return val;
  }
  return undefined;
}

function runCommand(command, args, { cwd, env }) {
  const isWindows = process.platform === "win32";
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: "inherit",
    shell: isWindows,
  });

  if (result.error) {
    console.error(`[build-apk] Failed to execute ${command}:`, result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(
      `[build-apk] Command "${command} ${args.join(" ")}" exited with code ${result.status}`,
    );
    process.exit(result.status ?? 1);
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function collectApks(dir) {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectApks(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".apk")) {
      results.push(fullPath);
    }
  }
  return results;
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function createZipArchive(sourceDir, outputZipPath) {
  if (!existsSync(sourceDir)) {
    console.error(`[build-apk] Cannot create zip: directory not found (${sourceDir})`);
    process.exit(1);
  }

  const parentDir = path.dirname(sourceDir);
  const targetName = path.basename(sourceDir);

  if (process.platform === "win32") {
    const escapedSrc = sourceDir.replace(/'/g, "''");
    const escapedDest = outputZipPath.replace(/'/g, "''");
    const result = spawnSync(
      "powershell",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `Compress-Archive -Path '${escapedSrc}' -DestinationPath '${escapedDest}' -Force`,
      ],
      { stdio: "inherit" },
    );
    if (result.error || result.status !== 0) {
      console.error(
        `[build-apk] Failed to create zip via PowerShell:`,
        result.error?.message || `exit code ${result.status}`,
      );
      process.exit(result.status ?? 1);
    }
    return;
  }

  const zipRes = spawnSync("zip", ["-r", "-q", outputZipPath, targetName], {
    cwd: parentDir,
    stdio: "inherit",
  });

  if (!zipRes.error && zipRes.status === 0) {
    return;
  }

  if (zipRes.error && zipRes.error.code === "ENOENT") {
    const pyRes = spawnSync(
      "python3",
      ["-m", "zipfile", "-c", outputZipPath, targetName],
      { cwd: parentDir, stdio: "inherit" },
    );
    if (!pyRes.error && pyRes.status === 0) {
      return;
    }
    console.error(
      `[build-apk] Neither 'zip' nor 'python3' succeeded to create archive:`,
      pyRes.error?.message || `exit code ${pyRes.status}`,
    );
    process.exit(pyRes.status ?? 1);
  }

  console.error(
    `[build-apk] Failed to create zip archive:`,
    zipRes.error?.message || `exit code ${zipRes.status}`,
  );
  process.exit(zipRes.status ?? 1);
}

function parseCliArgs(argv) {
  let mode = "all";
  let hostnameArg;
  let skipWeb = false;
  let withZip = false;

  for (const arg of argv) {
    if (arg === "--") {
      continue;
    } else if (arg === "debug" || arg === "release" || arg === "all") {
      mode = arg;
    } else if (arg === "--skip-web") {
      skipWeb = true;
    } else if (arg === "--with-zip") {
      withZip = true;
    } else if (arg.startsWith("--hostname=")) {
      hostnameArg = arg.slice("--hostname=".length).trim();
    } else if (arg === "-h" || arg === "--help") {
      console.log(
        "Usage: node scripts/build-apk.mjs [debug|release|all] [--hostname=<host>] [--skip-web] [--with-zip]",
      );
      process.exit(0);
    } else {
      console.error(`[build-apk] Unknown argument: ${arg}`);
      process.exit(1);
    }
  }

  return { mode, hostnameArg, skipWeb, withZip };
}

const { mode, hostnameArg, skipWeb, withZip } = parseCliArgs(
  process.argv.slice(2),
);

const envFromDotenv = readEnvValue(
  path.join(projectRoot, ".env"),
  "CAPACITOR_HOSTNAME",
);
const resolvedHostname =
  hostnameArg || process.env.CAPACITOR_HOSTNAME || envFromDotenv;

const childEnv = {
  ...process.env,
  ...(resolvedHostname ? { CAPACITOR_HOSTNAME: resolvedHostname } : {}),
};

const gradleTasks =
  mode === "debug"
    ? ["assembleDebug"]
    : mode === "release"
      ? ["assembleRelease"]
      : ["assembleDebug", "assembleRelease"];

console.log(
  `[build-apk] Mode: ${mode} | Tasks: ${gradleTasks.join(", ")} | CAPACITOR_HOSTNAME: ${resolvedHostname || "(default: app.yuktrip.id)"}`,
);

if (!skipWeb) {
  console.log("\n[1/3] Building web assets (npm run build)...");
  runCommand("npm", ["run", "build"], { cwd: projectRoot, env: childEnv });
} else {
  console.log("\n[1/3] Skipping web build (--skip-web)...");
}

console.log("\n[2/3] Syncing Capacitor Android project...");
runCommand("npx", ["cap", "sync", "android"], {
  cwd: projectRoot,
  env: childEnv,
});

console.log(`\n[3/3] Building Android APK (${gradleTasks.join(", ")})...`);
const gradleCmd = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
runCommand(gradleCmd, gradleTasks, { cwd: androidDir, env: childEnv });

const builtApks = collectApks(apkOutputsDir);
console.log("\n[build-apk] Generated APK files:");
if (builtApks.length === 0) {
  console.log("  (No .apk files found under android/app/build/outputs/apk)");
} else {
  let hasUnsigned = false;
  for (const apkPath of builtApks) {
    const relPath = path.relative(projectRoot, apkPath);
    const size = formatBytes(statSync(apkPath).size);
    if (apkPath.includes("unsigned")) {
      hasUnsigned = true;
    }
    console.log(`  - ${relPath} (${size})`);
  }
  if (hasUnsigned) {
    console.log(
      "\n[build-apk] Note: Release APK is unsigned because signingConfigs is not configured in android/app/build.gradle (sign via Android Studio Generate Signed APK or apksigner before Play Store/device install).",
    );
  }
}

if (withZip) {
  const sourceDir =
    mode === "debug"
      ? path.join(apkOutputsDir, "debug")
      : mode === "release"
        ? path.join(apkOutputsDir, "release")
        : apkOutputsDir;

  const outputsRoot = path.dirname(apkOutputsDir);
  const zipFileName = `apk-${mode}-${formatTimestamp()}.zip`;
  const zipOutputPath = path.join(outputsRoot, zipFileName);

  console.log(`\n[build-apk] Compressing ${path.relative(projectRoot, sourceDir)} -> ${path.relative(projectRoot, zipOutputPath)}...`);
  createZipArchive(sourceDir, zipOutputPath);

  const zipSize = formatBytes(statSync(zipOutputPath).size);
  console.log(
    `[build-apk] Archive created: ${path.relative(projectRoot, zipOutputPath)} (${zipSize})`,
  );
}
