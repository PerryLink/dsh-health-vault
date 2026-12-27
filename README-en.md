# dsh-health-vault

[简体中文](README.md) | English

> Local-first personal health checkup vault with lab-unit normalization, multi-year trend tracking, and doctor-visit brief export (`perrylink-health-vault`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Strictly local-only vault; zero health records leave your machine
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-health-vault` organizes annual physical exams and lab reports from different hospitals into a longitudinal personal health record. It normalizes inconsistent lab units and reference ranges, highlights year-over-year directional shifts, and exports concise visit briefs for medical appointments—without ever uploading sensitive health data to the cloud.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-health-vault
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-health-vault:
    vaultDir: ~/.dsh/health-vault
```

**First prompt to try**:

> Import my 2024 and 2025 checkup results, normalize fasting glucose and lipid units, show 3-year trends for any out-of-range markers, and prepare a one-page visit brief.

## Core Capabilities

- **Structured Checkup Ingestion**: Stores dated lab panels, reference ranges, and hospital metadata locally (`health_ingest_report`).
- **Unit & Alias Normalization**: Harmonizes aliases and unit conversions (e.g., `mg/dL` vs `mmol/L` for glucose and cholesterol) (`health_normalize_metrics`).
- **Longitudinal Trend Queries**: Tracks individual biomarkers across years with min/max/slope summaries (`health_query_trend`).
- **Change & Drift Flagging**: Flags newly abnormal markers and persistent upward/downward drifts even within normal bounds (`health_flag_changes`).
- **Doctor Visit Brief**: Generates a clean, chronological summary of flagged trends and questions for your clinician (`health_export_visit_brief`).

## How It Works

1. Add structured lab results from annual reports via `health_ingest_report`.
2. Normalize biomarker names and units via `health_normalize_metrics`.
3. Inspect multi-year trajectories with `health_query_trend` and `health_flag_changes`, then export a concise appointment summary with `health_export_visit_brief`.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `health_ingest_report` | Ingest a dated checkup report and lab panel into the local vault | Writes local vault file |
| `health_normalize_metrics` | Standardize biomarker aliases and convert between common clinical units | Updates normalized index |
| `health_query_trend` | Query historical values and trajectory statistics for specific biomarkers | Read-only |
| `health_flag_changes` | Flag out-of-range values and notable year-over-year drifts | Read-only |
| `health_export_visit_brief` | Generate a structured Markdown brief for a clinical consultation | Read-only / optional local export |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `vaultDir` | `string` | `~/.dsh/health-vault` | Local directory for encrypted/private health JSON records |

## Security & Privacy Boundaries

- **Strict Local-Only Storage**: Medical records never leave your local filesystem; zero external APIs are called.
- **Not Medical Advice**: All outputs are informational data summaries intended to support—not replace—qualified medical professionals.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does `dsh-health-vault` diagnose diseases?**
No. It tracks longitudinal lab numbers, highlights statistical changes against lab reference ranges, and helps you prepare better questions for your doctor.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-home-docs` for storing family insurance policies and medical document expiry reminders.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
