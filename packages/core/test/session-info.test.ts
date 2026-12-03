import { describe, expect, test } from "bun:test"
import type { Permission } from "@opencode/schema/permission"
import { fromRow } from "@opencode/core/session/info"
import type { SessionTable } from "@opencode/core/session/sql"

const row = (permission: unknown) =>
  ({
    id: "ses_test",
    project_id: "prj_test",
    workspace_id: null,
    parent_id: null,
    fork_session_id: null,
    fork_boundary: null,
    slug: "slug",
    directory: "/repo",
    path: null,
    title: "title",
    version: "1.19.5",
    share_url: null,
    summary_additions: null,
    summary_deletions: null,
    summary_files: null,
    summary_diffs: null,
    metadata: null,
    cost: 0,
    tokens_input: 0,
    tokens_output: 0,
    tokens_reasoning: 0,
    tokens_cache_read: 0,
    tokens_cache_write: 0,
    revert: null,
    permission,
    agent: null,
    model: null,
    time_created: 0,
    time_updated: 0,
    time_compacting: null,
    time_archived: null,
    time_suspended: null,
    idle_outcome: null,
    time_busy: null,
    time_idle: null,
    time_viewed: null,
  }) as unknown as typeof SessionTable.$inferSelect

describe("session info", () => {
  test("normalizes V1 permission rules at the read boundary", () => {
    expect(fromRow(row([{ permission: "task", pattern: "*", action: "deny" }])).permissions).toEqual([
      { action: "task", resource: "*", effect: "deny" },
    ])
  })

  test("keeps current rules, empty sets, and no rules", () => {
    const current: Permission.Ruleset = [{ action: "skill", resource: "browser", effect: "allow" }]
    expect(fromRow(row(current)).permissions).toEqual(current)
    expect(fromRow(row([])).permissions).toEqual([])
    expect(fromRow(row(null)).permissions).toBeUndefined()
  })
})
