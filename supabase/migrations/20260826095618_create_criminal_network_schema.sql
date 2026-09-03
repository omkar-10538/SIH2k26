/*
# Criminal Network Analysis Schema

## Overview
Creates the database structure for an AI-powered criminal network analysis system.
The system stores entities (people, organizations, locations, vehicles, phone numbers),
their relationships, crime events, and evidence sources collected from multiple
intelligence channels. This is a single-tenant investigator tool with no sign-in,
so all data is intentionally shared/public across the anon role.

## New Tables

1. `entities` — People, organizations, locations, vehicles, and phone numbers
   involved in criminal activity. Each entity has a type, threat level, risk score,
   and (for people) biographical details and whether they are a key influencer.
2. `relationships` — Directed connections between two entities describing how
   they are linked (associate, financial, communication, family, supplier, etc.)
   with a strength weight, description, and the evidence source that surfaced it.
3. `events` — Crime events / incidents (theft, smuggling, fraud, homicide, etc.)
   with date, location, severity, and a narrative description.
4. `evidence_sources` — The intelligence channels data was collected from
   (FIR, CDR, financial records, surveillance, social media, criminal history,
   intelligence reports) with a reference code and summary.
5. `entity_events` — Junction table linking entities to events with a role
   (suspect, accomplice, witness, victim).

## Security
- RLS enabled on all tables.
- All tables allow anon + authenticated full CRUD because this is a single-tenant
  shared-data tool with no sign-in screen.

## Notes
- `risk_score` and `is_key_influencer` are computed/stored attributes used to
  surface key individuals in the network graph.
- `threat_level` is an enum: low, medium, high, critical.
- Entity `type` is an enum: person, organization, location, vehicle, phone.
*/

-- Enums
DO $$ BEGIN
  CREATE TYPE entity_type AS ENUM ('person', 'organization', 'location', 'vehicle', 'phone');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE threat_level AS ENUM ('low', 'medium', 'high', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE relationship_type AS ENUM (
    'associate', 'financial', 'communication', 'family',
    'supplier', 'criminal_associate', 'owns', 'frequents', 'uses'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE event_type AS ENUM (
    'drug_trafficking', 'smuggling', 'fraud', 'homicide',
    'extortion', 'money_laundering', 'arms_trafficking', 'robbery', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE evidence_type AS ENUM (
    'fir', 'cdr', 'financial', 'surveillance', 'social_media',
    'criminal_history', 'intelligence_report'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE entity_event_role AS ENUM ('suspect', 'accomplice', 'witness', 'victim');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- entities
CREATE TABLE IF NOT EXISTS entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type entity_type NOT NULL DEFAULT 'person',
  alias text,
  -- person-specific
  age int,
  gender text,
  nationality text,
  occupation text,
  -- descriptive
  threat_level threat_level NOT NULL DEFAULT 'low',
  risk_score int NOT NULL DEFAULT 0,
  is_key_influencer boolean NOT NULL DEFAULT false,
  status text DEFAULT 'person_of_interest',
  photo_url text,
  notes text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE entities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_entities" ON entities;
CREATE POLICY "anon_select_entities" ON entities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_entities" ON entities;
CREATE POLICY "anon_insert_entities" ON entities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_entities" ON entities;
CREATE POLICY "anon_update_entities" ON entities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_entities" ON entities;
CREATE POLICY "anon_delete_entities" ON entities FOR DELETE TO anon, authenticated USING (true);

-- evidence_sources
CREATE TABLE IF NOT EXISTS evidence_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type evidence_type NOT NULL,
  reference text NOT NULL,
  summary text,
  collected_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE evidence_sources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_evidence" ON evidence_sources;
CREATE POLICY "anon_select_evidence" ON evidence_sources FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_evidence" ON evidence_sources;
CREATE POLICY "anon_insert_evidence" ON evidence_sources FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_evidence" ON evidence_sources;
CREATE POLICY "anon_update_evidence" ON evidence_sources FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_evidence" ON evidence_sources;
CREATE POLICY "anon_delete_evidence" ON evidence_sources FOR DELETE TO anon, authenticated USING (true);

-- relationships
CREATE TABLE IF NOT EXISTS relationships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  type relationship_type NOT NULL DEFAULT 'associate',
  strength int NOT NULL DEFAULT 5 CHECK (strength >= 1 AND strength <= 10),
  description text,
  evidence_id uuid REFERENCES evidence_sources(id) ON DELETE SET NULL,
  detected_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_relationships" ON relationships;
CREATE POLICY "anon_select_relationships" ON relationships FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_relationships" ON relationships;
CREATE POLICY "anon_insert_relationships" ON relationships FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_relationships" ON relationships;
CREATE POLICY "anon_update_relationships" ON relationships FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_relationships" ON relationships;
CREATE POLICY "anon_delete_relationships" ON relationships FOR DELETE TO anon, authenticated USING (true);

-- events
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type event_type NOT NULL DEFAULT 'other',
  event_date date,
  location_text text,
  severity threat_level NOT NULL DEFAULT 'medium',
  description text,
  status text DEFAULT 'open',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_events" ON events;
CREATE POLICY "anon_select_events" ON events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_events" ON events;
CREATE POLICY "anon_insert_events" ON events FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_events" ON events;
CREATE POLICY "anon_update_events" ON events FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_events" ON events;
CREATE POLICY "anon_delete_events" ON events FOR DELETE TO anon, authenticated USING (true);

-- entity_events junction
CREATE TABLE IF NOT EXISTS entity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  role entity_event_role NOT NULL DEFAULT 'suspect',
  UNIQUE (entity_id, event_id)
);

ALTER TABLE entity_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_entity_events" ON entity_events;
CREATE POLICY "anon_select_entity_events" ON entity_events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_entity_events" ON entity_events;
CREATE POLICY "anon_insert_entity_events" ON entity_events FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_entity_events" ON entity_events;
CREATE POLICY "anon_update_entity_events" ON entity_events FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_entity_events" ON entity_events;
CREATE POLICY "anon_delete_entity_events" ON entity_events FOR DELETE TO anon, authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_entities_type ON entities(type);
CREATE INDEX IF NOT EXISTS idx_entities_threat ON entities(threat_level);
CREATE INDEX IF NOT EXISTS idx_relationships_source ON relationships(source_id);
CREATE INDEX IF NOT EXISTS idx_relationships_target ON relationships(target_id);
CREATE INDEX IF NOT EXISTS idx_entity_events_entity ON entity_events(entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_events_event ON entity_events(event_id);