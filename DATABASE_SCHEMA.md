# VERITY AI — Database Schema Design

All persistent entities are modeled in PostgreSQL using SQLAlchemy 2.0 ORM and versioned via Alembic migrations (`database/`).

## Entity-Relationship Overview

```
users 1---* investigations *---1 organizations (nullable)
  |              |
  |              +---* uploaded_documents ---* extracted_entities
  |              +---* domains
  |              +---* email_addresses
  |              +---* risk_indicators
  |              +---* evidence_records
  |              +---1 investigation_results
  |              +---* user_reports
  |
  +---* saved_opportunities *---1 opportunity_listings *---1 organizations
  +---* audit_logs

threat_relationships (source_type, source_id, target_type, target_id, relationship_type, evidence_id)
```

## Core Tables

| Table | Purpose | Key Columns & Constraints |
|---|---|---|
| `users` | Accounts & RBAC | `id` (UUID PK), `email` (unique, indexed), `password_hash`, `full_name`, `role` (`user`/`moderator`/`admin`), `is_active`, `created_at` |
| `organizations` | Known or referenced organizations | `id` (UUID PK), `name` (indexed), `official_domain`, `verification_status` (`unverified`/`verified_external`/`demo`), `notes` |
| `investigations` | Top-level user investigation cases | `id` (UUID PK), `case_code` (unique, e.g. `VR-2026-0142`), `user_id` (FK -> `users.id`), `organization_id` (FK nullable), `title`, `submission_type`, `raw_text`, `submitted_url`, `status`, `data_origin` (`live`/`demo`), `created_at`, `updated_at` |
| `uploaded_documents` | Metadata & hashes of uploaded files | `id` (UUID PK), `investigation_id` (FK), `original_filename`, `mime_type`, `file_size_bytes`, `sha256_hash` (indexed), `storage_path`, `extracted_text_preview`, `page_count`, `created_at` |
| `extracted_entities` | Structured NER/regex extractions | `id` (UUID PK), `investigation_id` (FK), `document_id` (FK nullable), `entity_type`, `entity_value` (indexed), `confidence`, `source_location` |
| `domains` | Analyzed web/email domains | `id` (UUID PK), `investigation_id` (FK), `domain_name` (indexed), `has_https`, `registrar_info`, `whois_available`, `reputation_status`, `checked_at` |
| `email_addresses` | Extracted recruiter/contact emails | `id` (UUID PK), `investigation_id` (FK), `email` (indexed), `domain_name`, `is_free_webmail`, `matches_org_domain` |
| `risk_indicators` | Triggered rule/ML warning flags | `id` (UUID PK), `investigation_id` (FK), `code`, `title`, `severity` (`low`/`moderate`/`high`), `weight`, `explanation`, `source_engine` |
| `evidence_records` | Verifiable snippets supporting findings | `id` (UUID PK), `investigation_id` (FK), `indicator_id` (FK nullable), `source_type`, `excerpt`, `metadata_json`, `collected_at` |
| `investigation_results` | Final explainable screening output | `id` (UUID PK), `investigation_id` (FK unique), `category` (5 enum values), `risk_score` (nullable float 0-100), `evidence_sufficiency`, `summary`, `limitations_json`, `recommendations_json`, `evaluated_at` |
| `threat_relationships` | Evidence-backed graph edges | `id` (UUID PK), `source_node_key` (indexed), `target_node_key` (indexed), `relationship_type`, `evidence_record_id` (FK), `weight`, `created_at` |
| `opportunity_listings` | Curated/demo/user-submitted opportunities | `id` (UUID PK), `organization_id` (FK nullable), `title`, `opportunity_type` (`internship`/`full_time`/`scholarship`/`remote`), `location`, `compensation_text`, `apply_url`, `data_origin` (`demo`/`user_submitted`/`verified_external`), `screening_status`, `created_at` |
| `saved_opportunities` | User bookmarks & application tracker | `id` (UUID PK), `user_id` (FK), `opportunity_id` (FK), `application_status`, `notes`, `saved_at`, unique(`user_id`, `opportunity_id`) |
| `user_reports` | Community/user-submitted incident reports | `id` (UUID PK), `user_id` (FK), `investigation_id` (FK nullable), `subject_name`, `reported_url`, `description`, `moderation_status` (`pending`/`reviewed`/`dismissed`/`confirmed_indicator`), `reviewed_by` (FK nullable), `created_at` |
| `audit_logs` | Immutable security & moderation trail | `id` (UUID PK), `actor_user_id` (FK nullable), `action`, `resource_type`, `resource_id`, `ip_address`, `details_json`, `created_at` |

## Indexing & Privacy Rules
- Private user investigations and uploaded documents are strictly scoped to `user_id` unless an admin/moderator accesses an explicitly submitted moderation report (`user_reports`).
- `sha256_hash`, `domain_name`, `email`, and `case_code` are indexed for O(log n) graph correlation lookups without scanning raw document text.
