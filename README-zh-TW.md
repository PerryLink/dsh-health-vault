<div align="center">

# dsh-health-vault

**面向 DeepSeek Harness 的個人與家庭歷年健檢報告本地趨勢庫：多成員獨立建檔、跨院指標同義詞與單位歸一化及就醫前 1 頁摘要匯出。**

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市場詳情](docs/MARKET-zh.md)

</div>

> **雙軸隱私邊界**：執行隔離為 `Plugin Local-Only`（全部健檢紀錄本機 `.tmp -> rename` 原子落盤，零雲端同步與第三方回報）；端到端資料邊界為 `Egress: Unknown (Host-Managed)`（查詢摘要會進入宿主 LLM 上下文，高敏健康資料建議搭配本地模型或 `dsh-mask`）。

`dsh-health-vault`（Cordis 行 ID `perrylink-health-vault`）解決跨年跨院健檢指標名稱與單位（如 `ALT`/`谷丙轉氨酶`、`mmol/L` 與 `mg/dL`）不一致的問題，區分參考區間調整與真實趨勢漂移，並一鍵匯出附帶非醫療診斷聲明的就醫前 1 頁摘要。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. 確認 profile 已掛載 `perrylink-health-vault`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. 安裝後第一句試試：

> 將我 2024 至 2026 年的三份健檢指標錄入本地健康庫，統一單位後查詢空腹血糖、LDL 與 ALT 變化趨勢，並匯出就醫前 1 頁摘要。

移除可執行 `dsh plugin --profile <name> remove dsh-health-vault`。

## 核心能力

- **多家庭成員獨立檔案**：依成員隔離建檔，同步管理本人、配偶與父母的歷年健檢資料。
- **跨院同義詞與單位歸一化**：內建血常規、肝功、腎功、血脂、血糖與甲狀腺指標對應與換算，保留原始值溯源。
- **趨勢漂移與參考區間識別**：標示超標項、連續漂移項，並區分醫院參考值調整與實際變化。
- **就醫前 1 頁摘要匯出**：產生列印友善的 Markdown 就醫速覽單，強制附帶非醫療診斷免責聲明。

## 命令、工具與介面

外掛註冊 5 個核心工具，無獨立 Web UI：

| 工具名 | 權限/風險 | 用途 |
| --- | --- | --- |
| `health_ingest_report` | R1（本地寫入） | 依成員與健檢日期冪等入庫指標並去重 |
| `health_normalize_metrics` | R1（本地寫入） | 歸一化跨機構同義指標名稱與單位（如 `mmol/L` ↔ `mg/dL`） |
| `health_query_trend` | R0（唯讀） | 查詢指定成員某指標的歷年數值與變化方向 |
| `health_flag_changes` | R0（唯讀） | 檢出超標項、連續漂移項與參考區間變更提示 |
| `health_export_visit_brief` | R1（本地寫入） | 匯出就醫前 1 頁歷年指標變化摘要（強制附非醫療診斷聲明） |

## 配置

本外掛無必填執行期設定鍵，預設透過 `cordis.patch.yml` 自動掛載：

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## 安全邊界與相容性

- **非醫療診斷聲明**：僅供個人歷史檢驗資料整理與趨勢彙整，**不構成任何醫學診斷、處方或治療建議**，異常指標請務必諮詢執業醫師。
- **純本地零外聯**：零原生依賴、零 Docker、零雲端上傳，採用 `.tmp -> rename` 原子寫入。
- **掃描件前置與互操作**：掃描版 PDF 可先搭配 `dsh-ingest` 本地 OCR 提取文字；分享前可搭配 `dsh-mask` 脫敏。
- **相容版本**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）；Node.js `^24.22.3 || >=26.13.1`。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款發布。市場詳情見 [docs/MARKET-zh.md](docs/MARKET-zh.md) 與 [docs/MARKET-en.md](docs/MARKET-en.md)。
