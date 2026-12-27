import { defineTool } from '@deepseek-ai/dsh-tools'
import { normalizeIndicator } from '../core/dictionary.js'
import { MEDICAL_DISCLAIMER, type HealthVaultStore, type RawMetricInput } from '../core/vault.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

function assertNotAborted(fiberSignal?: AbortSignal, execSignal?: AbortSignal): void {
  const signals = [fiberSignal, execSignal].filter((s): s is AbortSignal => Boolean(s))
  if (signals.length === 0) return
  const merged = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
  if (merged.aborted) throw new Error('Operation cancelled')
}

export function createTools(vault: HealthVaultStore, fiberSignal?: AbortSignal) {
  const healthIngestReport = defineTool({
    name: 'health_ingest_report',
    isConcurrencySafe: () => false,
    description:
      'Idempotently store a family member checkup report in the offline local vault, normalizing Chinese hospital indicator synonyms and units automatically.',
    parameters: {
      member_id: { type: 'string', required: true, description: 'Family member identifier (e.g. self, dad, mom)' },
      report_date: { type: 'string', required: true, description: 'Checkup date in YYYY-MM-DD format' },
      hospital: { type: 'string', required: true, description: 'Hospital or checkup center name' },
      metrics_json: {
        type: 'string',
        required: true,
        description: 'JSON array of { name, value, unit, refLow?, refHigh? }',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          report_id: { type: 'string', required: true },
          member_id: { type: 'string', required: true },
          metric_count: { type: 'number', required: true },
          deduplicated: { type: 'boolean', required: true },
          disclaimer: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Stored checkup ${value.report_id} for ${value.member_id} (${value.metric_count} metrics${value.deduplicated ? ', deduplicated' : ''}).\n${value.disclaimer}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const metrics = JSON.parse(args.metrics_json) as RawMetricInput[]
      const res = await vault.ingestReport({
        memberId: args.member_id,
        reportDate: args.report_date,
        hospital: args.hospital,
        metrics,
      })
      return {
        report_id: res.report.reportId,
        member_id: res.report.memberId,
        metric_count: res.report.metrics.length,
        deduplicated: res.deduplicated,
        disclaimer: MEDICAL_DISCLAIMER,
      }
    },
  })

  const healthNormalizeMetrics = defineTool({
    name: 'health_normalize_metrics',
    isConcurrencySafe: () => true,
    description:
      'Normalize a batch of raw hospital indicator names and units (e.g. 谷丙转氨酶 -> ALT, mg/dL -> mmol/L) without writing to the vault.',
    parameters: {
      metrics_json: { type: 'string', required: true, description: 'JSON array of { name, value, unit }' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'number', required: true },
          normalized: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) => text(value.normalized.join('\n')),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const items = JSON.parse(args.metrics_json) as RawMetricInput[]
      const out = items.map((m) => {
        const n = normalizeIndicator(m.name, m.value, m.unit)
        return `${m.name} (${m.value} ${m.unit}) -> ${n.code} ${n.canonicalName}: ${n.value} ${n.unit}${n.converted ? ' [converted]' : ''}`
      })
      return { count: out.length, normalized: out }
    },
  })

  const healthQueryTrend = defineTool({
    name: 'health_query_trend',
    isConcurrencySafe: () => true,
    description:
      'Query multi-year normalized trend points for a specific lab indicator across different hospitals.',
    parameters: {
      member_id: { type: 'string', required: true, description: 'Family member identifier' },
      indicator: { type: 'string', required: true, description: 'Indicator code or Chinese alias (e.g. ALT, 谷丙转氨酶, 空腹血糖)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          code: { type: 'string', required: true },
          canonical_name: { type: 'string', required: true },
          point_count: { type: 'number', required: true },
          points: { type: 'array', items: { type: 'string' }, required: true },
          disclaimer: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(`${value.canonical_name} (${value.point_count} records):\n${value.points.join('\n')}\n\n${value.disclaimer}`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const trend = await vault.queryTrend(args.member_id, args.indicator)
      return {
        code: trend.code,
        canonical_name: trend.canonicalName,
        point_count: trend.points.length,
        points: trend.points.map(
          (p) => `${p.reportDate} (${p.hospital}): ${p.value} ${p.unit} [${p.flag}]`,
        ),
        disclaimer: MEDICAL_DISCLAIMER,
      }
    },
  })

  const healthFlagChanges = defineTool({
    name: 'health_flag_changes',
    isConcurrencySafe: () => true,
    description:
      'Audit multi-year reports to distinguish true physiological drift (>=15% change) from hospital reference-range shifts.',
    parameters: {
      member_id: { type: 'string', required: true, description: 'Family member identifier' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          flag_count: { type: 'number', required: true },
          flags: { type: 'array', items: { type: 'string' }, required: true },
          disclaimer: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `${value.flag_count === 0 ? 'No significant drift flagged.' : value.flags.join('\n')}\n\n${value.disclaimer}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const flags = await vault.flagChanges(args.member_id)
      return {
        flag_count: flags.length,
        flags: flags.map((f) => `[${f.kind}] ${f.message}`),
        disclaimer: MEDICAL_DISCLAIMER,
      }
    },
  })

  const healthExportVisitBrief = defineTool({
    name: 'health_export_visit_brief',
    isConcurrencySafe: (args: unknown) => !(args as { output_path?: string } | undefined)?.output_path,
    description:
      'Generate a concise 1-page pre-visit Markdown summary of multi-year checkup trends and flags (with mandatory non-medical-diagnosis disclaimer).',
    parameters: {
      member_id: { type: 'string', required: true, description: 'Family member identifier' },
      output_path: { type: 'string', description: 'Optional local Markdown file path to save the brief' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          output_path: { type: 'string' },
          preview: { type: 'string', required: true },
        },
      },
      render: (_args, value) => text(value.output_path ? `Saved visit brief to ${value.output_path}\n\n${value.preview}` : value.preview),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await vault.exportVisitBrief(args.member_id, args.output_path)
      return {
        ...(res.outputPath ? { output_path: res.outputPath } : {}),
        preview: res.markdown.slice(0, 6000),
      }
    },
  })

  return [
    healthIngestReport,
    healthNormalizeMetrics,
    healthQueryTrend,
    healthFlagChanges,
    healthExportVisitBrief,
  ]
}
