import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20260910120000_clear_v1_session_permission",
  // This migration used to null every ruleset to make V1-shaped rows decodable, which also discarded
  // intentional denies. It now maps only the rows that still carry the V1 shape, so the id keeps its
  // place in the lineage without losing data. Databases that already ran the nulling version are
  // repaired by 20261203120000_restore_v1_session_permissions.
  statements: [
    `UPDATE \`session_v2\`
     SET \`permission\` = (
       SELECT json_group_array(json_object(
         'action', json_extract(value, '$.permission'),
         'resource', coalesce(json_extract(value, '$.pattern'), '*'),
         'effect', json_extract(value, '$.action')))
       FROM json_each(\`session_v2\`.\`permission\`)
     )
     WHERE json_valid(\`permission\`)
       AND json_extract(\`permission\`, '$[0].permission') IS NOT NULL;`,
  ],
}

export default migration
