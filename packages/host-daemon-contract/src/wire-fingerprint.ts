import { createHash } from "node:crypto";
import { z } from "zod";
import {
  HOST_ARTIFACT_MAX_BYTES,
  HOST_DAEMON_PROTOCOL_VERSION,
} from "./protocol.js";
import {
  HOST_FILE_CHUNK_MAX_BYTES,
  HOST_FIND_GIT_REPOS_MAX_DEPTH,
  HOST_FIND_GIT_REPOS_MAX_FOLDERS,
  HOST_FIND_GIT_REPOS_MAX_REPOS,
  HOST_DAEMON_ONLINE_RPC_COMMAND_TYPES,
  HOST_DAEMON_SETTLED_COMMAND_TYPES,
  hostDaemonCommandRegistry,
  hostDaemonCommandResultSchemaByType,
  hostDaemonCommandSchema,
  hostDaemonOnlineRpcCommandSchema,
  hostDaemonRpcCommandSchema,
} from "./commands.js";
import {
  hostDaemonDaemonWsMessageSchema,
  hostDaemonServerWsMessageSchema,
} from "./session.js";
import { hostDaemonWsResumeFromSchema } from "./ws-channel.js";

export interface HostDaemonWireBaseline {
  readonly version: number;
  readonly hash: string;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      out[key] = canonicalize(record[key]);
    }
    return out;
  }
  return value;
}

function toJsonSchemaPart(
  schema: z.ZodType,
  io: "input" | "output",
): unknown {
  return z.toJSONSchema(schema, {
    io,
    unrepresentable: "any",
    reused: "inline",
  });
}

function wireFingerprintInput(): unknown {
  const registry: Record<string, unknown> = {};
  for (const [type, descriptor] of Object.entries(hostDaemonCommandRegistry)) {
    registry[type] = {
      transport: descriptor.transport,
      retryable: descriptor.retryable,
      flushEventsBeforeResult: descriptor.flushEventsBeforeResult,
      envLane: descriptor.envLane,
      schema: toJsonSchemaPart(descriptor.schema, "input"),
      resultSchema: toJsonSchemaPart(descriptor.resultSchema, "output"),
    };
  }
  const resultSchemas: Record<string, unknown> = {};
  for (const [type, schema] of Object.entries(
    hostDaemonCommandResultSchemaByType,
  )) {
    resultSchemas[type] = toJsonSchemaPart(schema, "output");
  }
  return {
    registry,
    resultSchemas,
    commandSchema: toJsonSchemaPart(hostDaemonCommandSchema, "input"),
    onlineRpcCommandSchema: toJsonSchemaPart(
      hostDaemonOnlineRpcCommandSchema,
      "input",
    ),
    rpcCommandSchema: toJsonSchemaPart(hostDaemonRpcCommandSchema, "input"),
    serverWsMessageSchema: toJsonSchemaPart(
      hostDaemonServerWsMessageSchema,
      "output",
    ),
    daemonWsMessageSchema: toJsonSchemaPart(
      hostDaemonDaemonWsMessageSchema,
      "input",
    ),
    wsResumeFromSchema: toJsonSchemaPart(
      hostDaemonWsResumeFromSchema,
      "input",
    ),
    settledCommandTypes: [...HOST_DAEMON_SETTLED_COMMAND_TYPES].sort(),
    onlineRpcCommandTypes: [...HOST_DAEMON_ONLINE_RPC_COMMAND_TYPES].sort(),
    constants: {
      hostFileChunkMaxBytes: HOST_FILE_CHUNK_MAX_BYTES,
      hostArtifactMaxBytes: HOST_ARTIFACT_MAX_BYTES,
      hostFindGitReposMaxFolders: HOST_FIND_GIT_REPOS_MAX_FOLDERS,
      hostFindGitReposMaxDepth: HOST_FIND_GIT_REPOS_MAX_DEPTH,
      hostFindGitReposMaxRepos: HOST_FIND_GIT_REPOS_MAX_REPOS,
    },
  };
}

export function computeHostDaemonWireHash(): string {
  const canonical = JSON.stringify(canonicalize(wireFingerprintInput()));
  return createHash("sha256").update(canonical).digest("hex");
}

export function currentHostDaemonWireBaseline(): HostDaemonWireBaseline {
  return {
    version: HOST_DAEMON_PROTOCOL_VERSION,
    hash: computeHostDaemonWireHash(),
  };
}
