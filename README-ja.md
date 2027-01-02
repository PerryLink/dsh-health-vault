<div align="center">

# dsh-health-vault

**DeepSeek Harness 向けのローカル個人・家族健康診断トレンド保管庫：メンバー別管理、病院間の検査項目名・単位正規化、受診前 1 ページ要約出力。**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [マーケット詳細](docs/MARKET-en.md)

</div>

> **二軸プライバシー境界**：実行分離は `Plugin Local-Only`（全記録をローカルへ `.tmp -> rename` で原子保存、クラウド同期なし）。エンドツーエンド境界は `Egress: Unknown (Host-Managed)`（照会要約がホスト LLM 文脈に入るため、ローカルモデルや `dsh-mask` との併用を推奨）。

`dsh-health-vault`（Cordis 行 ID `perrylink-health-vault`）は、医療機関ごとに異なる検査項目名や単位（`mmol/L` と `mg/dL` など）を正規化して経年推移を比較し、非医療免責事項付きの受診前 1 ページ要約を出力します。

## クイックスタート

1. DSH ワークスペースにインストールします：

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. プロファイルに `perrylink-health-vault` が登録されていることを確認します：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. 最初のプロンプト例：

> 2024〜2026 年の健康診断結果をローカル保管庫に登録し、単位を統一して空腹時血糖・LDL・ALT の推移を確認し、受診前 1 ページ要約を出力してください。

アンインストールは `dsh plugin --profile <name> remove dsh-health-vault` を実行します。

## 主な機能

- **家族メンバー別の独立アーカイブ**：本人・配偶者・両親の健診記録を分離して管理。
- **検査項目同義語・単位正規化**：血液・肝機能・腎機能・脂質・血糖・甲状腺項目の名称統一と単位換算を元の値とともに保持。
- **推移ドリフトと基準値変更の検知**：基準外項目・連続的な推移傾向・医療機関の基準範囲変更を区別して提示。
- **受診前 1 ページ要約出力**：印刷しやすい Markdown 要約を非医療免責事項付きで生成。

## コマンド・ツール・UI

独立 Web UI なしで 5 つのコアツールを登録します：

| ツール名 | 権限/リスク | 用途 |
| --- | --- | --- |
| `health_ingest_report` | R1（ローカル書込） | メンバー・受診日ごとに健診指標を冪等登録 |
| `health_normalize_metrics` | R1（ローカル書込） | 同義項目名と単位（`mmol/L` ↔ `mg/dL` 等）を正規化 |
| `health_query_trend` | R0（読取専用） | 指定メンバー・項目の経年値と変化方向を照会 |
| `health_flag_changes` | R0（読取専用） | 基準外・連続ドリフト・基準範囲変更を検出 |
| `health_export_visit_brief` | R1（ローカル書込） | 非医療免責事項付きの受診前 1 ページ要約を出力 |

## 設定

必須のランタイム設定キーはありません。`cordis.patch.yml` により自動でマウントされます：

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## セキュリティ境界と互換性

- **非医療診断免責**：本プラグインは個人の検査履歴整理と推移表示のみを目的とし、**医学的診断・処方・治療助言を行いません**。異常値は必ず医師へ相談してください。
- **完全ローカル・外部通信なし**：ネイティブ依存なし、Docker 不要、`.tmp -> rename` 原子書き込み。
- **連携**：スキャン PDF は `dsh-ingest` でローカル OCR 後に登録し、共有前の匿名化には `dsh-mask` を併用できます。
- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルト対応）；Node.js `^24.22.3 || >=26.13.1`。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [docs/MARKET-zh.md](docs/MARKET-zh.md) を参照してください。
