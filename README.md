# dsh-health-vault

[![npm version](https://img.shields.io/npm/v/dsh-health-vault?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-health-vault)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-health-vault?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-health-vault?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的个人与家庭历年体检报告本地趋势库：多成员独立建档、跨院检验指标同义词与单位归一化、历年变化追踪与就医前 1 页摘要导出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部体检记录严格留存在本机，零云端同步、零第三方上报）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（查询出的趋势摘要会进入宿主 LLM 上下文，建议对高敏感健康数据搭配本地模型或 `dsh-mask` 使用）。

## 简介

`dsh-health-vault`（Cordis 行 ID `perrylink-health-vault`）解决“不同年份在三甲医院、美年、爱康体检，指标名称和单位不统一导致无法纵向对比”的痛点。插件内置常见临床检验指标同义词与单位换算字典（如 `ALT`/`谷丙转氨酶`、`mmol/L` ↔ `mg/dL`），区分医院参考区间变更与真实生理趋势漂移，并能一键导出方便直接给医生看的 1 页历年指标变化摘要（强制附带非医疗诊断免责声明）。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. 确认 profile 中已挂载 `perrylink-health-vault`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

### 装完后第一句试试

> 把我 2024 到 2026 年的三份体检指标录进本地健康库，统一单位后查一下空腹血糖、低密度脂蛋白和谷丙转氨酶的变化趋势，并导出一份就医前 1 页摘要。

卸载请执行 `dsh plugin --profile <name> remove dsh-health-vault`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多家庭成员独立档案**：按成员隔离建档，方便同时管理本人、配偶与父母的历年体检数据。
- **跨院同义词与单位归一化**：内置高频血常规、肝功、肾功、血脂、血糖与甲状腺指标映射及单位换算，打破不同机构命名壁垒。
- **趋势漂移与参考区间识别**：不仅标记超出参考区间的异常项，还捕捉连续多年单调上升/下降的临界漂移指标，并区分医院参考值调整。
- **就医前 1 页摘要导出**：生成清晰、简洁的 Markdown 就医速览单，强制附带非医疗诊断免责声明。

## 工作原理

`health_ingest_report` 将结构化或文本提取的体检指标按成员与日期幂等写入本地原子存储；`health_normalize_metrics` 统一标准指标编码与国际单位；`health_query_trend` 与 `health_flag_changes` 按时间轴计算斜率、环比与参考区间偏离；`health_export_visit_brief` 汇总近 3–5 年关键变化生成打印友好摘要。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `health_ingest_report` | R1（本地写入） | 按家庭成员与体检日期入库体检指标并去重 |
| `health_normalize_metrics` | R1（本地写入） | 归一化跨机构同义指标名称与检验单位（如 `mmol/L` ↔ `mg/dL`） |
| `health_query_trend` | R0（只读） | 查询指定成员某项指标的历年数值序列与变化方向 |
| `health_flag_changes` | R0（只读） | 检出超标项、连续漂移项与参考区间变化提示 |
| `health_export_visit_brief` | R1（本地写入） | 导出就医前 1 页历年指标变化摘要（强制附非医疗诊断声明） |

## 配置

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## 安全边界、权限与已知限制

- **非医疗诊断声明**：本插件仅做个人历史检验数据的整理、换算与趋势可视化，**不构成任何医学诊断、处方或治疗建议**，异常指标请务必咨询执业医师。
- **纯本地零外联**：体检数据严禁上传云端，所有落盘均采用 `.tmp → rename` 原子写入。
- **扫描件 OCR 前置**：若体检报告为图片扫描 PDF，请先配合 `dsh-ingest` 提取文本后再入库。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **同一项指标去年是 `mg/dL`、今年是 `mmol/L` 能直接对比吗？**
  可以。`health_normalize_metrics` 会自动换算至统一标准单位并保留原始值溯源。
- **体检报告里“参考区间变了”会被误报成身体恶化吗？**
  插件记录每份报告对应的原始参考上下限，并在变化检测中显式标注参考区间变更。
- **需要数据库服务或 Docker 吗？**
  不需要。纯 Node 24 本地运行，零原生依赖。

## 生态与互操作

可与 `dsh-ingest`（扫描体检 PDF 文本提取）及 `dsh-mask`（就医摘要分享前隐藏身份证号与姓名）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-health-vault`
<!-- /automd:footer -->
