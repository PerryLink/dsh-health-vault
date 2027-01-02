<div align="center">

# dsh-health-vault

**Cofre local offline de tendências de exames médicos pessoais e familiares para DeepSeek Harness: isolamento por membro, normalização de sinônimos e unidades entre hospitais e exportação de resumo de 1 página pré-consulta.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalhes de mercado](docs/MARKET-en.md)

</div>

> **Fronteira de privacidade de duplo eixo**: O isolamento de execução é `Plugin Local-Only` (todos os registros ficam em disco via gravação atômica `.tmp -> rename`, sem nuvem). A saída ponta a ponta é `Egress: Unknown (Host-Managed)` pois os resumos consultados entram no contexto do LLM hospedeiro; use modelos locais ou `dsh-mask` para dados sensíveis.

`dsh-health-vault` (ID de linha Cordis `perrylink-health-vault`) resolve diferenças de nomes e unidades de exames entre laboratórios (`mmol/L` vs `mg/dL`), diferencia alterações de faixa de referência de tendências reais e exporta um resumo de 1 página com aviso médico obrigatório.

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. Verifique se `perrylink-health-vault` está montado no perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. Experimente este primeiro comando:

> Registre meus exames anuais de 2024–2026 no cofre local, normalize as unidades, verifique tendências de glicose em jejum, LDL e ALT e exporte um resumo de 1 página pré-consulta.

Para desinstalar, execute `dsh plugin --profile <name> remove dsh-health-vault`.

## Recursos principais

- **Arquivos isolados por membro**: Gerencie históricos separados para você, cônjuge e pais.
- **Normalização entre hospitais**: Mapeamento e conversão de unidades para hemograma, fígado, rins, lipídios, glicose e tireoide preservando valores originais.
- **Detecção de tendência e faixa de referência**: Destaca valores fora da faixa, desvios consecutivos e mudanças nos valores de referência.
- **Resumo de 1 página pré-consulta**: Gera resumo Markdown pronto para impressão com aviso obrigatório de não diagnóstico.

## Comandos, ferramentas e interface

Registra 5 ferramentas principais sem interface Web independente:

| Ferramenta | Nível de risco | Finalidade |
| --- | --- | --- |
| `health_ingest_report` | R1 (escrita local) | Grava indicadores por membro e data de forma idempotente |
| `health_normalize_metrics` | R1 (escrita local) | Normaliza sinônimos e unidades (`mmol/L` ↔ `mg/dL`) |
| `health_query_trend` | R0 (somente leitura) | Consulta séries anuais e direção de variação de um indicador |
| `health_flag_changes` | R0 (somente leitura) | Sinaliza valores fora da faixa, tendências e mudanças de referência |
| `health_export_visit_brief` | R1 (escrita local) | Exporta resumo Markdown de 1 página com aviso médico |

## Configuração

Nenhuma chave de configuração obrigatória em tempo de execução; o plugin é montado via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## Limites de segurança e compatibilidade

- **Aviso não médico**: Organiza dados históricos apenas para referência pessoal; **não constitui diagnóstico médico, prescrição ou tratamento**. Consulte sempre um médico habilitado.
- **Somente local, sem chamadas externas**: Zero dependências nativas, zero Docker; gravação atômica `.tmp -> rename`.
- **Interoperabilidade**: Combine com `dsh-ingest` para OCR local de PDFs digitalizados e `dsh-mask` antes de compartilhar resumos.
- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão de `0.4.1-alpha.1`); Node.js `^24.22.3 || >=26.13.1`.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/MARKET-zh.md](docs/MARKET-zh.md).
