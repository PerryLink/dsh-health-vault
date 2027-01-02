# dsh-health-vault — Health Checkup Trend Vault

`dsh-health-vault` (Cordis row ID `perrylink-health-vault`) is a local-only personal and family multi-year health checkup trend vault for DeepSeek Harness. It isolates records by family member, normalizes cross-hospital indicator synonyms and units, flags monotonic drifts and reference-range changes, and exports a 1-page pre-visit summary.

## When to Use

- Annual checkups come from different hospitals or labs with inconsistent indicator names and units (`mmol/L` vs `mg/dL`).
- You want a single offline vault for yourself and family members to track multi-year indicator changes and prepare a concise pre-visit brief for a clinician.

## Core Tools

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `health_ingest_report` | R1 (local write) | Idempotently ingest checkup metrics per member and exam date |
| `health_normalize_metrics` | R1 (local write) | Normalize cross-hospital indicator synonyms and units while retaining raw values |
| `health_query_trend` | R0 (read-only) | Query multi-year series and direction for a specific member and metric |
| `health_flag_changes` | R0 (read-only) | Flag out-of-range values, consecutive drifts, and reference-range shifts |
| `health_export_visit_brief` | R1 (local write) | Export a 1-page pre-visit Markdown brief with a mandatory non-medical disclaimer |

## Security Boundaries & Limitations

- **Not medical advice**: This plugin organizes historical lab data for personal reference only and does not provide medical diagnosis, prescriptions, or treatment advice. Always consult a licensed physician for abnormal results.
- **Dual-axis privacy boundary**: Execution isolation is `Plugin Local-Only` (atomic `.tmp -> rename` local storage, zero cloud sync or third-party reporting). End-to-end egress is `Egress: Unknown (Host-Managed)` because queried summaries enter the host LLM context; pair with local models or `dsh-mask` for sensitive data.
- **Scanned PDFs**: Extract text locally with `dsh-ingest` before ingesting image-based checkup PDFs.
