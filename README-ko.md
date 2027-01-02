<div align="center">

# dsh-health-vault

**DeepSeek Harness용 오프라인 개인·가족 연도별 건강검진 추이 보관함: 구성원별 독립 기록, 병원 간 지표 동의어·단위 정규화, 진료 전 1페이지 요약 내보내기.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [마켓 상세](docs/MARKET-en.md)

</div>

> **이중 축 프라이버시 경계**: 실행 격리는 `Plugin Local-Only`(모든 검진 기록은 `.tmp -> rename` 원자적 로컬 저장, 클라우드 동기화 없음)입니다. 종단 간 경계는 `Egress: Unknown (Host-Managed)`이며 조회 요약이 호스트 LLM 컨텍스트에 포함되므로 민감 데이터는 로컬 모델 또는 `dsh-mask`와 병행을 권장합니다.

`dsh-health-vault`(Cordis 행 ID `perrylink-health-vault`)는 병원·연도마다 다른 검사 항목명과 단위(`mmol/L` vs `mg/dL`)를 정규화해 장기 추이를 비교하고, 비의료 면책 문구가 포함된 진료 전 1페이지 요약을 생성합니다.

## 빠른 시작

1. DSH 워크스페이스에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. 프로필에 `perrylink-health-vault`가 등록되었는지 확인합니다:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. 첫 실행 예시:

> 2024~2026년 건강검진 지표를 로컬 보관함에 등록하고 단위를 통일한 뒤 공복혈당, LDL, ALT 추이를 확인해 진료 전 1페이지 요약을 내보내 주세요.

제거는 `dsh plugin --profile <name> remove dsh-health-vault`를 실행합니다.

## 핵심 기능

- **가족 구성원별 독립 아카이브**: 본인·배우자·부모의 연도별 검진 기록을 분리 관리합니다.
- **병원 간 동의어·단위 정규화**: 혈액·간·신장·지질·혈당·갑상선 지표 매핑과 단위 변환을 원본 값과 함께 보존합니다.
- **추이 드리프트 및 참고치 변경 식별**: 기준 초과, 연속 추이 변화, 병원 참고범위 변경을 구분해 표시합니다.
- **진료 전 1페이지 요약 내보내기**: 비의료 면책 문구가 포함된 인쇄 친화적 Markdown 요약을 생성합니다.

## 명령, 도구 및 UI

독립 Web UI 없이 5개의 핵심 도구를 등록합니다:

| 도구명 | 권한/위험 | 용도 |
| --- | --- | --- |
| `health_ingest_report` | R1(로컬 쓰기) | 구성원·검진일 기준으로 지표를 멱등 저장 및 중복 제거 |
| `health_normalize_metrics` | R1(로컬 쓰기) | 병원 간 동의어 지표명과 단위(`mmol/L` ↔ `mg/dL`) 정규화 |
| `health_query_trend` | R0(읽기 전용) | 특정 구성원의 연도별 수치 시계열과 변화 방향 조회 |
| `health_flag_changes` | R0(읽기 전용) | 기준 초과, 연속 드리프트, 참고범위 변경 감지 |
| `health_export_visit_brief` | R1(로컬 쓰기) | 비의료 면책 문구가 포함된 진료 전 1페이지 요약 내보내기 |

## 설정

필수 런타임 설정 키는 없으며 `cordis.patch.yml`을 통해 자동 마운트됩니다:

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## 보안 경계 및 호환성

- **비의료 진단 면책**: 본 플러그인은 개인 검사 이력 정리와 추이 요약 전용이며 **의학적 진단, 처방 또는 치료 조언을 제공하지 않습니다**. 이상 수치는 반드시 전문의와 상담하세요.
- **순수 로컬·외부 전송 없음**: 네이티브 의존성·Docker·클라우드 업로드 없이 `.tmp -> rename` 원자적 저장을 사용합니다.
- **연동**: 스캔 PDF는 `dsh-ingest` 로컬 OCR 후 등록하고, 공유 전 비식별화에는 `dsh-mask`를 함께 사용하세요.
- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환); Node.js `^24.22.3 || >=26.13.1`.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. 자세한 내용은 [docs/MARKET-en.md](docs/MARKET-en.md) 및 [docs/MARKET-zh.md](docs/MARKET-zh.md)를 참고하세요.
