/**
 * Outbound identity headers for model calls.
 *
 * oimo is a fork of OpenCode, not the official client. Every provider —
 * OpenCode Zen included — sees the same honest identity: `User-Agent:
 * oimo/<version>` and no official-client markers (`x-opencode-client`,
 * `opencode/<semver>` UA). Zen reserves its anonymous free pool for the
 * official OpenCode client, so Auto Model (free) never relies on it; it uses
 * free models from providers the user connected with their own account/key.
 */

import { Instance } from "@/project/instance"

function installationVersion(): string {
  return typeof MIMOCODE_VERSION === "string" ? MIMOCODE_VERSION : "local"
}

/** Brand UA sent to every provider. */
export function oimoUserAgent(version = installationVersion()): string {
  return `oimo/${version}`
}

export const OIMO_USER_AGENT = oimoUserAgent()

/** Active project id (undefined outside Instance). Kept for callers; not sent as an official-client marker. */
export function currentProjectID(): string | undefined {
  try {
    return Instance.current?.project?.id
  } catch {
    return undefined
  }
}

export type ProviderHeaderInput = {
  providerID: string
  sessionID?: string
  requestID?: string
  parentSessionID?: string
  projectID?: string
  /** Accepted for API compatibility; no longer sent. */
  client?: string
  extra?: Record<string, string | undefined>
}

function compact(headers: Record<string, string | undefined>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].length > 0),
  )
}

/**
 * Outbound HTTP headers for a model call: session affinity + oimo UA, then
 * `extra` (model / plugin headers) on top — same for every provider.
 */
export function providerRequestHeaders(input: ProviderHeaderInput): Record<string, string> {
  return {
    ...compact({
      ...(input.sessionID ? { "x-session-affinity": input.sessionID } : {}),
      ...(input.sessionID ? { "X-Session-Id": input.sessionID } : {}),
      ...(input.parentSessionID ? { "x-parent-session-id": input.parentSessionID } : {}),
      "User-Agent": oimoUserAgent(),
    }),
    ...compact(input.extra ?? {}),
  }
}
