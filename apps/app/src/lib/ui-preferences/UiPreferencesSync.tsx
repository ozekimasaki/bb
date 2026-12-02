import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAtomValue, useStore } from "jotai";
import { useUiPreferences } from "@/hooks/queries/system-queries";
import { appLocalePreferenceAtom } from "@/lib/app-locale-preference";
import { getUiLocale } from "@/lib/ui-i18n";
import {
  hasPendingUiPreferenceWrite,
  reconcileUiPreferences,
  startUiPreferencesSync,
} from "./ui-preferences-sync";

export function UiPreferencesSync() {
  const queryClient = useQueryClient();
  const store = useStore();
  const { data } = useUiPreferences();
  const localePreference = useAtomValue(appLocalePreferenceAtom);

  useEffect(
    () => startUiPreferencesSync({ queryClient, store }),
    [queryClient, store],
  );

  useEffect(() => {
    if (data !== undefined) reconcileUiPreferences(data);
  }, [data]);

  useEffect(() => {
    if (
      localePreference === "auto" ||
      localePreference === getUiLocale() ||
      hasPendingUiPreferenceWrite("ui.locale")
    ) {
      return;
    }
    window.location.reload();
  }, [localePreference]);

  return null;
}
