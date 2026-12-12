import { describe, expect, test } from "bun:test"
import { OIMO_USER_AGENT, oimoUserAgent, providerRequestHeaders } from "../../src/session/provider-headers"

describe("providerRequestHeaders", () => {
  test("Zen gets the same honest oimo identity as every other provider", () => {
    const headers = providerRequestHeaders({
      providerID: "opencode",
      sessionID: "ses_abc",
      requestID: "msg_123",
      projectID: "prj_xyz",
      parentSessionID: "ses_parent",
      client: "cli",
    })
    expect(headers["User-Agent"]).toBe(OIMO_USER_AGENT)
    expect(headers["User-Agent"].startsWith("oimo/")).toBe(true)
    expect(Object.keys(headers).filter((k) => k.toLowerCase().startsWith("x-opencode-"))).toEqual([])
    expect(headers["x-session-affinity"]).toBe("ses_abc")
    expect(headers["x-parent-session-id"]).toBe("ses_parent")
  })

  test("never claims to be the official OpenCode client, whatever the provider id", () => {
    for (const providerID of ["opencode", "opencode-go", "anthropic", "openrouter"]) {
      const headers = providerRequestHeaders({ providerID, sessionID: "ses_1" })
      expect(headers["User-Agent"]).toBe(oimoUserAgent())
      expect(headers["x-opencode-client"]).toBeUndefined()
    }
  })

  test("non-Zen: oimo UA + session affinity; extra headers are kept", () => {
    const headers = providerRequestHeaders({
      providerID: "anthropic",
      sessionID: "ses_abc",
      parentSessionID: "ses_parent",
      extra: { Authorization: "Bearer x" },
    })
    expect(headers["User-Agent"]).toBe(OIMO_USER_AGENT)
    expect(headers["X-Session-Id"]).toBe("ses_abc")
    expect(headers["Authorization"]).toBe("Bearer x")
  })

  test("omits empty optional fields", () => {
    const headers = providerRequestHeaders({ providerID: "openai" })
    expect(headers["x-session-affinity"]).toBeUndefined()
    expect(headers["x-parent-session-id"]).toBeUndefined()
    expect(headers["User-Agent"]).toBe(OIMO_USER_AGENT)
  })
})
