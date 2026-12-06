# VERITY AI — System Architecture

> **Tagline:** Verify Before You Trust.  
> **Domain:** Opportunity Integrity & Threat Intelligence Platform

---

## 1. Architectural Principles

1. **Evidence-First Assessment:** VERITY AI never declares an organization fraudulent based on a single heuristic or opaque model score. Every result uses one of five screening categories (`No Major Warning Detected`, `Low Concern`, `Moderate Concern`, `High Concern`, `Insufficient Evidence`) accompanied by supporting evidence, limitations, and verification steps.
2. **Strict Truthfulness & Provenance:** Demonstration records, user-submitted reports, and externally verified records are strictly tagged (`demo`, `user_submitted`, `verified_external`) and never conflated.
3. **Defense-in-Depth Security:** Uploaded files are validated by extension, size, and magic bytes and parsed without execution. URL inspection enforces DNS resolution checks, private/loopback/link-local IP blocking (SSRF protection), redirect caps, and byte-size limits.
4. **Modular Monorepo Separation:** Clear separation between `frontend/` (React + TypeScript + Vite), `backend/` (FastAPI + SQLAlchemy + Pydantic), `ml_engine/` (feature pipelines, explainability, model evaluation), `database/` (migrations & schema), and `tests/`.

---

## 2. High-Level System Diagram

```
+-------------------------------------------------------------------------+
|                        FRONTEND (React + TS + Vite)                     |
|  - Landing & Auth        - Investigation Dashboard   - New Investigation  |
|  - Document Analyzer     - URL Intelligence        - Threat Graph (RF)  |
|  - Opportunity Explorer  - Investigation Reports   - Admin & Model Perf |
+------------------------------------+------------------------------------+
                                     | HTTPS / REST JSON (+ JWT Bearer)
                                     v
+-------------------------------------------------------------------------+
|                      BACKEND API (FastAPI + Pydantic)                   |
|  - Auth & RBAC Middleware    - Rate Limiter       - Audit Logger        |
|  - Investigation Router      - Document Router    - URL Intel Router    |
|  - Opportunity Router        - Graph Router       - Admin Router        |
+-------+-------------------------+-------------------------+-------------+
        |                         |                         |
        v                         v                         v
+---------------+       +-------------------+     +-----------------------+
| Document      |       | URL & Domain      |     | AI & Risk Engine      |
| Intelligence  |       | Intelligence      |     | - Rule-based scorer   |
| - PyMuPDF     |       | - SSRF Guard      |     | - NLP indicators      |
| - python-docx |       | - DNS/RDAP/TLS    |     | - Similarity & ML     |
| - Entity NER  |       | - Redirect trace  |     | - SHAP / Rationale    |
+-------+-------+       +---------+---------+     +-----------+-----------+
        |                         |                           |
        +-------------------------+---------------------------+
                                  |
                                  v
+-------------------------------------------------------------------------+
|                 DATA & GRAPH LAYER (PostgreSQL + NetworkX)              |
|  Users | Organizations | Investigations | Documents | Entities | URLs   |
|  Domains | Emails | RiskIndicators | Evidence | ThreatRelationships     |
|  OpportunityListings | UserReports | SavedOpportunities | AuditLogs     |
+-------------------------------------------------------------------------+
```

---

## 3. Core Subsystems

### 3.1 Frontend Application (`frontend/`)
- **Stack:** React 18+, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, Recharts, React Flow.
- **Design System:** Deep midnight/navy surfaces (`#060A13`, `#0B1120`, `#111827`), subtle slate borders (`#1E293B`), electric blue (`#3B82F6`), violet (`#8B5CF6`), and cyan (`#06B6D4`) accents, tabular numerals for risk scores and metrics, accessible status pills for the 5 screening categories.
- **Navigation Sections:** Overview, New Investigation, Document Analysis, URL Intelligence, Opportunity Explorer, Threat Intelligence Graph, Investigation History, Reports, Settings, Admin Panel (plus Landing, Auth, and Model Performance views).

### 3.2 Backend Service Layer (`backend/app/`)
- **`api/`**: Versioned REST endpoints (`/api/v1/...`), strict Pydantic request/response validation, dependency-injected auth & RBAC.
- **`core/`**: Config (`pydantic-settings`), JWT & password hashing (Argon2/bcrypt), rate limiting, structured logging, security headers.
- **`models/` & `schemas/`**: Normalized SQLAlchemy ORM models and Pydantic v2 DTOs.
- **`services/`**: Document parser, SSRF-safe URL analyzer, evidence aggregator, PDF report exporter, NetworkX graph builder, audit logger.
- **`ai/`**: Explainable risk scoring engine, suspicious language & payment-request detector, document template similarity, ML inference wrapper with explicit demonstration-mode labeling when trained weights are absent.

### 3.3 Machine Learning Engine (`ml_engine/`)
- **`features/`**: Text, entity, and lexical URL feature extractors (no target leakage).
- **`models/`**: Baseline Logistic Regression, Random Forest, and XGBoost training pipelines ready for labelled datasets.
- **`evaluation/`**: Precision, Recall, F1, PR-AUC, confusion matrix, and probability calibration metrics (computed only from real held-out evaluation runs—never fabricated).

### 3.4 Threat Relationship Intelligence (`NetworkX` + `React Flow`)
- Nodes represent verified or extracted entities: `Organization`, `Domain`, `EmailAddress`, `DocumentFingerprint`, `InvestigationReport`, `WarningIndicator`.
- Edges are created **only** from stored evidence records (e.g., `EXTRACTED_FROM`, `USES_DOMAIN`, `SHARES_TEMPLATE_HASH`, `TRIGGERED_INDICATOR`). Name similarity alone never creates an edge.

---

## 4. Phased Delivery Plan

1. **Phase 1:** Workspace & environment audit, architecture, database schema design, and complete interactive React + TypeScript + Tailwind frontend foundation with clearly labelled demonstration data.
2. **Phase 2:** FastAPI backend, PostgreSQL schema & migrations, JWT auth + RBAC, and live frontend-to-backend integration.
3. **Phase 3:** Secure Document Intelligence (PDF/DOCX/TXT) and SSRF-hardened URL/Domain Intelligence services.
4. **Phase 4:** Explainable AI Risk Assessment Engine, ML training/evaluation pipeline, and SHAP/rule attribution.
5. **Phase 5:** NetworkX + React Flow Threat Intelligence Graph, Opportunity Explorer workflows, PDF Report Export, and Admin/Moderation console.
6. **Phase 6:** Full automated test suite (Pytest + Vitest + RTL), security hardening audit, and complete technical documentation.
