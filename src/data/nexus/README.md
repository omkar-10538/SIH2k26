# NEXUS — Synthetic Investigation Dataset (Case 24-0817)

This is a fully synthetic SIH demo dataset for a relationship-intelligence platform.
It is designed so graph nodes, edges, evidence, events, alerts and analytics use shared IDs.

## Use these as the source of truth
- graph.json — load directly into Cytoscape.js
- entities.csv — node metadata
- relationships.csv — edge metadata and evidence links
- events.csv — timeline
- evidence.csv — evidence inspector
- alerts.csv — anomaly/priority alerts
- network_analytics.csv — centrality/bridge/priority metrics
- communities.json — community groupings
- cdr.csv / transactions.csv / surveillance.csv — raw-source style inputs
- crime_statistics_context.csv — aggregate historical context from the user's uploaded statistics CSV
- investigation_records.jsonl — combined records for search/RAG experiments

## Core demo workflow
Search Rahul Sharma → focus node → expand neighborhood → inspect relationship → view evidence
→ TRACE PATH to Imran Khan → inspect intermediary/bridge score → WHY FLAGGED → timeline → community filter.

## Important
All data is synthetic. Investigation Priority is a prototype decision-support signal, not a finding of guilt.
Do not connect aggregate crime statistics to individuals unless an authorized source explicitly establishes the relationship.

## Recommended app mapping
Network = graph.json + relationships.csv
Entities = entities.csv + network_analytics.csv
Evidence = evidence.csv
Timeline = events.csv
Anomalies = alerts.csv
Intelligence = network_analytics.csv + communities.json
Case overview = case.json
