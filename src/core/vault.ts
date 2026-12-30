import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { normalizeIndicator } from './dictionary.js'

export const MEDICAL_DISCLAIMER =
  '免责声明：本报告仅用于个人/家庭历年体检数据的本地整理与趋势对照，不构成任何医疗诊断、治疗或用药建议；指标异常请及时携带原始报告前往正规医院就诊。'

export interface RawMetricInput {
  name: string
  value: number
  unit: string
  refLow?: number
  refHigh?: number
}

export interface StoredMetric {
  code: string
  canonicalName: string
  rawName: string
  value: number
  unit: string
  converted: boolean
  refLow?: number
  refHigh?: number
  flag: 'LOW' | 'NORMAL' | 'HIGH' | 'UNKNOWN'
}

export interface HealthReportRecord {
  reportId: string
  memberId: string
  reportDate: string
  hospital: string
  metrics: StoredMetric[]
  createdAt: string
}

interface VaultPayload {
  schemaVersion: 1
  reports: Record<string, HealthReportRecord>
}

interface EncryptedEnvelope {
  encrypted: true
  alg: 'aes-256-gcm'
  saltHex: string
  ivHex: string
  tagHex: string
  ciphertextBase64: string
}

export interface TrendPoint {
  reportDate: string
  hospital: string
  value: number
  unit: string
  refLow?: number
  refHigh?: number
  flag: StoredMetric['flag']
}

export interface ChangeFlag {
  code: string
  canonicalName: string
  kind: 'PHYSIOLOGICAL_DRIFT' | 'REF_RANGE_SHIFT' | 'NEW_ABNORMAL'
  severity: 'info' | 'warn'
  message: string
}

function classifyFlag(value: number, refLow?: number, refHigh?: number): StoredMetric['flag'] {
  if (refLow === undefined && refHigh === undefined) return 'UNKNOWN'
  if (refLow !== undefined && value < refLow) return 'LOW'
  if (refHigh !== undefined && value > refHigh) return 'HIGH'
  return 'NORMAL'
}

async function atomicWrite(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true, mode: 0o700 })
  const tmp = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmp, content, { encoding: 'utf8', mode: 0o600 })
  await rename(tmp, targetPath)
}

export class HealthVaultStore {
  private readonly vaultPath: string
  private readonly passphrase?: string

  constructor(baseDir: string, passphrase?: string) {
    this.vaultPath = path.join(path.resolve(baseDir), 'health-vault.json')
    this.passphrase = passphrase?.trim() || undefined
  }

  private async load(): Promise<VaultPayload> {
    try {
      const raw = await readFile(this.vaultPath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<VaultPayload> & Partial<EncryptedEnvelope>
      if (parsed.encrypted === true) {
        if (!this.passphrase) {
          throw new Error('Health vault is encrypted; set DSH_HEALTH_VAULT_PASSPHRASE to unlock.')
        }
        const key = scryptSync(this.passphrase, Buffer.from(parsed.saltHex!, 'hex'), 32)
        const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(parsed.ivHex!, 'hex'))
        decipher.setAuthTag(Buffer.from(parsed.tagHex!, 'hex'))
        const plain = Buffer.concat([
          decipher.update(Buffer.from(parsed.ciphertextBase64!, 'base64')),
          decipher.final(),
        ]).toString('utf8')
        return JSON.parse(plain) as VaultPayload
      }
      if (parsed.schemaVersion === 1 && parsed.reports) {
        return { schemaVersion: 1, reports: parsed.reports }
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('encrypted')) throw err
    }
    return { schemaVersion: 1, reports: {} }
  }

  private async save(payload: VaultPayload): Promise<void> {
    if (this.passphrase) {
      const salt = randomBytes(16)
      const iv = randomBytes(12)
      const key = scryptSync(this.passphrase, salt, 32)
      const cipher = createCipheriv('aes-256-gcm', key, iv)
      const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()])
      const envelope: EncryptedEnvelope = {
        encrypted: true,
        alg: 'aes-256-gcm',
        saltHex: salt.toString('hex'),
        ivHex: iv.toString('hex'),
        tagHex: cipher.getAuthTag().toString('hex'),
        ciphertextBase64: ciphertext.toString('base64'),
      }
      await atomicWrite(this.vaultPath, JSON.stringify(envelope, null, 2))
      return
    }
    await atomicWrite(this.vaultPath, JSON.stringify(payload, null, 2))
  }

  async ingestReport(input: {
    memberId: string
    reportDate: string
    hospital: string
    metrics: RawMetricInput[]
  }): Promise<{ report: HealthReportRecord; deduplicated: boolean }> {
    const memberId = input.memberId.trim() || 'self'
    const reportDate = input.reportDate.trim().slice(0, 10)
    const hospital = input.hospital.trim() || '未注明医院'

    const normalizedMetrics: StoredMetric[] = input.metrics.map((m) => {
      const norm = normalizeIndicator(m.name, m.value, m.unit)
      const ratio = norm.converted && m.value !== 0 ? norm.value / m.value : 1
      const refLow = m.refLow !== undefined ? Number((m.refLow * ratio).toFixed(3)) : undefined
      const refHigh = m.refHigh !== undefined ? Number((m.refHigh * ratio).toFixed(3)) : undefined
      return {
        code: norm.code,
        canonicalName: norm.canonicalName,
        rawName: m.name,
        value: norm.value,
        unit: norm.unit,
        converted: norm.converted,
        ...(refLow !== undefined ? { refLow } : {}),
        ...(refHigh !== undefined ? { refHigh } : {}),
        flag: classifyFlag(norm.value, refLow, refHigh),
      }
    })

    const digest = createHash('sha256')
      .update(JSON.stringify({ memberId, reportDate, hospital, metrics: normalizedMetrics }))
      .digest('hex')
      .slice(0, 16)
    const reportId = `rep_${digest}`

    const vault = await this.load()
    if (vault.reports[reportId]) {
      return { report: vault.reports[reportId], deduplicated: true }
    }

    const report: HealthReportRecord = {
      reportId,
      memberId,
      reportDate,
      hospital,
      metrics: normalizedMetrics,
      createdAt: new Date().toISOString(),
    }
    vault.reports[reportId] = report
    await this.save(vault)
    return { report, deduplicated: false }
  }

  async queryTrend(memberId: string, indicatorQuery: string): Promise<{ code: string; canonicalName: string; points: TrendPoint[] }> {
    const vault = await this.load()
    const targetNorm = normalizeIndicator(indicatorQuery, 1, '')
    const targetCode = targetNorm.code

    const reports = Object.values(vault.reports)
      .filter((r) => r.memberId === memberId)
      .sort((a, b) => a.reportDate.localeCompare(b.reportDate))

    const points: TrendPoint[] = []
    let canonicalName = targetNorm.canonicalName
    for (const r of reports) {
      const found = r.metrics.find((m) => m.code === targetCode)
      if (found) {
        canonicalName = found.canonicalName
        points.push({
          reportDate: r.reportDate,
          hospital: r.hospital,
          value: found.value,
          unit: found.unit,
          refLow: found.refLow,
          refHigh: found.refHigh,
          flag: found.flag,
        })
      }
    }
    return { code: targetCode, canonicalName, points }
  }

  async flagChanges(memberId: string): Promise<ChangeFlag[]> {
    const vault = await this.load()
    const reports = Object.values(vault.reports)
      .filter((r) => r.memberId === memberId)
      .sort((a, b) => a.reportDate.localeCompare(b.reportDate))

    const byCode = new Map<string, Array<{ date: string; hospital: string; metric: StoredMetric }>>()
    for (const r of reports) {
      for (const m of r.metrics) {
        const list = byCode.get(m.code) ?? []
        list.push({ date: r.reportDate, hospital: r.hospital, metric: m })
        byCode.set(m.code, list)
      }
    }

    const flags: ChangeFlag[] = []
    for (const [code, series] of byCode.entries()) {
      const latest = series[series.length - 1]
      if (series.length === 1) {
        if (latest.metric.flag === 'HIGH' || latest.metric.flag === 'LOW') {
          flags.push({
            code,
            canonicalName: latest.metric.canonicalName,
            kind: 'NEW_ABNORMAL',
            severity: 'warn',
            message: `${latest.metric.canonicalName} 最新值 ${latest.metric.value} ${latest.metric.unit} (${latest.metric.flag})。`,
          })
        }
        continue
      }
      const prev = series[series.length - 2]
      const deltaPct = prev.metric.value !== 0 ? Math.abs(latest.metric.value - prev.metric.value) / Math.abs(prev.metric.value) : 0
      const refChanged = prev.metric.refHigh !== latest.metric.refHigh || prev.metric.refLow !== latest.metric.refLow

      if (refChanged && deltaPct < 0.08 && prev.metric.flag !== latest.metric.flag) {
        flags.push({
          code,
          canonicalName: latest.metric.canonicalName,
          kind: 'REF_RANGE_SHIFT',
          severity: 'info',
          message: `${latest.metric.canonicalName} 数值基本稳定（${prev.metric.value} → ${latest.metric.value} ${latest.metric.unit}），状态变化主要由不同医院参考区间变更引起（${prev.hospital} vs ${latest.hospital}）。`,
        })
      } else if (deltaPct >= 0.15) {
        const dir = latest.metric.value > prev.metric.value ? '上升' : '下降'
        flags.push({
          code,
          canonicalName: latest.metric.canonicalName,
          kind: 'PHYSIOLOGICAL_DRIFT',
          severity: 'warn',
          message: `${latest.metric.canonicalName} 较上次（${prev.date}）${dir} ${(deltaPct * 100).toFixed(1)}%（${prev.metric.value} → ${latest.metric.value} ${latest.metric.unit}）。`,
        })
      } else if (prev.metric.flag === 'NORMAL' && (latest.metric.flag === 'HIGH' || latest.metric.flag === 'LOW')) {
        flags.push({
          code,
          canonicalName: latest.metric.canonicalName,
          kind: 'NEW_ABNORMAL',
          severity: 'warn',
          message: `${latest.metric.canonicalName} 首次超出参考范围：${latest.metric.value} ${latest.metric.unit} (${latest.metric.flag})。`,
        })
      }
    }
    return flags
  }

  async exportVisitBrief(memberId: string, outputPath?: string): Promise<{ markdown: string; outputPath?: string }> {
    const vault = await this.load()
    const reports = Object.values(vault.reports)
      .filter((r) => r.memberId === memberId)
      .sort((a, b) => a.reportDate.localeCompare(b.reportDate))
    const flags = await this.flagChanges(memberId)

    const lines: string[] = [
      `# 就医前历年体检摘要（成员：${memberId}）`,
      '',
      `> ${MEDICAL_DISCLAIMER}`,
      '',
      `- 覆盖体检次数：${reports.length} 次（${reports[0]?.reportDate ?? '无'} 至 ${reports[reports.length - 1]?.reportDate ?? '无'}）`,
      '',
      '## 重点变化与异常提示',
      ...(flags.length > 0 ? flags.map((f) => `- **[${f.kind}]** ${f.message}`) : ['- 历年核心指标未见显著漂移或新增异常。']),
      '',
      '## 最近一次报告指标快照',
    ]

    const latest = reports[reports.length - 1]
    if (latest) {
      lines.push(`- 报告日期：${latest.reportDate} | 机构：${latest.hospital}`)
      lines.push('')
      lines.push('| 指标 | 数值 | 单位 | 参考区间 | 状态 |')
      lines.push('| :--- | ---: | :--- | :--- | :---: |')
      for (const m of latest.metrics) {
        const ref = m.refLow !== undefined || m.refHigh !== undefined ? `${m.refLow ?? ''}–${m.refHigh ?? ''}` : '—'
        lines.push(`| ${m.canonicalName} | ${m.value} | ${m.unit} | ${ref} | ${m.flag} |`)
      }
    }

    const markdown = lines.join('\n') + '\n'
    if (outputPath) {
      const resolved = path.resolve(outputPath)
      await atomicWrite(resolved, markdown)
      return { markdown, outputPath: resolved }
    }
    return { markdown }
  }
}
