# dsh-health-vault 实拍分镜与采集计划（待本机实拍）

本文件用于规划 DSH Desktop 市场展示所需的 3 张 `1440×900` 实拍图（均须使用虚构/脱敏体检数据，严禁暴露真实姓名、身份证号或个人体检单）。**在真实 PNG 落盘前，11 语 README 严禁嵌入占位 `<img>` 块。**

## 采集目标目录

- 本机暂存目录：`C:\dshcap\dsh-health-vault\`
- 仓库落盘目录：`docs/assets/`

## 3 图分镜规划

| 序号 | 文件名建议 | 画面内容 | 脱敏与验收要点 |
| :---: | :--- | :--- | :--- |
| 1 | `01-plugin-installed.png` | DSH Desktop 插件列表页中已启用的 `dsh-health-vault`（`perrylink-health-vault`）卡片与工具清单 | 确认版本号 `0.1.2`、Apache-2.0、5 个工具名清晰可见，隐藏本机路径用户名 |
| 2 | `02-trend-normalization.png` | 对话中调用 `health_ingest_report` + `health_normalize_metrics` + `health_query_trend`，展示虚构成员 2024–2026 年 `ALT` / 空腹血糖单位换算与趋势漂移结果 | 使用虚构成员名（如 `Member-A`）与合成指标值，明确显示参考区间变更提示 |
| 3 | `03-visit-brief-export.png` | 调用 `health_export_visit_brief` 生成的就医前 1 页 Markdown 摘要预览 | 画面中清晰可见强制附带的「非医疗诊断免责声明」与脱敏指标摘要 |
