import { Effect } from "effect"
import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20261203120000_restore_v1_session_permissions",
  up(tx) {
    return Effect.gen(function* () {
      // Restores session rules from the V1 source table for rows whose V2 ruleset is missing or still in the
      // V1 shape. NULL can mean "no override", so the V1 row must actually carry rules for a row to match;
      // sessions without overrides stay untouched. Idempotent: after the first run the predicate matches
      // nothing.
      yield* tx.run(`
        UPDATE \`session_v2\`
        SET \`permission\` = (
          SELECT json_group_array(json_object(
            'action', json_extract(value, '$.permission'),
            'resource', coalesce(json_extract(value, '$.pattern'), '*'),
            'effect', json_extract(value, '$.action')))
          FROM json_each((SELECT s.\`permission\` FROM \`session\` s WHERE s.id = \`session_v2\`.id))
        )
        WHERE (
            \`permission\` IS NULL
            OR (json_valid(\`permission\`) AND json_extract(\`permission\`, '$[0].permission') IS NOT NULL)
          )
          AND EXISTS (
            SELECT 1 FROM \`session\` s
            WHERE s.id = \`session_v2\`.id
              AND json_valid(s.\`permission\`)
              AND json_extract(s.\`permission\`, '$[0].permission') IS NOT NULL
          );
      `)
    })
  },
}

export default migration
