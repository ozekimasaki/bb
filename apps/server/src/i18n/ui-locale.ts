import type { UiPreferenceValue } from "@bb/domain";
import { readUiPreferences } from "../services/system/ui-preferences.js";
import type { AppDeps } from "../types.js";
import {
  resolveEnvironmentLocale,
  resolveServerLocale,
  type ServerLocale,
} from "./locale.js";

export type UiLocalePreference = UiPreferenceValue<"ui.locale">;

type UiLocaleDeps = Pick<AppDeps, "db">;

interface ResolveUiLocaleArgs {
  acceptLanguage?: string | undefined;
  env?: Readonly<Record<string, string | undefined>>;
}

export interface ResolvedUiLocale {
  explicit: ServerLocale | null;
  locale: ServerLocale;
}

export function readUiLocalePreference(deps: UiLocaleDeps): UiLocalePreference {
  return readUiPreferences(deps)["ui.locale"].value;
}

export function resolveUiLocale({
  explicit,
  acceptLanguage,
  env = process.env,
}: ResolveUiLocaleArgs & {
  explicit: UiLocalePreference;
}): ServerLocale {
  if (explicit !== "auto") return explicit;
  return (
    resolveEnvironmentLocale(env) ??
    resolveServerLocale({ acceptLanguage, env })
  );
}

export function resolveExplicitUiLocale(
  deps: UiLocaleDeps,
): ServerLocale | null {
  const explicit = readUiLocalePreference(deps);
  return explicit === "auto" ? null : explicit;
}

export function resolveEffectiveUiLocale(
  deps: UiLocaleDeps,
  args: ResolveUiLocaleArgs = {},
): ServerLocale {
  return resolveUiLocale({ explicit: readUiLocalePreference(deps), ...args });
}

export function resolveUiLocaleState(
  deps: UiLocaleDeps,
  args: ResolveUiLocaleArgs = {},
): ResolvedUiLocale {
  const explicit = resolveExplicitUiLocale(deps);
  return {
    explicit,
    locale: resolveUiLocale({ explicit: explicit ?? "auto", ...args }),
  };
}
