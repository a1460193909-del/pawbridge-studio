export const CLEAN_MODE_STORAGE_KEY = "echo_oracle_clean_recording_mode";

/**
 * Parses the `?clean=` query parameter value.
 * Returns `true` for `"1"` / `"true"`, `false` for `"0"` / `"false"`, and `null` otherwise.
 */
export function parseCleanModeParam(param: string | null | undefined): boolean | null {
  if (typeof param !== "string") return null;
  const normalized = param.trim().toLowerCase();
  if (normalized === "1" || normalized === "true") return true;
  if (normalized === "0" || normalized === "false") return false;
  return null;
}

/**
 * Resolves the effective clean recording state and whether sessionStorage should be updated.
 * Explicit URL parameters override stored state; absent/unrecognized params inherit stored `"1"`.
 */
export function resolveCleanModeState(
  param: string | null | undefined,
  stored: string | null | undefined
): { isClean: boolean; nextStorageAction: "set" | "remove" | "none" } {
  const parsed = parseCleanModeParam(param);
  if (parsed === true) {
    return { isClean: true, nextStorageAction: "set" };
  }
  if (parsed === false) {
    return { isClean: false, nextStorageAction: "remove" };
  }
  return { isClean: stored === "1", nextStorageAction: "none" };
}
