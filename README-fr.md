<div align="center">

# dsh-health-vault

**Coffre local hors ligne de suivi des bilans de santé personnels et familiaux pour DeepSeek Harness : isolation par membre, normalisation des synonymes et unités entre hôpitaux et export d'une synthèse d'une page avant consultation.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Détails marché](docs/MARKET-en.md)

</div>

> **Frontière de confidentialité à double axe** : L'isolation d'exécution est `Plugin Local-Only` (stockage atomique local `.tmp -> rename`, aucune synchronisation cloud). La sortie de bout en bout est `Egress: Unknown (Host-Managed)` car les résumés consultés entrent dans le contexte du LLM hôte ; associez-le à un modèle local ou à `dsh-mask`.

`dsh-health-vault` (ID de ligne Cordis `perrylink-health-vault`) harmonise les noms et unités d'analyses entre établissements (`mmol/L` vs `mg/dL`), distingue les changements de valeurs de référence des dérives réelles et exporte une synthèse d'une page avec mention non médicale obligatoire.

## Démarrage rapide

1. Installez le plugin dans votre espace de travail DSH :

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. Vérifiez que `perrylink-health-vault` est monté dans le profil :

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. Premier essai recommandé :

> Enregistre mes bilans annuels 2024–2026 dans le coffre local, normalise les unités, vérifie les tendances de glycémie à jeun, LDL et ALT et exporte une synthèse d'une page avant consultation.

Pour désinstaller, exécutez `dsh plugin --profile <name> remove dsh-health-vault`.

## Capacités principales

- **Dossiers isolés par membre** : Gérez séparément les bilans de chaque membre de la famille.
- **Normalisation inter-établissements** : Correspondances et conversions d'unités pour numération, foie, reins, lipides, glycémie et thyroïde en conservant les valeurs brutes.
- **Détection des dérives et intervalles de référence** : Signale les valeurs hors norme, les dérives continues et les changements d'intervalles de laboratoire.
- **Export de synthèse d'une page** : Génère un résumé Markdown imprimable avec avertissement non médical obligatoire.

## Commandes, outils et interface

Enregistre 5 outils principaux sans interface Web dédiée :

| Outil | Niveau de risque | Usage |
| --- | --- | --- |
| `health_ingest_report` | R1 (écriture locale) | Importe de manière idempotente les indicateurs par membre et date |
| `health_normalize_metrics` | R1 (écriture locale) | Normalise les synonymes et unités (`mmol/L` ↔ `mg/dL`) |
| `health_query_trend` | R0 (lecture seule) | Consulte les séries pluriannuelles et l'évolution d'un indicateur |
| `health_flag_changes` | R0 (lecture seule) | Détecte les valeurs hors norme, dérives et changements de référence |
| `health_export_visit_brief` | R1 (écriture locale) | Exporte une synthèse Markdown d'une page avec mention non médicale |

## Configuration

Aucune clé de configuration obligatoire à l'exécution ; le montage s'effectue via `cordis.patch.yml` :

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## Limites de sécurité et compatibilité

- **Avertissement non médical** : Organise uniquement l'historique personnel d'analyses ; **ne constitue ni diagnostic médical, ni prescription, ni conseil thérapeutique**. Consultez toujours un médecin.
- **Strictement local, zéro appel externe** : Aucune dépendance native ni Docker ; écriture atomique `.tmp -> rename`.
- **Interopérabilité** : Utilisez `dsh-ingest` pour l'OCR local des PDF scannés et `dsh-mask` avant partage.
- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible mode PTC par défaut `0.4.1-alpha.1`) ; Node.js `^24.22.3 || >=26.13.1`.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE). Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/MARKET-zh.md](docs/MARKET-zh.md).
