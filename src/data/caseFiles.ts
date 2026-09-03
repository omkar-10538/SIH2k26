// ─── CrimeLens case-file import ───────────────────────────────────────
// Generated from the 14 .docx case files in the project's `cases` folder.
// 14 cases · 113 entities · 118 relationships · 100 evidence items · 69 events.
//
// SOURCING RULES — every row is traceable to the source document, and the
// places where that was hard are handled explicitly rather than papered over:
//
//  1. Relationships. Person/org edges come ONLY from a document's own
//     "Relationship Graph" section, and only from its two unambiguous forms:
//     an explicit tree child ("├── Goldy Brar") or a side-by-side peer chain
//     ("Aryan Khan ─ Arbaaz Merchant"). Arrow flows such as
//     "PNB ↔ Shetty ↓ Fraudulent LoUs ↓ CBI / ED / Interpol" are ignored —
//     they describe how a case progressed, not who is tied to whom, and
//     reading them as edges produced false links like "Gokulnath Shetty —
//     Interpol". Everything else stays a person -> case edge.
//
//  2. State. Five documents never state a location. Rather than let the
//     resolver guess — "Punjab National Bank" would false-match Punjab —
//     those five are filled from the public record, and each carries a
//     `stateSource` note on the case entity recording that the value came
//     from outside the case file.
//
//  3. Evidence. Five documents write their whole evidence list as one
//     comma-separated sentence; those are split into individual records,
//     preserving any "Physical:" / "Digital:" group label. Evidence is
//     attached to the case, plus any person the line itself names — the
//     documents almost never say whose an item is, so most stays
//     case-level and priority scores for these cases remain low until
//     those links are added by hand.
//
// `investigationFlow` on a case entity is the document's stated process
// sequence, kept as provenance rather than invented timeline events.

import type { CaseData } from '@/types';

export const CASE_FILE_DATA: CaseData[] = [
  {
    "case": {
      "id": "CYB-002",
      "name": "Cosmos Bank Cyber Heist (2018)",
      "state": "Maharashtra",
      "districtOrCity": "Pune",
      "crimeCategory": "Cyber Crime — Banking Cyber Heist",
      "incidentStart": "2018-08-11",
      "incidentEnd": "2018-08-13",
      "status": "Charges investigated; multiple convictions reported"
    },
    "entities": [
      {
        "id": "CYB-002",
        "name": "Cosmos Bank Cyber Heist (2018)",
        "type": "case",
        "description": "Cyber Crime — Banking Cyber Heist",
        "metadata": {
          "state": "Maharashtra",
          "district": "Pune",
          "status": "Charges investigated; multiple convictions reported",
          "sourceFile": "CYB-002_Cosmos_Bank_Case_File_Complete.docx",
          "investigationFlow": "Fraud Detection → Account Freeze → Digital Forensics → Log Analysis → International Coordination → Arrests → Court Proceedings"
        }
      },
      {
        "id": "CYB-002-P1",
        "name": "Fahim Shaikh",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P2",
        "name": "Mohammad Saeed Iqbal Hussain Jafari",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P3",
        "name": "Fahim Khan",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P4",
        "name": "Shaikh Mohammed Abdul Jabbar",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P5",
        "name": "Mahesh Rathod",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P6",
        "name": "Naresh Maharana",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P7",
        "name": "U. A. Waz (Anthony)",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P8",
        "name": "Bashir Ahmed",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P9",
        "name": "Feroz Shaikh",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P10",
        "name": "Abdulla Shaikh",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P11",
        "name": "Salman Baig",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Convicted"
        }
      },
      {
        "id": "CYB-002-P12",
        "name": "Kunal Shukla",
        "type": "person",
        "description": "Wanted",
        "metadata": {
          "role": "Wanted",
          "status": "Wanted"
        }
      },
      {
        "id": "CYB-002-P13",
        "name": "Abdul Bhai",
        "type": "person",
        "description": "Wanted",
        "metadata": {
          "role": "Wanted",
          "status": "Wanted"
        }
      },
      {
        "id": "CYB-002-P14",
        "name": "Sumer Shaikh",
        "type": "person",
        "description": "Wanted",
        "metadata": {
          "role": "Wanted",
          "status": "Wanted"
        }
      },
      {
        "id": "CYB-002-O1",
        "name": "Cosmos Co-operative Bank",
        "type": "organization",
        "description": "Victim organisation",
        "metadata": {
          "role": "Victim organisation"
        }
      },
      {
        "id": "CYB-002-O2",
        "name": "Pune Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "CYB-002-O3",
        "name": "Maharashtra Cyber",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "CYB-002-O4",
        "name": "Reserve Bank of India",
        "type": "organization",
        "description": "Supporting agency",
        "metadata": {
          "role": "Supporting agency"
        }
      },
      {
        "id": "CYB-002-L1",
        "name": "Pune, Maharashtra",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Pune",
          "state": "Maharashtra"
        }
      }
    ],
    "relationships": [
      {
        "id": "CYB-002-R1",
        "source": "CYB-002-P1",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Fahim Shaikh — Convicted"
      },
      {
        "id": "CYB-002-R2",
        "source": "CYB-002-P2",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mohammad Saeed Iqbal Hussain Jafari — Convicted"
      },
      {
        "id": "CYB-002-R3",
        "source": "CYB-002-P3",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Fahim Khan — Convicted"
      },
      {
        "id": "CYB-002-R4",
        "source": "CYB-002-P4",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Shaikh Mohammed Abdul Jabbar — Convicted"
      },
      {
        "id": "CYB-002-R5",
        "source": "CYB-002-P5",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mahesh Rathod — Convicted"
      },
      {
        "id": "CYB-002-R6",
        "source": "CYB-002-P6",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Naresh Maharana — Convicted"
      },
      {
        "id": "CYB-002-R7",
        "source": "CYB-002-P7",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "U. A. Waz (Anthony) — Convicted"
      },
      {
        "id": "CYB-002-R8",
        "source": "CYB-002-P8",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Bashir Ahmed — Convicted"
      },
      {
        "id": "CYB-002-R9",
        "source": "CYB-002-P9",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Feroz Shaikh — Convicted"
      },
      {
        "id": "CYB-002-R10",
        "source": "CYB-002-P10",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Abdulla Shaikh — Convicted"
      },
      {
        "id": "CYB-002-R11",
        "source": "CYB-002-P11",
        "target": "CYB-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Salman Baig — Convicted"
      },
      {
        "id": "CYB-002-R12",
        "source": "CYB-002-P12",
        "target": "CYB-002",
        "type": "WANTED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Kunal Shukla — Wanted"
      },
      {
        "id": "CYB-002-R13",
        "source": "CYB-002-P13",
        "target": "CYB-002",
        "type": "WANTED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Abdul Bhai — Wanted"
      },
      {
        "id": "CYB-002-R14",
        "source": "CYB-002-P14",
        "target": "CYB-002",
        "type": "WANTED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sumer Shaikh — Wanted"
      },
      {
        "id": "CYB-002-R15",
        "source": "CYB-002-O1",
        "target": "CYB-002",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Cosmos Co-operative Bank — Victim organisation"
      },
      {
        "id": "CYB-002-R16",
        "source": "CYB-002-O2",
        "target": "CYB-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Pune Police — Investigating agency"
      },
      {
        "id": "CYB-002-R17",
        "source": "CYB-002-O3",
        "target": "CYB-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Maharashtra Cyber — Investigating agency"
      },
      {
        "id": "CYB-002-R18",
        "source": "CYB-002-O4",
        "target": "CYB-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "2018-08-13",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Reserve Bank of India — Supporting agency"
      },
      {
        "id": "CYB-002-R19",
        "source": "CYB-002",
        "target": "CYB-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-08-11",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Pune, Maharashtra"
      }
    ],
    "evidence": [
      {
        "id": "CYB-002-EV1",
        "type": "Financial records",
        "title": "Atm transaction logs",
        "summary": "ATM transaction logs",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-002-EV2",
        "type": "Financial records",
        "title": "Swift records",
        "summary": "SWIFT records",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-002-EV3",
        "type": "System logs",
        "title": "Server logs",
        "summary": "Server logs",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-002-EV4",
        "type": "System logs",
        "title": "Malware artifacts",
        "summary": "Malware artifacts",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-002-EV5",
        "type": "CCTV / video",
        "title": "Cctv footage",
        "summary": "CCTV footage",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-002-EV6",
        "type": "System logs",
        "title": "Network logs",
        "summary": "Network logs",
        "date": "2018-08-11",
        "entityIds": [
          "CYB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "CYB-002-E1",
        "date": "2018-08-11",
        "time": "",
        "category": "Case event",
        "title": "Malware compromised bank systems.",
        "description": "11 Aug 2018: Malware compromised bank systems.",
        "entityIds": [
          "CYB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-002-E2",
        "date": "2018-08-11",
        "time": "",
        "category": "Case event",
        "title": "Fraudulent ATM withdrawals worldwide.",
        "description": "11–12 Aug: Fraudulent ATM withdrawals worldwide.",
        "entityIds": [
          "CYB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-002-E3",
        "date": "2018-08-11",
        "time": "",
        "category": "Detection",
        "title": "Fraudulent SWIFT transfer detected.",
        "description": "13 Aug: Fraudulent SWIFT transfer detected.",
        "entityIds": [
          "CYB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-002-E4",
        "date": "2018-08-11",
        "time": "",
        "category": "Investigation",
        "title": "Cyber investigation launched.",
        "description": "Cyber investigation launched.",
        "entityIds": [
          "CYB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-002-E5",
        "date": "2018-08-11",
        "time": "",
        "category": "Arrest",
        "title": "Arrests and convictions followed in subsequent years.",
        "description": "Arrests and convictions followed in subsequent years.",
        "entityIds": [
          "CYB-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "CYB-002-P1",
          "CYB-002-P2",
          "CYB-002-P3",
          "CYB-002-P4",
          "CYB-002-P5",
          "CYB-002-P6",
          "CYB-002-P7",
          "CYB-002-P8",
          "CYB-002-P9",
          "CYB-002-P10",
          "CYB-002-P11",
          "CYB-002-P12",
          "CYB-002-P13",
          "CYB-002-P14"
        ],
        "internalConnections": 0,
        "externalBridges": 14,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "CYB-002-O2",
          "CYB-002-O3",
          "CYB-002-O4"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "CYB-003",
      "name": "Jamtara Phishing Scam",
      "state": "Jharkhand",
      "districtOrCity": "Jamtara",
      "crimeCategory": "Cyber Crime — Phishing / Vishing",
      "incidentStart": "",
      "incidentEnd": "",
      "status": "Ongoing"
    },
    "entities": [
      {
        "id": "CYB-003",
        "name": "Jamtara Phishing Scam",
        "type": "case",
        "description": "Cyber Crime — Phishing / Vishing",
        "metadata": {
          "state": "Jharkhand",
          "district": "Jamtara",
          "status": "Ongoing",
          "sourceFile": "CYB-002_Jamtara_Phishing_Scam_CrimeLens.docx"
        }
      },
      {
        "id": "CYB-003-O1",
        "name": "Jharkhand Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "CYB-003-L1",
        "name": "Jamtara, Jharkhand",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Jamtara",
          "state": "Jharkhand"
        }
      }
    ],
    "relationships": [
      {
        "id": "CYB-003-R1",
        "source": "CYB-003-O1",
        "target": "CYB-003",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jharkhand Police — Investigating agency"
      },
      {
        "id": "CYB-003-R2",
        "source": "CYB-003",
        "target": "CYB-003-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jamtara, Jharkhand"
      }
    ],
    "evidence": [
      {
        "id": "CYB-003-EV1",
        "type": "Digital device",
        "title": "Mobile phones",
        "summary": "Mobile phones",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV2",
        "type": "Digital device",
        "title": "Sim cards",
        "summary": "SIM cards",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV3",
        "type": "Documentary",
        "title": "Fake kyc documents",
        "summary": "fake KYC documents",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV4",
        "type": "Digital device",
        "title": "Atm cards",
        "summary": "ATM cards",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV5",
        "type": "Financial records",
        "title": "Passbooks",
        "summary": "passbooks",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV6",
        "type": "Financial records",
        "title": "Bank statements",
        "summary": "bank statements",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV7",
        "type": "Call records",
        "title": "Call detail records (cdrs)",
        "summary": "call detail records (CDRs)",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV8",
        "type": "Digital communications",
        "title": "Whatsapp chats",
        "summary": "WhatsApp chats",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV9",
        "type": "Financial records",
        "title": "Upi transactions",
        "summary": "UPI transactions",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV10",
        "type": "Financial records",
        "title": "Digital wallets",
        "summary": "digital wallets",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "CYB-003-EV11",
        "type": "Digital device",
        "title": "Laptops",
        "summary": "laptops",
        "date": "",
        "entityIds": [
          "CYB-003"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "CYB-003-E1",
        "date": "2015",
        "time": "",
        "category": "Case event",
        "title": "Large rise in phishing operations",
        "description": "2015–2017 – Large rise in phishing operations",
        "entityIds": [
          "CYB-003"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-003-E2",
        "date": "2018",
        "time": "",
        "category": "Arrest",
        "title": "Multi-state raids and arrests",
        "description": "2018–2021 – Multi-state raids and arrests",
        "entityIds": [
          "CYB-003"
        ],
        "evidenceIds": []
      },
      {
        "id": "CYB-003-E3",
        "date": "2022",
        "time": "",
        "category": "Investigation",
        "title": "Continuing cybercrime investigations and prosecutions",
        "description": "2022–Present – Continuing cybercrime investigations and prosecutions",
        "entityIds": [
          "CYB-003"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "CYB-003-O1"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#38BDF8"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ECO-001",
      "name": "Punjab National Bank Scam (2018)",
      "state": "Maharashtra",
      "districtOrCity": "Mumbai",
      "crimeCategory": "Economic & Bank Crime",
      "incidentStart": "2018-01",
      "incidentEnd": "",
      "status": "Ongoing legal proceedings and extradition efforts"
    },
    "entities": [
      {
        "id": "ECO-001",
        "name": "Punjab National Bank Scam (2018)",
        "type": "case",
        "description": "Economic & Bank Crime",
        "metadata": {
          "state": "Maharashtra",
          "district": "Mumbai",
          "status": "Ongoing legal proceedings and extradition efforts",
          "sourceFile": "ECO-001_Punjab_National_Bank_Scam_2018_CrimeLens.docx",
          "stateSource": "Public record — PNB Brady House branch, Mumbai"
        }
      },
      {
        "id": "ECO-001-P1",
        "name": "Nirav Modi",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Charge sheeted"
        }
      },
      {
        "id": "ECO-001-P2",
        "name": "Mehul Choksi",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Charge sheeted"
        }
      },
      {
        "id": "ECO-001-P3",
        "name": "Gokulnath Shetty",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Former PNB official"
        }
      },
      {
        "id": "ECO-001-O1",
        "name": "Punjab National Bank",
        "type": "organization",
        "description": "Victim organisation",
        "metadata": {
          "role": "Victim organisation"
        }
      },
      {
        "id": "ECO-001-O2",
        "name": "Central Bureau of Investigation",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ECO-001-O3",
        "name": "Enforcement Directorate",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ECO-001-O4",
        "name": "Interpol",
        "type": "organization",
        "description": "Supporting agency",
        "metadata": {
          "role": "Supporting agency"
        }
      },
      {
        "id": "ECO-001-L1",
        "name": "Mumbai, Maharashtra",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Mumbai",
          "state": "Maharashtra"
        }
      }
    ],
    "relationships": [
      {
        "id": "ECO-001-R1",
        "source": "ECO-001-P1",
        "target": "ECO-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Nirav Modi — Charge sheeted"
      },
      {
        "id": "ECO-001-R2",
        "source": "ECO-001-P2",
        "target": "ECO-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mehul Choksi — Charge sheeted"
      },
      {
        "id": "ECO-001-R3",
        "source": "ECO-001-P3",
        "target": "ECO-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Gokulnath Shetty — Former PNB official"
      },
      {
        "id": "ECO-001-R4",
        "source": "ECO-001-O1",
        "target": "ECO-001",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Punjab National Bank — Victim organisation"
      },
      {
        "id": "ECO-001-R5",
        "source": "ECO-001-O2",
        "target": "ECO-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Central Bureau of Investigation — Investigating agency"
      },
      {
        "id": "ECO-001-R6",
        "source": "ECO-001-O3",
        "target": "ECO-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Enforcement Directorate — Investigating agency"
      },
      {
        "id": "ECO-001-R7",
        "source": "ECO-001-O4",
        "target": "ECO-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "2018-01",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Interpol — Supporting agency"
      },
      {
        "id": "ECO-001-R8",
        "source": "ECO-001",
        "target": "ECO-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2018-01",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mumbai, Maharashtra"
      }
    ],
    "evidence": [
      {
        "id": "ECO-001-EV1",
        "type": "Financial records",
        "title": "Swift transaction logs",
        "summary": "SWIFT transaction logs",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV2",
        "type": "Documentary",
        "title": "Letters of undertaking",
        "summary": "Letters of Undertaking",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV3",
        "type": "Financial records",
        "title": "Banking records",
        "summary": "banking records",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV4",
        "type": "Digital communications",
        "title": "Emails",
        "summary": "emails",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV5",
        "type": "Documentary",
        "title": "Company records",
        "summary": "company records",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV6",
        "type": "Financial records",
        "title": "Financial statements",
        "summary": "financial statements",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV7",
        "type": "Financial records",
        "title": "Audit reports",
        "summary": "audit reports",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-001-EV8",
        "type": "Documentary",
        "title": "Asset documents",
        "summary": "asset documents",
        "date": "2018-01",
        "entityIds": [
          "ECO-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ECO-001-E1",
        "date": "2018-01",
        "time": "",
        "category": "Detection",
        "title": "Fraud detected by PNB",
        "description": "Jan 2018 – Fraud detected by PNB",
        "entityIds": [
          "ECO-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-001-E2",
        "date": "2018-02",
        "time": "",
        "category": "FIR registered",
        "title": "CBI registers FIRs",
        "description": "Feb 2018 – CBI registers FIRs",
        "entityIds": [
          "ECO-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-001-E3",
        "date": "2018",
        "time": "",
        "category": "Raid",
        "title": "ED raids and asset attachments",
        "description": "2018 onward – ED raids and asset attachments",
        "entityIds": [
          "ECO-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-001-E4",
        "date": "2019",
        "time": "",
        "category": "Court proceeding",
        "title": "Extradition and court proceedings continue",
        "description": "2019–Present – Extradition and court proceedings continue",
        "entityIds": [
          "ECO-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "ECO-001-P1",
          "ECO-001-P2",
          "ECO-001-P3"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "ECO-001-O2",
          "ECO-001-O3",
          "ECO-001-O4"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ECO-002",
      "name": "PMC Bank Scam (2019)",
      "state": "Maharashtra",
      "districtOrCity": "Mumbai",
      "crimeCategory": "Economic & Bank Crime",
      "incidentStart": "2019",
      "incidentEnd": "",
      "status": "Ongoing"
    },
    "entities": [
      {
        "id": "ECO-002",
        "name": "PMC Bank Scam (2019)",
        "type": "case",
        "description": "Economic & Bank Crime",
        "metadata": {
          "state": "Maharashtra",
          "district": "Mumbai",
          "status": "Ongoing",
          "sourceFile": "ECO-002_PMC_Bank_Scam_2019_CrimeLens.docx",
          "stateSource": "Public record — Punjab & Maharashtra Co-operative Bank, Mumbai HQ"
        }
      },
      {
        "id": "ECO-002-P1",
        "name": "Joy Thomas",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Former Managing Director"
        }
      },
      {
        "id": "ECO-002-P2",
        "name": "Waryam Singh",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Former Chairman"
        }
      },
      {
        "id": "ECO-002-P3",
        "name": "Rakesh Wadhawan",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "HDIL promoter"
        }
      },
      {
        "id": "ECO-002-P4",
        "name": "Sarang Wadhawan",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "HDIL promoter"
        }
      },
      {
        "id": "ECO-002-O1",
        "name": "PMC Bank",
        "type": "organization",
        "description": "Victim organisation",
        "metadata": {
          "role": "Victim organisation"
        }
      },
      {
        "id": "ECO-002-O2",
        "name": "HDIL",
        "type": "organization",
        "description": "Associated company",
        "metadata": {
          "role": "Associated company"
        }
      },
      {
        "id": "ECO-002-L1",
        "name": "Mumbai, Maharashtra",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Mumbai",
          "state": "Maharashtra"
        }
      }
    ],
    "relationships": [
      {
        "id": "ECO-002-R1",
        "source": "ECO-002-P1",
        "target": "ECO-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Joy Thomas — Former Managing Director"
      },
      {
        "id": "ECO-002-R2",
        "source": "ECO-002-P2",
        "target": "ECO-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Waryam Singh — Former Chairman"
      },
      {
        "id": "ECO-002-R3",
        "source": "ECO-002-P3",
        "target": "ECO-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Rakesh Wadhawan — HDIL promoter"
      },
      {
        "id": "ECO-002-R4",
        "source": "ECO-002-P4",
        "target": "ECO-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sarang Wadhawan — HDIL promoter"
      },
      {
        "id": "ECO-002-R5",
        "source": "ECO-002-O1",
        "target": "ECO-002",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "PMC Bank — Victim organisation"
      },
      {
        "id": "ECO-002-R6",
        "source": "ECO-002-O2",
        "target": "ECO-002",
        "type": "LINKED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "2019",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "HDIL — Associated company"
      },
      {
        "id": "ECO-002-R7",
        "source": "ECO-002",
        "target": "ECO-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mumbai, Maharashtra"
      }
    ],
    "evidence": [
      {
        "id": "ECO-002-EV1",
        "type": "Financial records",
        "title": "Loan records",
        "summary": "Loan records",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV2",
        "type": "Other evidence",
        "title": "Internal banking data",
        "summary": "internal banking data",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV3",
        "type": "Financial records",
        "title": "Audit reports",
        "summary": "audit reports",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV4",
        "type": "Documentary",
        "title": "Board meeting records",
        "summary": "board meeting records",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV5",
        "type": "Digital communications",
        "title": "Digital communications",
        "summary": "digital communications",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV6",
        "type": "Documentary",
        "title": "Property records",
        "summary": "property records",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV7",
        "type": "Financial records",
        "title": "Financial statements",
        "summary": "financial statements",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ECO-002-EV8",
        "type": "Financial records",
        "title": "Account ledgers",
        "summary": "account ledgers",
        "date": "2019",
        "entityIds": [
          "ECO-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ECO-002-E1",
        "date": "2019-09",
        "time": "",
        "category": "Case event",
        "title": "RBI imposes restrictions on PMC Bank",
        "description": "Sept 2019 – RBI imposes restrictions on PMC Bank",
        "entityIds": [
          "ECO-002",
          "ECO-002-O1"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-002-E2",
        "date": "2019",
        "time": "",
        "category": "Case event",
        "title": "EOW registers criminal case",
        "description": "2019 – EOW registers criminal case",
        "entityIds": [
          "ECO-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-002-E3",
        "date": "2019",
        "time": "",
        "category": "Arrest",
        "title": "ED attaches assets and arrests key accused",
        "description": "2019–2020 – ED attaches assets and arrests key accused",
        "entityIds": [
          "ECO-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ECO-002-E4",
        "date": "2019",
        "time": "",
        "category": "Court proceeding",
        "title": "Court proceedings continue",
        "description": "Subsequent years – Court proceedings continue",
        "entityIds": [
          "ECO-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "ECO-002-P1",
          "ECO-002-P2",
          "ECO-002-P3",
          "ECO-002-P4"
        ],
        "internalConnections": 0,
        "externalBridges": 4,
        "color": "#38BDF8"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "MUR-001",
      "name": "Sheena Bora Murder Case",
      "state": "Maharashtra",
      "districtOrCity": "Mumbai",
      "crimeCategory": "Murder",
      "incidentStart": "2012",
      "incidentEnd": "2015",
      "status": "Trial ongoing before Special CBI Court"
    },
    "entities": [
      {
        "id": "MUR-001",
        "name": "Sheena Bora Murder Case",
        "type": "case",
        "description": "Murder",
        "metadata": {
          "state": "Maharashtra",
          "district": "Mumbai",
          "status": "Trial ongoing before Special CBI Court",
          "sourceFile": "MUR-001_Sheena_Bora_Murder_Case_CrimeLens.docx",
          "stateSource": "Public record — Mumbai Police / body recovered in Raigad district"
        }
      },
      {
        "id": "MUR-001-P1",
        "name": "Sheena Bora",
        "type": "person",
        "description": "Victim",
        "metadata": {
          "role": "Victim",
          "status": "Deceased"
        }
      },
      {
        "id": "MUR-001-P2",
        "name": "Indrani Mukerjea",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "On trial"
        }
      },
      {
        "id": "MUR-001-P3",
        "name": "Peter Mukerjea",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "On trial"
        }
      },
      {
        "id": "MUR-001-P4",
        "name": "Sanjeev Khanna",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "On trial"
        }
      },
      {
        "id": "MUR-001-P5",
        "name": "Shyamvar Rai",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Approver / witness"
        }
      },
      {
        "id": "MUR-001-O1",
        "name": "Mumbai Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "MUR-001-O2",
        "name": "Central Bureau of Investigation",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "MUR-001-L1",
        "name": "Mumbai, Maharashtra",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Mumbai",
          "state": "Maharashtra"
        }
      }
    ],
    "relationships": [
      {
        "id": "MUR-001-R1",
        "source": "MUR-001-P1",
        "target": "MUR-001",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sheena Bora — Deceased"
      },
      {
        "id": "MUR-001-R2",
        "source": "MUR-001-P2",
        "target": "MUR-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Indrani Mukerjea — On trial"
      },
      {
        "id": "MUR-001-R3",
        "source": "MUR-001-P3",
        "target": "MUR-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Peter Mukerjea — On trial"
      },
      {
        "id": "MUR-001-R4",
        "source": "MUR-001-P4",
        "target": "MUR-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sanjeev Khanna — On trial"
      },
      {
        "id": "MUR-001-R5",
        "source": "MUR-001-P5",
        "target": "MUR-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Shyamvar Rai — Approver / witness"
      },
      {
        "id": "MUR-001-R6",
        "source": "MUR-001-O1",
        "target": "MUR-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mumbai Police — Investigating agency"
      },
      {
        "id": "MUR-001-R7",
        "source": "MUR-001-O2",
        "target": "MUR-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Central Bureau of Investigation — Investigating agency"
      },
      {
        "id": "MUR-001-R8",
        "source": "MUR-001",
        "target": "MUR-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mumbai, Maharashtra"
      },
      {
        "id": "MUR-001-R9",
        "source": "MUR-001-P2",
        "target": "MUR-001-P3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012",
        "lastObserved": "2015",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "MUR-001-EV1",
        "type": "Forensic / DNA",
        "title": "Recovered skeletal remains",
        "summary": "Recovered skeletal remains",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-001-EV2",
        "type": "Forensic / DNA",
        "title": "Dna examination",
        "summary": "DNA examination",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-001-EV3",
        "type": "Call records",
        "title": "Mobile call records",
        "summary": "mobile call records",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-001-EV4",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "witness statements",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-001-EV5",
        "type": "Vehicle",
        "title": "Vehicle movement details",
        "summary": "vehicle movement details",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-001-EV6",
        "type": "Documentary",
        "title": "Documentary evidence",
        "summary": "documentary evidence",
        "date": "2012",
        "entityIds": [
          "MUR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "MUR-001-E1",
        "date": "2012",
        "time": "",
        "category": "Disappearance",
        "title": "Sheena Bora disappears",
        "description": "2012 – Sheena Bora disappears",
        "entityIds": [
          "MUR-001",
          "MUR-001-P1"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-001-E2",
        "date": "2015",
        "time": "",
        "category": "Arrest",
        "title": "Shyamvar Rai arrested in unrelated case",
        "description": "2015 – Shyamvar Rai arrested in unrelated case",
        "entityIds": [
          "MUR-001",
          "MUR-001-P5"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-001-E3",
        "date": "2015",
        "time": "",
        "category": "Incident",
        "title": "Murder investigation begins",
        "description": "2015 – Murder investigation begins",
        "entityIds": [
          "MUR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-001-E4",
        "date": "2015",
        "time": "",
        "category": "Case event",
        "title": "CBI takes over",
        "description": "2015 – CBI takes over",
        "entityIds": [
          "MUR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-001-E5",
        "date": "2016",
        "time": "",
        "category": "Court proceeding",
        "title": "Court proceedings continue",
        "description": "2016–Present – Court proceedings continue",
        "entityIds": [
          "MUR-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "MUR-001-P2",
          "MUR-001-P3",
          "MUR-001-P4",
          "MUR-001-P5"
        ],
        "internalConnections": 0,
        "externalBridges": 4,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Victims",
        "description": "Persons recorded as victims",
        "memberIds": [
          "MUR-001-P1"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#F472B6"
      },
      {
        "id": 3,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "MUR-001-O1",
          "MUR-001-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#34D399"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "MUR-002",
      "name": "Navruna Chakravarty Kidnapping and Murder Case",
      "state": "Bihar",
      "districtOrCity": "Muzaffarpur",
      "crimeCategory": "Kidnapping and Murder",
      "incidentStart": "2012-09-17",
      "incidentEnd": "2012-09-18",
      "status": "No conviction secured"
    },
    "entities": [
      {
        "id": "MUR-002",
        "name": "Navruna Chakravarty Kidnapping and Murder Case",
        "type": "case",
        "description": "Kidnapping and Murder",
        "metadata": {
          "state": "Bihar",
          "district": "Muzaffarpur",
          "status": "No conviction secured",
          "sourceFile": "MUR-002_Navruna_Chakravarty_Kidnapping_Murder_Case_CrimeLens.docx",
          "investigationFlow": "Kidnapping Report → Crime Scene Examination → Neighbour Inquiry → Witness Statements → Search Operation → Recovery of Skeleton → DNA Examination → CID Investigation → CBI Investigation → Scientific Tests → Court Proceedings → Closure Report"
        }
      },
      {
        "id": "MUR-002-P1",
        "name": "Navruna Chakravarty",
        "type": "person",
        "description": "Victim",
        "metadata": {
          "role": "Victim",
          "status": "Deceased — age 14, student"
        }
      },
      {
        "id": "MUR-002-P2",
        "name": "Atulya Chakravarty",
        "type": "person",
        "description": "Family",
        "metadata": {
          "role": "Family",
          "status": "Father"
        }
      },
      {
        "id": "MUR-002-P3",
        "name": "Rina Chakravarty",
        "type": "person",
        "description": "Family",
        "metadata": {
          "role": "Family",
          "status": "Mother"
        }
      },
      {
        "id": "MUR-002-O1",
        "name": "Muzaffarpur Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "MUR-002-O2",
        "name": "Bihar CID",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "MUR-002-O3",
        "name": "Central Bureau of Investigation",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "MUR-002-L1",
        "name": "Muzaffarpur, Bihar",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Muzaffarpur",
          "state": "Bihar"
        }
      }
    ],
    "relationships": [
      {
        "id": "MUR-002-R1",
        "source": "MUR-002-P1",
        "target": "MUR-002",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Navruna Chakravarty — Deceased — age 14, student"
      },
      {
        "id": "MUR-002-R2",
        "source": "MUR-002-P2",
        "target": "MUR-002",
        "type": "RELATED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Atulya Chakravarty — Father"
      },
      {
        "id": "MUR-002-R3",
        "source": "MUR-002-P3",
        "target": "MUR-002",
        "type": "RELATED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Rina Chakravarty — Mother"
      },
      {
        "id": "MUR-002-R4",
        "source": "MUR-002-O1",
        "target": "MUR-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Muzaffarpur Police — Investigating agency"
      },
      {
        "id": "MUR-002-R5",
        "source": "MUR-002-O2",
        "target": "MUR-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Bihar CID — Investigating agency"
      },
      {
        "id": "MUR-002-R6",
        "source": "MUR-002-O3",
        "target": "MUR-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Central Bureau of Investigation — Investigating agency"
      },
      {
        "id": "MUR-002-R7",
        "source": "MUR-002",
        "target": "MUR-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Muzaffarpur, Bihar"
      },
      {
        "id": "MUR-002-R8",
        "source": "MUR-002-P1",
        "target": "MUR-002-P2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "MUR-002-R9",
        "source": "MUR-002-P1",
        "target": "MUR-002-P3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "MUR-002-R10",
        "source": "MUR-002-P1",
        "target": "MUR-002-O1",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "MUR-002-R11",
        "source": "MUR-002-P1",
        "target": "MUR-002-O2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "MUR-002-R12",
        "source": "MUR-002-P1",
        "target": "MUR-002-O3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2012-09-17",
        "lastObserved": "2012-09-18",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "MUR-002-EV1",
        "type": "Forensic / DNA",
        "title": "Skeletal remains",
        "summary": "Physical Evidence: Skeletal remains",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV2",
        "type": "Forensic / DNA",
        "title": "Dna identification, medical examination",
        "summary": "Forensic Evidence: DNA identification, medical examination",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV3",
        "type": "Documentary",
        "title": "Fir",
        "summary": "Documentary Evidence: FIR",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV4",
        "type": "Documentary",
        "title": "Investigation reports",
        "summary": "Documentary Evidence: investigation reports",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV5",
        "type": "Documentary",
        "title": "Witness statements",
        "summary": "Documentary Evidence: witness statements",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV6",
        "type": "Forensic / DNA",
        "title": "Polygraph",
        "summary": "Scientific Tests Reported: Polygraph",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV7",
        "type": "Forensic / DNA",
        "title": "Narco-analysis",
        "summary": "Scientific Tests Reported: narco-analysis",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "MUR-002-EV8",
        "type": "Forensic / DNA",
        "title": "Brain mapping (reported during investigation)",
        "summary": "Scientific Tests Reported: brain mapping (reported during investigation)",
        "date": "2012-09-17",
        "entityIds": [
          "MUR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "MUR-002-E1",
        "date": "2012-09-17",
        "time": "",
        "category": "Case event",
        "title": "Navruna goes to sleep.",
        "description": "17 Sept 2012 – Navruna goes to sleep.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E2",
        "date": "2012-09-17",
        "time": "",
        "category": "Disappearance",
        "title": "She disappears from her bedroom.",
        "description": "Night – She disappears from her bedroom.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E3",
        "date": "2012-09-17",
        "time": "",
        "category": "FIR registered",
        "title": "Parents discover she is missing; police informed and FIR registered.",
        "description": "18 Sept – Parents discover she is missing; police informed and FIR registered.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E4",
        "date": "2012-09-17",
        "time": "",
        "category": "Case event",
        "title": "Search operations begin; suspects questioned.",
        "description": "Search operations begin; suspects questioned.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E5",
        "date": "2012-09-17",
        "time": "",
        "category": "Investigation",
        "title": "CID takes over investigation.",
        "description": "CID takes over investigation.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E6",
        "date": "2012-09-17",
        "time": "",
        "category": "Recovery",
        "title": "Skeletal remains recovered from nearby drain.",
        "description": "Skeletal remains recovered from nearby drain.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E7",
        "date": "2012-09-17",
        "time": "",
        "category": "FIR registered",
        "title": "DNA confirms identity.",
        "description": "DNA confirms identity.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E8",
        "date": "2012-09-17",
        "time": "",
        "category": "Case event",
        "title": "Case transferred to CBI.",
        "description": "Case transferred to CBI.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E9",
        "date": "2012-09-17",
        "time": "",
        "category": "Investigation",
        "title": "Scientific tests and further investigation.",
        "description": "Scientific tests and further investigation.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "MUR-002-E10",
        "date": "2012-09-17",
        "time": "",
        "category": "Case event",
        "title": "CBI files closure report.",
        "description": "CBI files closure report.",
        "entityIds": [
          "MUR-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "MUR-002-P2",
          "MUR-002-P3"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Victims",
        "description": "Persons recorded as victims",
        "memberIds": [
          "MUR-002-P1"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#F472B6"
      },
      {
        "id": 3,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "MUR-002-O1",
          "MUR-002-O2",
          "MUR-002-O3"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#34D399"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "NAR-001",
      "name": "Mundra Port Heroin Seizure (2021)",
      "state": "Gujarat",
      "districtOrCity": "Kutch",
      "crimeCategory": "Narcotics Trafficking",
      "incidentStart": "2021-09-13",
      "incidentEnd": "2021-09-22",
      "status": "NIA charge sheets filed before Special NIA Court"
    },
    "entities": [
      {
        "id": "NAR-001",
        "name": "Mundra Port Heroin Seizure (2021)",
        "type": "case",
        "description": "Narcotics Trafficking",
        "metadata": {
          "state": "Gujarat",
          "district": "Kutch",
          "status": "NIA charge sheets filed before Special NIA Court",
          "sourceFile": "NAR-001_Mundra_Port_Heroin_Seizure_2021_CrimeLens.docx"
        }
      },
      {
        "id": "NAR-001-O1",
        "name": "Aashi Trading Company",
        "type": "organization",
        "description": "Accused entity",
        "metadata": {
          "role": "Accused entity"
        }
      },
      {
        "id": "NAR-001-O2",
        "name": "Directorate of Revenue Intelligence",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "NAR-001-O3",
        "name": "National Investigation Agency",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "NAR-001-L1",
        "name": "Kutch, Gujarat",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Kutch",
          "state": "Gujarat"
        }
      }
    ],
    "relationships": [
      {
        "id": "NAR-001-R1",
        "source": "NAR-001-O1",
        "target": "NAR-001",
        "type": "LINKED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-09-13",
        "lastObserved": "2021-09-22",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Aashi Trading Company — Accused entity"
      },
      {
        "id": "NAR-001-R2",
        "source": "NAR-001-O2",
        "target": "NAR-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-09-13",
        "lastObserved": "2021-09-22",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Directorate of Revenue Intelligence — Investigating agency"
      },
      {
        "id": "NAR-001-R3",
        "source": "NAR-001-O3",
        "target": "NAR-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-09-13",
        "lastObserved": "2021-09-22",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "National Investigation Agency — Investigating agency"
      },
      {
        "id": "NAR-001-R4",
        "source": "NAR-001",
        "target": "NAR-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-09-13",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Kutch, Gujarat"
      }
    ],
    "evidence": [
      {
        "id": "NAR-001-EV1",
        "type": "Narcotics / contraband",
        "title": "Heroin",
        "summary": "Physical: heroin",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV2",
        "type": "Narcotics / contraband",
        "title": "Containers",
        "summary": "Physical: containers",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV3",
        "type": "Narcotics / contraband",
        "title": "Talc stones",
        "summary": "Physical: talc stones",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV4",
        "type": "Documentary",
        "title": "Shipping documents",
        "summary": "Physical: shipping documents",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV5",
        "type": "Digital device",
        "title": "Phones",
        "summary": "Digital: phones",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV6",
        "type": "Digital communications",
        "title": "Emails",
        "summary": "Digital: emails",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV7",
        "type": "Financial records",
        "title": "Financial records",
        "summary": "Digital: financial records",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-001-EV8",
        "type": "Documentary",
        "title": "Customs declarations",
        "summary": "Digital: customs declarations",
        "date": "2021-09-13",
        "entityIds": [
          "NAR-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "NAR-001-E1",
        "date": "2021-09-13",
        "time": "",
        "category": "Case event",
        "title": "Containers detained",
        "description": "13 Sept 2021 – Containers detained",
        "entityIds": [
          "NAR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-001-E2",
        "date": "2021-09-17",
        "time": "",
        "category": "Recovery",
        "title": "Heroin recovered",
        "description": "17–19 Sept 2021 – Heroin recovered",
        "entityIds": [
          "NAR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-001-E3",
        "date": "2021-09-22",
        "time": "",
        "category": "Arrest",
        "title": "Initial arrests announced",
        "description": "22 Sept 2021 – Initial arrests announced",
        "entityIds": [
          "NAR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-001-E4",
        "date": "2021-10-06",
        "time": "",
        "category": "Case event",
        "title": "Case transferred to NIA",
        "description": "6 Oct 2021 – Case transferred to NIA",
        "entityIds": [
          "NAR-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-001-E5",
        "date": "2022",
        "time": "",
        "category": "Charge sheet",
        "title": "Supplementary charge sheets filed",
        "description": "2022–2023 – Supplementary charge sheets filed",
        "entityIds": [
          "NAR-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "NAR-001-O2",
          "NAR-001-O3"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#38BDF8"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "NAR-002",
      "name": "Mumbai Cruise Drug Case (2021)",
      "state": "Maharashtra",
      "districtOrCity": "Mumbai",
      "crimeCategory": "Narcotics",
      "incidentStart": "2021-10",
      "incidentEnd": "",
      "status": "Ongoing"
    },
    "entities": [
      {
        "id": "NAR-002",
        "name": "Mumbai Cruise Drug Case (2021)",
        "type": "case",
        "description": "Narcotics",
        "metadata": {
          "state": "Maharashtra",
          "district": "Mumbai",
          "status": "Ongoing",
          "sourceFile": "NAR-002_Mumbai_Cruise_Drug_Case_CrimeLens.docx",
          "stateSource": "Public record — NCB Mumbai zonal unit, cruise off Mumbai coast"
        }
      },
      {
        "id": "NAR-002-P1",
        "name": "Aryan Khan",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in FIR"
        }
      },
      {
        "id": "NAR-002-P2",
        "name": "Arbaaz Merchant",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in FIR"
        }
      },
      {
        "id": "NAR-002-P3",
        "name": "Munmun Dhamecha",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in FIR"
        }
      },
      {
        "id": "NAR-002-P4",
        "name": "Sameer Wankhede",
        "type": "person",
        "description": "Investigator",
        "metadata": {
          "role": "Investigator",
          "status": "NCB investigating officer"
        }
      },
      {
        "id": "NAR-002-O1",
        "name": "Narcotics Control Bureau",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "NAR-002-L1",
        "name": "Mumbai, Maharashtra",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Mumbai",
          "state": "Maharashtra"
        }
      }
    ],
    "relationships": [
      {
        "id": "NAR-002-R1",
        "source": "NAR-002-P1",
        "target": "NAR-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Aryan Khan — Named in FIR"
      },
      {
        "id": "NAR-002-R2",
        "source": "NAR-002-P2",
        "target": "NAR-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Arbaaz Merchant — Named in FIR"
      },
      {
        "id": "NAR-002-R3",
        "source": "NAR-002-P3",
        "target": "NAR-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Munmun Dhamecha — Named in FIR"
      },
      {
        "id": "NAR-002-R4",
        "source": "NAR-002-P4",
        "target": "NAR-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sameer Wankhede — NCB investigating officer"
      },
      {
        "id": "NAR-002-R5",
        "source": "NAR-002-O1",
        "target": "NAR-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Narcotics Control Bureau — Investigating agency"
      },
      {
        "id": "NAR-002-R6",
        "source": "NAR-002",
        "target": "NAR-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mumbai, Maharashtra"
      },
      {
        "id": "NAR-002-R7",
        "source": "NAR-002-P1",
        "target": "NAR-002-P2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "NAR-002-R8",
        "source": "NAR-002-P2",
        "target": "NAR-002-P3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2021-10",
        "lastObserved": "2021-10",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "NAR-002-EV1",
        "type": "Documentary",
        "title": "Seizure memos",
        "summary": "Seizure memos",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV2",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "witness statements",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV3",
        "type": "Digital device",
        "title": "Mobile phones",
        "summary": "mobile phones",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV4",
        "type": "Digital communications",
        "title": "Electronic communications",
        "summary": "electronic communications",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV5",
        "type": "Forensic / DNA",
        "title": "Forensic examination reports",
        "summary": "forensic examination reports",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV6",
        "type": "CCTV / video",
        "title": "Cctv footage where applicable",
        "summary": "CCTV footage where applicable",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "NAR-002-EV7",
        "type": "Documentary",
        "title": "Procedural records",
        "summary": "procedural records",
        "date": "2021-10",
        "entityIds": [
          "NAR-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "NAR-002-E1",
        "date": "2021-10-02",
        "time": "",
        "category": "Raid",
        "title": "NCB raid on cruise ship",
        "description": "2 Oct 2021 – NCB raid on cruise ship",
        "entityIds": [
          "NAR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-002-E2",
        "date": "2021-10",
        "time": "",
        "category": "Arrest",
        "title": "Arrests and court hearings",
        "description": "Oct 2021 – Arrests and court hearings",
        "entityIds": [
          "NAR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-002-E3",
        "date": "2021-10",
        "time": "",
        "category": "Court proceeding",
        "title": "Bail granted by Bombay High Court",
        "description": "Late Oct 2021 – Bail granted by Bombay High Court",
        "entityIds": [
          "NAR-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "NAR-002-E4",
        "date": "2022",
        "time": "",
        "category": "Case event",
        "title": "SIT review and further developments",
        "description": "2022 – SIT review and further developments",
        "entityIds": [
          "NAR-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "NAR-002-P1",
          "NAR-002-P2",
          "NAR-002-P3",
          "NAR-002-P4"
        ],
        "internalConnections": 0,
        "externalBridges": 4,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "NAR-002-O1"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ORG-001",
      "name": "Sidhu Moose Wala Murder Conspiracy (2022)",
      "state": "Punjab",
      "districtOrCity": "Mansa",
      "crimeCategory": "Organized Crime — Murder Conspiracy",
      "incidentStart": "2022-05-29",
      "incidentEnd": "",
      "status": "Proceedings ongoing"
    },
    "entities": [
      {
        "id": "ORG-001",
        "name": "Sidhu Moose Wala Murder Conspiracy (2022)",
        "type": "case",
        "description": "Organized Crime — Murder Conspiracy",
        "metadata": {
          "state": "Punjab",
          "district": "Mansa",
          "status": "Proceedings ongoing",
          "sourceFile": "ORG-001_Sidhu_Moose_Wala_Murder_Conspiracy_CrimeLens.docx",
          "investigationFlow": "Crime Scene → CCTV & Ballistics → Witness Statements → Digital Evidence → Arrests → Charge Sheets → Court Proceedings"
        }
      },
      {
        "id": "ORG-001-P1",
        "name": "Sidhu Moose Wala",
        "type": "person",
        "description": "Victim",
        "metadata": {
          "role": "Victim",
          "status": "Deceased — singer, songwriter, politician"
        }
      },
      {
        "id": "ORG-001-P2",
        "name": "Lawrence Bishnoi",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-001-P3",
        "name": "Goldy Brar",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-001-P4",
        "name": "Jagroop Singh Roopa",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-001-P5",
        "name": "Manpreet Singh (Mannu Kussa)",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-001-O1",
        "name": "Punjab Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ORG-001-O2",
        "name": "Delhi Police Special Cell",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ORG-001-L1",
        "name": "Mansa, Punjab",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Mansa",
          "state": "Punjab"
        }
      }
    ],
    "relationships": [
      {
        "id": "ORG-001-R1",
        "source": "ORG-001-P1",
        "target": "ORG-001",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sidhu Moose Wala — Deceased — singer, songwriter, politician"
      },
      {
        "id": "ORG-001-R2",
        "source": "ORG-001-P2",
        "target": "ORG-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Lawrence Bishnoi — Named in charge sheets"
      },
      {
        "id": "ORG-001-R3",
        "source": "ORG-001-P3",
        "target": "ORG-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Goldy Brar — Named in charge sheets"
      },
      {
        "id": "ORG-001-R4",
        "source": "ORG-001-P4",
        "target": "ORG-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jagroop Singh Roopa — Named in charge sheets"
      },
      {
        "id": "ORG-001-R5",
        "source": "ORG-001-P5",
        "target": "ORG-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Manpreet Singh (Mannu Kussa) — Named in charge sheets"
      },
      {
        "id": "ORG-001-R6",
        "source": "ORG-001-O1",
        "target": "ORG-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Punjab Police — Investigating agency"
      },
      {
        "id": "ORG-001-R7",
        "source": "ORG-001-O2",
        "target": "ORG-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Delhi Police Special Cell — Investigating agency"
      },
      {
        "id": "ORG-001-R8",
        "source": "ORG-001",
        "target": "ORG-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mansa, Punjab"
      },
      {
        "id": "ORG-001-R9",
        "source": "ORG-001-P1",
        "target": "ORG-001-O1",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-001-R10",
        "source": "ORG-001-P1",
        "target": "ORG-001-P2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-001-R11",
        "source": "ORG-001-P1",
        "target": "ORG-001-P3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-001-R12",
        "source": "ORG-001-P1",
        "target": "ORG-001-P4",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2022-05-29",
        "lastObserved": "2022-05-29",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "ORG-001-EV1",
        "type": "Forensic / DNA",
        "title": "Ballistic evidence",
        "summary": "Ballistic evidence",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV2",
        "type": "Documentary",
        "title": "Recovered firearms",
        "summary": "Recovered firearms",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV3",
        "type": "CCTV / video",
        "title": "Cctv footage",
        "summary": "CCTV footage",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV4",
        "type": "Digital device",
        "title": "Mobile phones",
        "summary": "Mobile phones",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV5",
        "type": "Call records",
        "title": "Call detail records",
        "summary": "Call detail records",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV6",
        "type": "Documentary",
        "title": "Vehicle records",
        "summary": "Vehicle records",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-001-EV7",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "2022-05-29",
        "entityIds": [
          "ORG-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ORG-001-E1",
        "date": "2022-05-29",
        "time": "",
        "category": "Incident",
        "title": "Murder occurs.",
        "description": "29 May 2022 – Murder occurs.",
        "entityIds": [
          "ORG-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ORG-001-E2",
        "date": "2022-06",
        "time": "",
        "category": "Investigation",
        "title": "Punjab Police begins investigation.",
        "description": "May–June 2022 – Punjab Police begins investigation.",
        "entityIds": [
          "ORG-001",
          "ORG-001-O1"
        ],
        "evidenceIds": []
      },
      {
        "id": "ORG-001-E3",
        "date": "2022-05-29",
        "time": "",
        "category": "Arrest",
        "title": "Arrests, recoveries, and charge sheets.",
        "description": "Subsequent months – Arrests, recoveries, and charge sheets.",
        "entityIds": [
          "ORG-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ORG-001-E4",
        "date": "2022-05-29",
        "time": "",
        "category": "Court proceeding",
        "title": "Court proceedings.",
        "description": "Ongoing – Court proceedings.",
        "entityIds": [
          "ORG-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "ORG-001-P2",
          "ORG-001-P3",
          "ORG-001-P4",
          "ORG-001-P5"
        ],
        "internalConnections": 0,
        "externalBridges": 4,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Victims",
        "description": "Persons recorded as victims",
        "memberIds": [
          "ORG-001-P1"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#F472B6"
      },
      {
        "id": 3,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "ORG-001-O1",
          "ORG-001-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#34D399"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ORG-002",
      "name": "Lawrence Bishnoi Organized Crime Network",
      "state": "Punjab",
      "districtOrCity": "",
      "crimeCategory": "Organized Crime Network",
      "incidentStart": "",
      "incidentEnd": "",
      "status": "Several proceedings pending"
    },
    "entities": [
      {
        "id": "ORG-002",
        "name": "Lawrence Bishnoi Organized Crime Network",
        "type": "case",
        "description": "Organized Crime Network",
        "metadata": {
          "state": "Punjab",
          "district": "Not stated in source",
          "status": "Several proceedings pending",
          "sourceFile": "ORG-002_Lawrence_Bishnoi_Organized_Crime_Network_CrimeLens.docx",
          "stateSource": "Public record — multi-state network; Punjab is the primary base of operations",
          "investigationFlow": "Intelligence Inputs → FIR Registration → Digital Forensics → Financial Analysis → Arms Recovery → Arrests → Charge Sheets → Court Proceedings"
        }
      },
      {
        "id": "ORG-002-P1",
        "name": "Lawrence Bishnoi",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-002-P2",
        "name": "Goldy Brar",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-002-P3",
        "name": "Sachin Bishnoi",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "ORG-002-O1",
        "name": "National Investigation Agency",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ORG-002-O2",
        "name": "Punjab Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ORG-002-O3",
        "name": "Delhi Police Special Cell",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ORG-002-L1",
        "name": "Punjab",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "",
          "state": "Punjab"
        }
      }
    ],
    "relationships": [
      {
        "id": "ORG-002-R1",
        "source": "ORG-002-P1",
        "target": "ORG-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Lawrence Bishnoi — Named in charge sheets"
      },
      {
        "id": "ORG-002-R2",
        "source": "ORG-002-P2",
        "target": "ORG-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Goldy Brar — Named in charge sheets"
      },
      {
        "id": "ORG-002-R3",
        "source": "ORG-002-P3",
        "target": "ORG-002",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sachin Bishnoi — Named in charge sheets"
      },
      {
        "id": "ORG-002-R4",
        "source": "ORG-002-O1",
        "target": "ORG-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "National Investigation Agency — Investigating agency"
      },
      {
        "id": "ORG-002-R5",
        "source": "ORG-002-O2",
        "target": "ORG-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Punjab Police — Investigating agency"
      },
      {
        "id": "ORG-002-R6",
        "source": "ORG-002-O3",
        "target": "ORG-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Delhi Police Special Cell — Investigating agency"
      },
      {
        "id": "ORG-002-R7",
        "source": "ORG-002",
        "target": "ORG-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Punjab"
      },
      {
        "id": "ORG-002-R8",
        "source": "ORG-002-P1",
        "target": "ORG-002-P2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-002-R9",
        "source": "ORG-002-P1",
        "target": "ORG-002-P3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-002-R10",
        "source": "ORG-002-P1",
        "target": "ORG-002-O1",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-002-R11",
        "source": "ORG-002-P1",
        "target": "ORG-002-O2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      },
      {
        "id": "ORG-002-R12",
        "source": "ORG-002-P1",
        "target": "ORG-002-O3",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "ORG-002-EV1",
        "type": "Digital device",
        "title": "Mobile phones and encrypted communications",
        "summary": "Mobile phones and encrypted communications",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-002-EV2",
        "type": "Call records",
        "title": "Call detail records (cdrs)",
        "summary": "Call Detail Records (CDRs)",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-002-EV3",
        "type": "Financial records",
        "title": "Financial transaction records",
        "summary": "Financial transaction records",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-002-EV4",
        "type": "Documentary",
        "title": "Firearms and ammunition",
        "summary": "Firearms and ammunition",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-002-EV5",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ORG-002-EV6",
        "type": "Digital device",
        "title": "Digital devices and social media evidence",
        "summary": "Digital devices and social media evidence",
        "date": "",
        "entityIds": [
          "ORG-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ORG-002-E1",
        "date": "2018",
        "time": "",
        "category": "Investigation",
        "title": "Multiple interstate investigations.",
        "description": "2018–2021: Multiple interstate investigations.",
        "entityIds": [
          "ORG-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ORG-002-E2",
        "date": "2022",
        "time": "",
        "category": "Incident",
        "title": "Sidhu Moose Wala murder investigation expands focus on gang network.",
        "description": "2022: Sidhu Moose Wala murder investigation expands focus on gang network.",
        "entityIds": [
          "ORG-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ORG-002-E3",
        "date": "2023",
        "time": "",
        "category": "Arrest",
        "title": "NIA files charge sheets, arrests continue, financial and communication networks investigat",
        "description": "2023–2025: NIA files charge sheets, arrests continue, financial and communication networks investigated.",
        "entityIds": [
          "ORG-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "ORG-002-P1",
          "ORG-002-P2",
          "ORG-002-P3"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "ORG-002-O1",
          "ORG-002-O2",
          "ORG-002-O3"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ROB-001",
      "name": "Canara Bank Managuli Gold Heist (2024)",
      "state": "Karnataka",
      "districtOrCity": "Vijayapura",
      "crimeCategory": "Robbery — Bank / Gold Heist",
      "incidentStart": "2024-05-25",
      "incidentEnd": "",
      "status": "Solved — major arrests and recovery; charge sheets filed"
    },
    "entities": [
      {
        "id": "ROB-001",
        "name": "Canara Bank Managuli Gold Heist (2024)",
        "type": "case",
        "description": "Robbery — Bank / Gold Heist",
        "metadata": {
          "state": "Karnataka",
          "district": "Vijayapura",
          "status": "Solved — major arrests and recovery; charge sheets filed",
          "sourceFile": "ROB-001_Canara_Bank_Managuli_Gold_Heist_CrimeLens.docx",
          "investigationFlow": "Crime Scene → CCTV Review → Forensic Examination → Insider Angle → Arrests → Gold Recovery → Court Proceedings"
        }
      },
      {
        "id": "ROB-001-P1",
        "name": "Vijayakumar Miriyal",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Former branch manager — arrested"
        }
      },
      {
        "id": "ROB-001-P2",
        "name": "Chandrashekhar Nerella",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Arrested"
        }
      },
      {
        "id": "ROB-001-P3",
        "name": "Sunil Moka",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Arrested"
        }
      },
      {
        "id": "ROB-001-O1",
        "name": "Canara Bank",
        "type": "organization",
        "description": "Victim organisation",
        "metadata": {
          "role": "Victim organisation"
        }
      },
      {
        "id": "ROB-001-O2",
        "name": "Karnataka Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ROB-001-L1",
        "name": "Vijayapura, Karnataka",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Vijayapura",
          "state": "Karnataka"
        }
      }
    ],
    "relationships": [
      {
        "id": "ROB-001-R1",
        "source": "ROB-001-P1",
        "target": "ROB-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Vijayakumar Miriyal — Former branch manager — arrested"
      },
      {
        "id": "ROB-001-R2",
        "source": "ROB-001-P2",
        "target": "ROB-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Chandrashekhar Nerella — Arrested"
      },
      {
        "id": "ROB-001-R3",
        "source": "ROB-001-P3",
        "target": "ROB-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sunil Moka — Arrested"
      },
      {
        "id": "ROB-001-R4",
        "source": "ROB-001-O1",
        "target": "ROB-001",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Canara Bank — Victim organisation"
      },
      {
        "id": "ROB-001-R5",
        "source": "ROB-001-O2",
        "target": "ROB-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Karnataka Police — Investigating agency"
      },
      {
        "id": "ROB-001-R6",
        "source": "ROB-001",
        "target": "ROB-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Vijayapura, Karnataka"
      },
      {
        "id": "ROB-001-R7",
        "source": "ROB-001-O1",
        "target": "ROB-001-O2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2024-05-25",
        "lastObserved": "2024-05-25",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "ROB-001-EV1",
        "type": "CCTV / video",
        "title": "Cctv footage",
        "summary": "CCTV footage",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV2",
        "type": "Physical evidence",
        "title": "Duplicate locker keys",
        "summary": "Duplicate locker keys",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV3",
        "type": "Recovered property",
        "title": "Melted gold recovery",
        "summary": "Melted gold recovery",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV4",
        "type": "Recovered property",
        "title": "Cash recovery",
        "summary": "Cash recovery",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV5",
        "type": "Vehicle",
        "title": "Vehicles",
        "summary": "Vehicles",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV6",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-001-EV7",
        "type": "Forensic / DNA",
        "title": "Forensic evidence",
        "summary": "Forensic evidence",
        "date": "2024-05-25",
        "entityIds": [
          "ROB-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ROB-001-E1",
        "date": "2024-05-25",
        "time": "",
        "category": "Incident",
        "title": "Robbery discovered",
        "description": "25 May 2024 – Robbery discovered",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-001-E2",
        "date": "2024-05-25",
        "time": "",
        "category": "Investigation",
        "title": "Police form multiple investigation teams",
        "description": "Police form multiple investigation teams",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-001-E3",
        "date": "2024-05-25",
        "time": "",
        "category": "Case event",
        "title": "Insider conspiracy uncovered",
        "description": "Insider conspiracy uncovered",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-001-E4",
        "date": "2024-05-25",
        "time": "",
        "category": "Arrest",
        "title": "Multiple arrests made",
        "description": "Multiple arrests made",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-001-E5",
        "date": "2024-05-25",
        "time": "",
        "category": "Recovery",
        "title": "Gold and cash recovered",
        "description": "Gold and cash recovered",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-001-E6",
        "date": "2024-05-25",
        "time": "",
        "category": "Charge sheet",
        "title": "Charge sheets and court proceedings continue",
        "description": "Charge sheets and court proceedings continue",
        "entityIds": [
          "ROB-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "ROB-001-P1",
          "ROB-001-P2",
          "ROB-001-P3"
        ],
        "internalConnections": 0,
        "externalBridges": 3,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "ROB-001-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "ROB-002",
      "name": "Muthoot Finance Gold Robbery",
      "state": "Kerala",
      "districtOrCity": "",
      "crimeCategory": "Robbery — Gold",
      "incidentStart": "",
      "incidentEnd": "",
      "status": "Under investigation"
    },
    "entities": [
      {
        "id": "ROB-002",
        "name": "Muthoot Finance Gold Robbery",
        "type": "case",
        "description": "Robbery — Gold",
        "metadata": {
          "state": "Kerala",
          "district": "Not stated in source",
          "status": "Under investigation",
          "sourceFile": "ROB-002_Muthoot_Finance_Gold_Robbery_CrimeLens.docx",
          "investigationFlow": "Emergency Response → Crime Scene Examination → CCTV Analysis → Witness Statements → Suspect Identification → Arrests → Recovery → Trial"
        }
      },
      {
        "id": "ROB-002-O1",
        "name": "Muthoot Finance",
        "type": "organization",
        "description": "Victim organisation",
        "metadata": {
          "role": "Victim organisation"
        }
      },
      {
        "id": "ROB-002-O2",
        "name": "Kerala Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "ROB-002-L1",
        "name": "Kerala",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "",
          "state": "Kerala"
        }
      }
    ],
    "relationships": [
      {
        "id": "ROB-002-R1",
        "source": "ROB-002-O1",
        "target": "ROB-002",
        "type": "VICTIM_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Muthoot Finance — Victim organisation"
      },
      {
        "id": "ROB-002-R2",
        "source": "ROB-002-O2",
        "target": "ROB-002",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Kerala Police — Investigating agency"
      },
      {
        "id": "ROB-002-R3",
        "source": "ROB-002",
        "target": "ROB-002-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Kerala"
      },
      {
        "id": "ROB-002-R4",
        "source": "ROB-002-O1",
        "target": "ROB-002-O2",
        "type": "LINKED_IN_CASE_GRAPH",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "",
        "lastObserved": "",
        "sourceType": "Case relationship graph",
        "evidenceIds": [],
        "description": "Asserted by the relationship graph in the source case file"
      }
    ],
    "evidence": [
      {
        "id": "ROB-002-EV1",
        "type": "CCTV / video",
        "title": "Cctv footage",
        "summary": "CCTV footage",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-002-EV2",
        "type": "Recovered property",
        "title": "Recovered gold ornaments",
        "summary": "Recovered gold ornaments",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-002-EV3",
        "type": "Weapon",
        "title": "Weapons used in robbery",
        "summary": "Weapons used in robbery",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-002-EV4",
        "type": "Forensic / DNA",
        "title": "Fingerprints and forensic evidence",
        "summary": "Fingerprints and forensic evidence",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-002-EV5",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "ROB-002-EV6",
        "type": "Call records",
        "title": "Mobile phone records",
        "summary": "Mobile phone records",
        "date": "",
        "entityIds": [
          "ROB-002"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "ROB-002-E1",
        "date": "",
        "time": "",
        "category": "Incident",
        "title": "Robbery reported",
        "description": "Robbery reported",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E2",
        "date": "",
        "time": "",
        "category": "Case event",
        "title": "Crime scene secured",
        "description": "Crime scene secured",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E3",
        "date": "",
        "time": "",
        "category": "Forensic",
        "title": "CCTV and forensic examination",
        "description": "CCTV and forensic examination",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E4",
        "date": "",
        "time": "",
        "category": "Case event",
        "title": "Identification of suspects",
        "description": "Identification of suspects",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E5",
        "date": "",
        "time": "",
        "category": "Arrest",
        "title": "Arrests and recovery of gold",
        "description": "Arrests and recovery of gold",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E6",
        "date": "",
        "time": "",
        "category": "Charge sheet",
        "title": "Charge sheet filed",
        "description": "Charge sheet filed",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      },
      {
        "id": "ROB-002-E7",
        "date": "",
        "time": "",
        "category": "Court proceeding",
        "title": "Court convictions",
        "description": "Court convictions",
        "entityIds": [
          "ROB-002"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "ROB-002-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 1,
        "color": "#38BDF8"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "RSA-001",
      "name": "Hyderabad Veterinary Doctor Case (Disha Case)",
      "state": "Telangana",
      "districtOrCity": "Hyderabad",
      "crimeCategory": "Rape and Murder",
      "incidentStart": "2019-11-27",
      "incidentEnd": "2019-11-28",
      "status": "Accused killed in police encounter; inquiry conducted"
    },
    "entities": [
      {
        "id": "RSA-001",
        "name": "Hyderabad Veterinary Doctor Case (Disha Case)",
        "type": "case",
        "description": "Rape and Murder",
        "metadata": {
          "state": "Telangana",
          "district": "Hyderabad",
          "status": "Accused killed in police encounter; inquiry conducted",
          "sourceFile": "newcase2.docx",
          "investigationFlow": "Missing Complaint → Crime Scene → CCTV Review → Mobile & Vehicle Analysis → Forensics → Arrests → Charge Sheet"
        }
      },
      {
        "id": "RSA-001-P1",
        "name": "Mohammed Arif (alias Arif Pasha)",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Deceased in police encounter"
        }
      },
      {
        "id": "RSA-001-P2",
        "name": "Jollu Shiva",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Deceased in police encounter"
        }
      },
      {
        "id": "RSA-001-P3",
        "name": "Jollu Naveen",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Deceased in police encounter"
        }
      },
      {
        "id": "RSA-001-P4",
        "name": "Chintakunta Chennakeshavulu",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Deceased in police encounter"
        }
      },
      {
        "id": "RSA-001-O1",
        "name": "Cyberabad Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "RSA-001-O2",
        "name": "Telangana Forensic Science Laboratory",
        "type": "organization",
        "description": "Forensic support",
        "metadata": {
          "role": "Forensic support"
        }
      },
      {
        "id": "RSA-001-L1",
        "name": "Hyderabad, Telangana",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Hyderabad",
          "state": "Telangana"
        }
      }
    ],
    "relationships": [
      {
        "id": "RSA-001-R1",
        "source": "RSA-001-P1",
        "target": "RSA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Mohammed Arif (alias Arif Pasha) — Deceased in police encounter"
      },
      {
        "id": "RSA-001-R2",
        "source": "RSA-001-P2",
        "target": "RSA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jollu Shiva — Deceased in police encounter"
      },
      {
        "id": "RSA-001-R3",
        "source": "RSA-001-P3",
        "target": "RSA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jollu Naveen — Deceased in police encounter"
      },
      {
        "id": "RSA-001-R4",
        "source": "RSA-001-P4",
        "target": "RSA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Chintakunta Chennakeshavulu — Deceased in police encounter"
      },
      {
        "id": "RSA-001-R5",
        "source": "RSA-001-O1",
        "target": "RSA-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Cyberabad Police — Investigating agency"
      },
      {
        "id": "RSA-001-R6",
        "source": "RSA-001-O2",
        "target": "RSA-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "2019-11-28",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Telangana Forensic Science Laboratory — Forensic support"
      },
      {
        "id": "RSA-001-R7",
        "source": "RSA-001",
        "target": "RSA-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2019-11-27",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Hyderabad, Telangana"
      }
    ],
    "evidence": [
      {
        "id": "RSA-001-EV1",
        "type": "CCTV / video",
        "title": "Cctv footage",
        "summary": "CCTV footage",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "RSA-001-EV2",
        "type": "Call records",
        "title": "Mobile phone records",
        "summary": "Mobile phone records",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "RSA-001-EV3",
        "type": "Vehicle",
        "title": "Vehicle tracking",
        "summary": "Vehicle tracking",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "RSA-001-EV4",
        "type": "Forensic / DNA",
        "title": "Forensic reports",
        "summary": "Forensic reports",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "RSA-001-EV5",
        "type": "Forensic / DNA",
        "title": "Dna evidence",
        "summary": "DNA evidence",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "RSA-001-EV6",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "2019-11-27",
        "entityIds": [
          "RSA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "RSA-001-E1",
        "date": "2019-11-27",
        "time": "",
        "category": "Case event",
        "title": "Victim parks scooter near toll plaza.",
        "description": "27 Nov 2019 – Victim parks scooter near toll plaza.",
        "entityIds": [
          "RSA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "RSA-001-E2",
        "date": "2019-11-28",
        "time": "",
        "category": "Case event",
        "title": "Missing complaint registered.",
        "description": "28 Nov 2019 – Missing complaint registered.",
        "entityIds": [
          "RSA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "RSA-001-E3",
        "date": "2019-11-29",
        "time": "",
        "category": "Recovery",
        "title": "Body recovered.",
        "description": "29 Nov 2019 – Body recovered.",
        "entityIds": [
          "RSA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "RSA-001-E4",
        "date": "2019-11-29",
        "time": "",
        "category": "Arrest",
        "title": "Four accused arrested.",
        "description": "29–30 Nov 2019 – Four accused arrested.",
        "entityIds": [
          "RSA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "RSA-001-E5",
        "date": "2019-11-27",
        "time": "",
        "category": "Charge sheet",
        "title": "Charge sheet and related legal proceedings.",
        "description": "Later – Charge sheet and related legal proceedings.",
        "entityIds": [
          "RSA-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "RSA-001-P1",
          "RSA-001-P2",
          "RSA-001-P3",
          "RSA-001-P4"
        ],
        "internalConnections": 0,
        "externalBridges": 4,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "RSA-001-O1",
          "RSA-001-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  },
  {
    "case": {
      "id": "TRA-001",
      "name": "Jalpaiguri Child Trafficking Case (2017)",
      "state": "West Bengal",
      "districtOrCity": "Jalpaiguri",
      "crimeCategory": "Human Trafficking",
      "incidentStart": "2017",
      "incidentEnd": "",
      "status": "Proceedings continue"
    },
    "entities": [
      {
        "id": "TRA-001",
        "name": "Jalpaiguri Child Trafficking Case (2017)",
        "type": "case",
        "description": "Human Trafficking",
        "metadata": {
          "state": "West Bengal",
          "district": "Jalpaiguri",
          "status": "Proceedings continue",
          "sourceFile": "newcase1.docx",
          "investigationFlow": "Complaint → Preliminary Inquiry → CID Investigation → Searches & Rescue → Documentary Verification → Witness Statements → Financial Analysis → Charge Sheet → Trial"
        }
      },
      {
        "id": "TRA-001-P1",
        "name": "Chandana Chakraborty",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "TRA-001-P2",
        "name": "Sonali Mondal",
        "type": "person",
        "description": "Accused",
        "metadata": {
          "role": "Accused",
          "status": "Named in charge sheets"
        }
      },
      {
        "id": "TRA-001-O1",
        "name": "West Bengal CID",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "TRA-001-O2",
        "name": "Jalpaiguri Police",
        "type": "organization",
        "description": "Investigating agency",
        "metadata": {
          "role": "Investigating agency"
        }
      },
      {
        "id": "TRA-001-O3",
        "name": "CARA",
        "type": "organization",
        "description": "Regulatory body",
        "metadata": {
          "role": "Regulatory body"
        }
      },
      {
        "id": "TRA-001-O4",
        "name": "Child Welfare Committee",
        "type": "organization",
        "description": "Statutory body",
        "metadata": {
          "role": "Statutory body"
        }
      },
      {
        "id": "TRA-001-L1",
        "name": "Jalpaiguri, West Bengal",
        "type": "location",
        "description": "Location of record",
        "metadata": {
          "city": "Jalpaiguri",
          "state": "West Bengal"
        }
      }
    ],
    "relationships": [
      {
        "id": "TRA-001-R1",
        "source": "TRA-001-P1",
        "target": "TRA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Chandana Chakraborty — Named in charge sheets"
      },
      {
        "id": "TRA-001-R2",
        "source": "TRA-001-P2",
        "target": "TRA-001",
        "type": "ACCUSED_IN",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Sonali Mondal — Named in charge sheets"
      },
      {
        "id": "TRA-001-R3",
        "source": "TRA-001-O1",
        "target": "TRA-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "West Bengal CID — Investigating agency"
      },
      {
        "id": "TRA-001-R4",
        "source": "TRA-001-O2",
        "target": "TRA-001",
        "type": "INVESTIGATES",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jalpaiguri Police — Investigating agency"
      },
      {
        "id": "TRA-001-R5",
        "source": "TRA-001-O3",
        "target": "TRA-001",
        "type": "LINKED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "CARA — Regulatory body"
      },
      {
        "id": "TRA-001-R6",
        "source": "TRA-001-O4",
        "target": "TRA-001",
        "type": "LINKED_TO",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "2017",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Child Welfare Committee — Statutory body"
      },
      {
        "id": "TRA-001-R7",
        "source": "TRA-001",
        "target": "TRA-001-L1",
        "type": "HAS_LOCATION",
        "frequency": 1,
        "confidence": 1,
        "firstObserved": "2017",
        "lastObserved": "",
        "sourceType": "Case record",
        "evidenceIds": [],
        "description": "Jalpaiguri, West Bengal"
      }
    ],
    "evidence": [
      {
        "id": "TRA-001-EV1",
        "type": "Documentary",
        "title": "Adoption records and institutional documents",
        "summary": "Adoption records and institutional documents",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "TRA-001-EV2",
        "type": "Documentary",
        "title": "Birth and identity records",
        "summary": "Birth and identity records",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "TRA-001-EV3",
        "type": "Financial records",
        "title": "Financial transaction records",
        "summary": "Financial transaction records",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "TRA-001-EV4",
        "type": "Witness statement",
        "title": "Witness statements",
        "summary": "Witness statements",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "TRA-001-EV5",
        "type": "Digital communications",
        "title": "Electronic communications",
        "summary": "Electronic communications",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      },
      {
        "id": "TRA-001-EV6",
        "type": "Documentary",
        "title": "Seized registers and documentary evidence",
        "summary": "Seized registers and documentary evidence",
        "date": "2017",
        "entityIds": [
          "TRA-001"
        ],
        "relationshipIds": [],
        "eventIds": []
      }
    ],
    "events": [
      {
        "id": "TRA-001-E1",
        "date": "2017-01",
        "time": "",
        "category": "Case event",
        "title": "Complaints regarding adoption irregularities referred by CARA.",
        "description": "January 2017 – Complaints regarding adoption irregularities referred by CARA.",
        "entityIds": [
          "TRA-001",
          "TRA-001-O3"
        ],
        "evidenceIds": []
      },
      {
        "id": "TRA-001-E2",
        "date": "2017-02-15",
        "time": "",
        "category": "Arrest",
        "title": "CID raids and arrests.",
        "description": "15–19 February 2017 – CID raids and arrests.",
        "entityIds": [
          "TRA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "TRA-001-E3",
        "date": "2017",
        "time": "",
        "category": "Case event",
        "title": "Additional searches, evidence collection and questioning.",
        "description": "2017 – Additional searches, evidence collection and questioning.",
        "entityIds": [
          "TRA-001"
        ],
        "evidenceIds": []
      },
      {
        "id": "TRA-001-E4",
        "date": "2017",
        "time": "",
        "category": "Charge sheet",
        "title": "Charge sheets and continuing court proceedings.",
        "description": "Subsequent period – Charge sheets and continuing court proceedings.",
        "entityIds": [
          "TRA-001"
        ],
        "evidenceIds": []
      }
    ],
    "communities": [
      {
        "id": 1,
        "label": "Accused",
        "description": "Persons named as accused or wanted in the source documents",
        "memberIds": [
          "TRA-001-P1",
          "TRA-001-P2"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#38BDF8"
      },
      {
        "id": 2,
        "label": "Investigating agencies",
        "description": "Agencies recorded as investigating this case",
        "memberIds": [
          "TRA-001-O1",
          "TRA-001-O2"
        ],
        "internalConnections": 0,
        "externalBridges": 2,
        "color": "#F472B6"
      }
    ],
    "alerts": []
  }
] as CaseData[];
