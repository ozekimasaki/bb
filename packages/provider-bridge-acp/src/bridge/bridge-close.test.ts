import { describe, expect, it } from "vitest";
import { closeDynamicToolBridgeServer } from "./bridge.js";

describe("closeDynamicToolBridgeServer", () => {
  it("resolves once closeAllConnections releases the held sockets", async () => {
    let closeCallback: (() => void) | null = null;
    const server = {
      close(callback?: () => void) {
        closeCallback = callback ?? null;
        return this;
      },
      closeAllConnections() {
        closeCallback?.();
      },
    };
    await expect(
      closeDynamicToolBridgeServer(server, 5_000),
    ).resolves.toBeUndefined();
  });

  it("destroys lingering connections instead of waiting for them to end", async () => {
    let destroyed = false;
    const server = {
      close(_callback?: () => void) {
        return this;
      },
      closeAllConnections() {
        destroyed = true;
      },
    };
    await closeDynamicToolBridgeServer(server, 20);
    expect(destroyed).toBe(true);
  });

  it("resolves on the bounded timeout when the close callback never fires", async () => {
    const server = {
      close(_callback?: () => void) {
        return this;
      },
      closeAllConnections() {},
    };
    const startedAt = Date.now();
    await expect(closeDynamicToolBridgeServer(server, 50)).resolves.toBeUndefined();
    expect(Date.now() - startedAt).toBeLessThan(5_000);
  });

  it("settles once when the callback and a late timer race", async () => {
    let closeCallback: (() => void) | null = null;
    const server = {
      close(callback?: () => void) {
        closeCallback = callback ?? null;
        return this;
      },
      closeAllConnections() {
        closeCallback?.();
      },
    };
    await expect(
      closeDynamicToolBridgeServer(server, 60_000),
    ).resolves.toBeUndefined();
  });
});
