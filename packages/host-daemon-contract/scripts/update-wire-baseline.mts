import { readFileSync, writeFileSync } from "node:fs";
import { currentHostDaemonWireBaseline } from "../src/wire-fingerprint.js";

const baselinePath = new URL("../src/wire-baseline.ts", import.meta.url);
let baselineSource: string;
try {
  baselineSource = readFileSync(baselinePath, "utf8");
} catch {
  baselineSource = "";
}

const recordedVersion = /version:\s*(\d+)/u.exec(baselineSource)?.[1];
const recordedHash = /hash:\s*"([0-9a-f]+)"/u.exec(baselineSource)?.[1];

const current = currentHostDaemonWireBaseline();

if (
  recordedHash !== undefined &&
  recordedHash !== current.hash &&
  recordedVersion !== undefined &&
  Number(recordedVersion) === current.version
) {
  console.error(
    [
      "wire schema changed without a HOST_DAEMON_PROTOCOL_VERSION bump.",
      `recorded baseline: version=${recordedVersion} hash=${recordedHash.slice(0, 16)}…`,
      `current wire:      version=${current.version} hash=${current.hash.slice(0, 16)}…`,
      "Bump HOST_DAEMON_PROTOCOL_VERSION in src/protocol.ts, then rerun:",
      "  pnpm --filter @bb/host-daemon-contract wire:baseline",
    ].join("\n"),
  );
  process.exit(1);
}

const lines = [
  "import type { HostDaemonWireBaseline } from \"./wire-fingerprint.js\";",
  "",
  "export const HOST_DAEMON_WIRE_BASELINE: HostDaemonWireBaseline = {",
  `  version: ${current.version},`,
  `  hash: "${current.hash}",`,
  "};",
  "",
];

writeFileSync(baselinePath, lines.join("\n"), "utf8");

console.log(
  `wrote src/wire-baseline.ts version=${current.version} hash=${current.hash.slice(0, 16)}…`,
);
