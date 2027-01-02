<div align="center">

# dsh-health-vault

**Offline personal and family multi-year health checkup trend vault for DeepSeek Harness: per-member isolation, cross-hospital indicator synonym & unit normalization, and 1-page pre-visit brief export.**

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

> **Dual-Axis Privacy Boundary**: Execution isolation is `Plugin Local-Only` (all checkup records stay on disk via atomic `.tmp -> rename` writes, zero cloud sync or telemetry). End-to-end egress is `Egress: Unknown (Host-Managed)` because queried summaries enter the host LLM context; pair with local models or `dsh-mask` for sensitive health data.

`dsh-health-vault` (Cordis row ID `perrylink-health-vault`) solves inconsistent lab indicator names and units across hospitals and years (such as `ALT` vs localized labels and `mmol/L` vs `mg/dL`), tracks reference-range shifts versus real drift, and exports a concise 1-page pre-visit summary with a mandatory non-medical disclaimer.

## Quick Start

1. Install into your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. Verify `perrylink-health-vault` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. Try this first prompt:

> Ingest my 2024–2026 annual checkup indicators into the local health vault, normalize units, check trends for fasting glucose, LDL, and ALT, and export a 1-page pre-visit brief.

To uninstall, run `dsh plugin --profile <name> remove dsh-health-vault`.

## Core Capabilities

- **Per-member isolation**: Manage separate longitudinal checkup archives for yourself, spouse, and parents.
- **Cross-hospital synonym & unit normalization**: Built-in mappings and conversions for blood count, liver, kidney, lipid, glucose, and thyroid indicators while preserving raw values.
- **Drift & reference-range detection**: Highlights out-of-range values, multi-year monotonic drift, and hospital reference-range updates.
- **1-page pre-visit brief export**: Generates a print-friendly Markdown clinician brief with a mandatory non-medical disclaimer.

## Commands, Tools & UI

Registers 5 core tools with no standalone Web UI:

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `health_ingest_report` | R1 (local write) | Idempotently ingest checkup indicators by member and date |
| `health_normalize_metrics` | R1 (local write) | Normalize indicator synonyms and units (e.g., `mmol/L` ↔ `mg/dL`) |
| `health_query_trend` | R0 (read-only) | Query multi-year values and direction for a member and metric |
| `health_flag_changes` | R0 (read-only) | Flag out-of-range values, consecutive drift, and reference-range shifts |
| `health_export_visit_brief` | R1 (local write) | Export a 1-page pre-visit Markdown brief with non-medical disclaimer |

## Configuration

No mandatory runtime configuration keys are required; the plugin mounts via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## Security Boundaries & Compatibility

- **Not medical advice**: Organizes personal lab history for reference only; **does not provide medical diagnosis, prescriptions, or treatment advice**. Always consult a licensed physician for abnormal results.
- **Local-only, zero external calls**: Zero native deps, zero Docker, zero cloud upload; atomic `.tmp -> rename` writes.
- **Interoperability**: Pair with `dsh-ingest` for local OCR of scanned PDFs and `dsh-mask` before sharing summaries.
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode); Node.js `^24.22.3 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE). See [docs/MARKET-en.md](docs/MARKET-en.md) and [docs/MARKET-zh.md](docs/MARKET-zh.md) for market details.
