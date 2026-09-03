/*
# Update RLS Policies to Authenticated-Only

## Overview
This app now requires officer authentication. All existing anon-accessible
policies are replaced with authenticated-only policies so that unauthenticated
requests (anon role) cannot read or modify any case data.

## Security Changes
- All 5 tables (entities, relationships, events, entity_events, evidence_sources)
  now require `TO authenticated` instead of `TO anon, authenticated`.
- Data is shared across all authenticated officers (not per-user isolated) since
  this is a collaborative investigative tool — any logged-in officer can see all
  case data.
- The `USING (true)` / `WITH CHECK (true)` predicates are correct here because
  access control is enforced at the auth layer (must be authenticated), not per-row.
- `auth.uid()` ownership checks are NOT used because case data is intentionally
  shared among all authenticated investigators, not owned by individuals.

## Tables Modified
1. `entities` — 4 policies updated (select/insert/update/delete)
2. `relationships` — 4 policies updated
3. `events` — 4 policies updated
4. `entity_events` — 4 policies updated
5. `evidence_sources` — 4 policies updated
*/

-- entities
DROP POLICY IF EXISTS "anon_select_entities" ON entities;
CREATE POLICY "auth_select_entities" ON entities FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_entities" ON entities;
CREATE POLICY "auth_insert_entities" ON entities FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_entities" ON entities;
CREATE POLICY "auth_update_entities" ON entities FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_entities" ON entities;
CREATE POLICY "auth_delete_entities" ON entities FOR DELETE TO authenticated USING (true);

-- relationships
DROP POLICY IF EXISTS "anon_select_relationships" ON relationships;
CREATE POLICY "auth_select_relationships" ON relationships FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_relationships" ON relationships;
CREATE POLICY "auth_insert_relationships" ON relationships FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_relationships" ON relationships;
CREATE POLICY "auth_update_relationships" ON relationships FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_relationships" ON relationships;
CREATE POLICY "auth_delete_relationships" ON relationships FOR DELETE TO authenticated USING (true);

-- events
DROP POLICY IF EXISTS "anon_select_events" ON events;
CREATE POLICY "auth_select_events" ON events FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_events" ON events;
CREATE POLICY "auth_insert_events" ON events FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_events" ON events;
CREATE POLICY "auth_update_events" ON events FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_events" ON events;
CREATE POLICY "auth_delete_events" ON events FOR DELETE TO authenticated USING (true);

-- entity_events
DROP POLICY IF EXISTS "anon_select_entity_events" ON entity_events;
CREATE POLICY "auth_select_entity_events" ON entity_events FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_entity_events" ON entity_events;
CREATE POLICY "auth_insert_entity_events" ON entity_events FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_entity_events" ON entity_events;
CREATE POLICY "auth_update_entity_events" ON entity_events FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_entity_events" ON entity_events;
CREATE POLICY "auth_delete_entity_events" ON entity_events FOR DELETE TO authenticated USING (true);

-- evidence_sources
DROP POLICY IF EXISTS "anon_select_evidence" ON evidence_sources;
CREATE POLICY "auth_select_evidence" ON evidence_sources FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_evidence" ON evidence_sources;
CREATE POLICY "auth_insert_evidence" ON evidence_sources FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_evidence" ON evidence_sources;
CREATE POLICY "auth_update_evidence" ON evidence_sources FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_evidence" ON evidence_sources;
CREATE POLICY "auth_delete_evidence" ON evidence_sources FOR DELETE TO authenticated USING (true);