# VERITY AI — Security & Privacy Architecture

## 1. Threat Model & Core Guarantees

VERITY AI processes untrusted user-supplied recruitment text, uploaded documents (PDF, DOCX, TXT), and external URLs. The platform enforces defense-in-depth controls across every trust boundary.

## 2. Document Processing Security
- **Strict Allowlist:** Only `.pdf`, `.docx`, and `.txt` files are accepted.
- **Size Limit:** Enforced before full memory buffering (default `10 MB`, configurable via `MAX_UPLOAD_SIZE_MB`).
- **Magic-Byte & Structure Verification:** Uploaded files are verified against expected signatures (`%PDF-`, ZIP/OOXML container for DOCX, valid UTF-8/text) rather than trusting file extensions or `Content-Type` headers.
- **Zero Execution Policy:** Uploaded files are never executed, rendered as active scripts, or opened in external office applications. Text extraction uses bounded parsing in Python (`PyMuPDF` / `python-docx`).
- **UUID Storage Isolation:** Files are saved under randomized UUID filenames outside web-served directories.

## 3. URL & SSRF Protection
When investigating URLs, the backend performs strict pre-flight validation before any outbound request:
- **Scheme Allowlist:** Only `http://` and `https://` are permitted (`file://`, `ftp://`, `gopher://`, `javascript:`, `data:` are rejected).
- **DNS Resolution & IP Filtering:** Hostnames are resolved prior to connection. Requests targeting loopback (`127.0.0.0/8`, `::1`), RFC 1918 private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local / cloud metadata endpoints (`169.254.0.0/16`), multicast, or reserved ranges are strictly blocked.
- **Redirect Re-validation:** Every HTTP redirect target (up to `URL_MAX_REDIRECTS`) is re-validated against the IP blocklist before following.
- **Bounded Reads & Timeouts:** Connections enforce short timeouts and maximum response byte caps to prevent slowloris or memory exhaustion attacks.
- **No TLS Fallacy:** Presence of HTTPS/TLS is recorded as transport metadata only—never treated as proof of organizational legitimacy.

## 4. Authentication, Authorization & Privacy
- **Password Security:** Passwords hashed using Argon2/bcrypt with per-user salts.
- **JWT Access Control:** Short-lived bearer tokens signed with `HS256` using server-side `SECRET_KEY`.
- **RBAC:** `user`, `moderator`, and `admin` roles enforced at route dependency level.
- **Data Isolation:** Private investigations and uploaded documents are accessible only to the owning user.
- **Secrets Management:** All keys live in `.env` (gitignored); frontend `VITE_*` variables never hold private credentials.
- **Audit Logging:** Authentication events, moderation decisions, and report exports are logged with timestamps and actor IDs.
