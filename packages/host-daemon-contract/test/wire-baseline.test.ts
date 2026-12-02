import { describe, expect, it } from "vitest";
import { HOST_DAEMON_PROTOCOL_VERSION } from "../src/protocol.js";
import { HOST_DAEMON_WIRE_BASELINE } from "../src/wire-baseline.js";
import { currentHostDaemonWireBaseline } from "../src/wire-fingerprint.js";

describe("host daemon wire baseline", () => {
  it("records the baseline for the current protocol version", () => {
    expect(HOST_DAEMON_WIRE_BASELINE.version).toBe(
      HOST_DAEMON_PROTOCOL_VERSION,
    );
  });

  it("matches the wire schema computed from the live contract", () => {
    const current = currentHostDaemonWireBaseline();
    expect(current.hash).toBe(HOST_DAEMON_WIRE_BASELINE.hash);
  });

  it("computes a stable 64-hex digest across repeated runs", () => {
    expect(currentHostDaemonWireBaseline().hash).toBe(
      currentHostDaemonWireBaseline().hash,
    );
    expect(HOST_DAEMON_WIRE_BASELINE.hash).toMatch(/^[0-9a-f]{64}$/u);
  });
});
