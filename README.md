<div align="center">

# dsh-health-vault

**面向 DeepSeek Harness 的个人与家庭历年体检报告本地趋势库：多成员独立建档、跨院指标同义词与单位归一化与就医前 1 页摘要导出。**

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市场详情](docs/MARKET-zh.md)

</div>

> **双轴隐私边界**：执行隔离为 `Plugin Local-Only`（全部体检记录本地 `.tmp -> rename` 原子落盘，零云端同步、零第三方上报）；端到端数据边界为 `Egress: Unknown (Host-Managed)`（查询摘要会进入宿主 LLM 上下文，高敏健康数据建议搭配本地模型或 `dsh-mask`）。

`dsh-health-vault`（Cordis 行 ID `perrylink-health-vault`）解决不同年份在三甲医院或体检机构做体检时指标命名与单位（如 `ALT`/`谷丙转氨酶`、`mmol/L` 与 `mg/dL`）不统一导致无法纵向对比的痛点，并可一键导出附带非医疗诊断声明的就医前 1 页摘要。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. 确认 profile 中已挂载 `perrylink-health-vault`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. 装完后第一句试试：

> 把我 2024 到 2026 年的三份体检指标录进本地健康库，统一单位后查一下空腹血糖、低密度脂蛋白和谷丙转氨酶的变化趋势，并导出一份就医前 1 页摘要。

卸载可执行 `dsh plugin --profile <name> remove dsh-health-vault`。

## 核心能力

- **多家庭成员独立档案**：按成员隔离建档，同时管理本人、配偶与父母的历年体检数据。
- **跨院同义词与单位归一化**：内置血常规、肝功、肾功、血脂、血糖与甲状腺高频指标映射及单位换算，并保留原始值溯源。
- **趋势漂移与参考区间识别**：标记超标项、连续多年临界漂移项，并区分医院参考区间调整与真实生理变化。
- **就医前 1 页摘要导出**：生成打印友好的 Markdown 就医速览单，强制附带非医疗诊断免责声明。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `health_ingest_report` | R1（本地写入） | 按家庭成员与体检日期幂等入库体检指标并去重 |
| `health_normalize_metrics` | R1（本地写入） | 归一化跨机构同义指标名称与检验单位（如 `mmol/L` ↔ `mg/dL`） |
| `health_query_trend` | R0（只读） | 查询指定成员某项指标的历年数值序列与变化方向 |
| `health_flag_changes` | R0（只读） | 检出超标项、连续漂移项与参考区间变化提示 |
| `health_export_visit_brief` | R1（本地写入） | 导出就医前 1 页历年指标变化摘要（强制附非医疗诊断声明） |

## 配置

本插件无需必填运行时配置项，默认随 `cordis.patch.yml` 自动挂载：

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## 安全边界与兼容性

- **非医疗诊断声明**：本插件仅做个人历史检验数据的整理、换算与趋势汇总，**不构成任何医学诊断、处方或治疗建议**，异常指标请务必咨询执业医师。
- **纯本地零外联**：零原生依赖、零 Docker、零云端上传，所有落盘均采用 `.tmp -> rename` 原子写入。
- **扫描件前置与互操作**：图片扫描 PDF 可先配合 `dsh-ingest` 本地 OCR 提取文本；分享摘要前可配合 `dsh-mask` 脱敏。
- **兼容版本**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）；Node.js `^24.22.3 || >=26.13.1`。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。市场详情见 [docs/MARKET-zh.md](docs/MARKET-zh.md) 与 [docs/MARKET-en.md](docs/MARKET-en.md)。
