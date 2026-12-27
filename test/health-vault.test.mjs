import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { HealthVaultStore, MEDICAL_DISCLAIMER } from '../lib/core/vault.js'

test('HealthVaultStore: AES-256-GCM encryption, synonym/unit normalization & ref-range shift vs drift', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-health-vault-test-'))
  const vault = new HealthVaultStore(dir, 'test-strong-passphrase')

  // Year 1: 三甲医院 using 谷丙转氨酶 & mg/dL glucose
  await vault.ingestReport({
    memberId: 'self',
    reportDate: '2025-05-10',
    hospital: '协和医院',
    metrics: [
      { name: '谷丙转氨酶', value: 38, unit: 'U/L', refLow: 9, refHigh: 50 },
      { name: '空腹血糖', value: 95, unit: 'mg/dL', refLow: 70, refHigh: 110 },
      { name: '尿酸', value: 360, unit: 'μmol/L', refLow: 208, refHigh: 428 },
    ],
  })

  // Year 2: 体检中心 with stricter ALT refHigh (40 -> 35, value 39 => REF_RANGE_SHIFT) and UA jump (+25% => PHYSIOLOGICAL_DRIFT)
  await vault.ingestReport({
    memberId: 'self',
    reportDate: '2026-05-12',
    hospital: '美年大健康',
    metrics: [
      { name: 'ALT', value: 39, unit: 'U/L', refLow: 0, refHigh: 35 },
      { name: 'GLU', value: 5.4, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1 },
      { name: '血尿酸', value: 450, unit: 'umol/L', refLow: 208, refHigh: 428 },
    ],
  })

  // Verify on-disk file is encrypted
  const rawDisk = JSON.parse(readFileSync(path.join(dir, 'health-vault.json'), 'utf8'))
  assert.equal(rawDisk.encrypted, true)
  assert.equal(rawDisk.alg, 'aes-256-gcm')

  // Cross-hospital normalized trend query
  const gluTrend = await vault.queryTrend('self', '空腹血糖')
  assert.equal(gluTrend.code, 'GLU')
  assert.equal(gluTrend.points.length, 2)
  assert.equal(gluTrend.points[0].unit, 'mmol/L')
  assert.ok(gluTrend.points[0].value > 5.2 && gluTrend.points[0].value < 5.4)

  const flags = await vault.flagChanges('self')
  assert.ok(flags.some((f) => f.code === 'ALT' && f.kind === 'REF_RANGE_SHIFT'))
  assert.ok(flags.some((f) => f.code === 'UA' && f.kind === 'PHYSIOLOGICAL_DRIFT'))

  const brief = await vault.exportVisitBrief('self')
  assert.ok(brief.markdown.includes(MEDICAL_DISCLAIMER))
  assert.ok(brief.markdown.includes('REF_RANGE_SHIFT'))
  assert.ok(brief.markdown.includes('PHYSIOLOGICAL_DRIFT'))
})
