<div align="center">

# dsh-health-vault

**Lokaler Offline-Tresor für persönliche und familiäre Gesundheits-Checkup-Trends in DeepSeek Harness: Trennung pro Mitglied, Synonym- und Einheiten-Normalisierung zwischen Kliniken sowie 1-seitiger Arztbesuch-Kurzbericht.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Marktdetails](docs/MARKET-en.md)

</div>

> **Zwei-Achsen-Datenschutzgrenze**: Die Ausführungsisolation ist `Plugin Local-Only` (atomares lokales Schreiben via `.tmp -> rename`, keine Cloud-Synchronisation). Der End-to-End-Abfluss ist `Egress: Unknown (Host-Managed)`, da abgefragte Zusammenfassungen in den Host-LLM-Kontext gelangen; für sensible Daten lokale Modelle oder `dsh-mask` verwenden.

`dsh-health-vault` (Cordis-Zeilen-ID `perrylink-health-vault`) vereinheitlicht unterschiedliche Laborbezeichnungen und Einheiten (`mmol/L` vs. `mg/dL`), unterscheidet Referenzbereichs-Änderungen von echten Trends und exportiert eine 1-seitige Zusammenfassung mit verbindlichem Nicht-Diagnose-Hinweis.

## Schnellstart

1. Plugin im DSH-Arbeitsbereich installieren:

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. Prüfen, ob `perrylink-health-vault` im Profil registriert ist:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. Erster Beispiel-Prompt:

> Speichere meine Checkup-Werte von 2024–2026 im lokalen Tresor, normalisiere die Einheiten, prüfe Trends für Nüchternblutzucker, LDL und ALT und exportiere einen 1-seitigen Kurzbericht für den Arzttermin.

Deinstallation über `dsh plugin --profile <name> remove dsh-health-vault`.

## Kernfunktionen

- **Getrennte Familienarchive**: Separate Langzeitarchive für dich, Partner und Eltern.
- **Klinikübergreifende Normalisierung**: Synonyme und Einheitenumrechnung für Blutbild, Leber, Niere, Lipide, Glukose und Schilddrüse unter Erhalt der Rohwerte.
- **Trend- und Referenzbereichserkennung**: Markiert Ausreißer, mehrjährige Drifts und geänderte Labor-Referenzbereiche.
- **1-seitiger Kurzbericht vor Arztbesuch**: Druckfreundliches Markdown mit verbindlichem Nicht-Diagnose-Hinweis.

## Befehle, Tools & Oberfläche

Registriert 5 Kerntools ohne eigene Web-Oberfläche:

| Tool | Risikostufe | Zweck |
| --- | --- | --- |
| `health_ingest_report` | R1 (lokales Schreiben) | Idempotentes Einlesen von Laborwerten pro Mitglied und Datum |
| `health_normalize_metrics` | R1 (lokales Schreiben) | Normalisiert Synonyme und Einheiten (`mmol/L` ↔ `mg/dL`) |
| `health_query_trend` | R0 (nur lesend) | Fragt Mehrjahresreihen und Trendrichtung eines Werts ab |
| `health_flag_changes` | R0 (nur lesend) | Meldet Grenzwertüberschreitungen, Drifts und Referenzänderungen |
| `health_export_visit_brief` | R1 (lokales Schreiben) | Exportiert 1-seitigen Markdown-Bericht mit medizinischem Hinweis |

## Konfiguration

Keine verpflichtenden Laufzeit-Konfigurationsschlüssel; die Einbindung erfolgt automatisch über `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## Sicherheitsgrenzen & Kompatibilität

- **Keine medizinische Beratung**: Dient ausschließlich der persönlichen Laborwert-Übersicht und **ersetzt keine ärztliche Diagnose, Verordnung oder Behandlung**. Bei Auffälligkeiten stets ärztlichen Rat einholen.
- **Rein lokal, keine externen Aufrufe**: Keine nativen Abhängigkeiten, kein Docker, atomares `.tmp -> rename`.
- **Interoperabilität**: Mit `dsh-ingest` für lokales OCR gescannter PDFs und `dsh-mask` vor dem Teilen kombinierbar.
- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus); Node.js `^24.22.3 || >=26.13.1`.

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE). Marktdetails siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/MARKET-zh.md](docs/MARKET-zh.md).
