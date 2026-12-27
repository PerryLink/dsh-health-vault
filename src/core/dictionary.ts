/**
 * Canonical Chinese hospital lab indicator synonym & unit conversion dictionary.
 * Bridges naming differences across 三甲医院, 美年大健康, 爱康国宾, and international lab sheets.
 */

export interface IndicatorSpec {
  code: string
  canonicalName: string
  canonicalUnit: string
  aliases: string[]
  /** Conversion multipliers from alternate unit (lowercase) -> canonical unit. */
  unitFactors: Record<string, number>
}

export const INDICATOR_DICTIONARY: IndicatorSpec[] = [
  {
    code: 'ALT',
    canonicalName: '丙氨酸氨基转移酶 (ALT)',
    canonicalUnit: 'U/L',
    aliases: ['alt', 'gpt', '谷丙转氨酶', '丙氨酸氨基转移酶', '丙氨酸转氨酶', '血清丙氨酸氨基转移酶'],
    unitFactors: { 'u/l': 1, 'iu/l': 1 },
  },
  {
    code: 'AST',
    canonicalName: '天冬氨酸氨基转移酶 (AST)',
    canonicalUnit: 'U/L',
    aliases: ['ast', 'got', '谷草转氨酶', '天冬氨酸氨基转移酶', '门冬氨酸氨基转移酶'],
    unitFactors: { 'u/l': 1, 'iu/l': 1 },
  },
  {
    code: 'GGT',
    canonicalName: 'γ-谷氨酰转移酶 (GGT)',
    canonicalUnit: 'U/L',
    aliases: ['ggt', 'γ-gt', '谷氨酰转肽酶', 'γ-谷氨酰转移酶', 'γ-谷氨酰基转移酶'],
    unitFactors: { 'u/l': 1, 'iu/l': 1 },
  },
  {
    code: 'GLU',
    canonicalName: '空腹血糖 (GLU)',
    canonicalUnit: 'mmol/L',
    aliases: ['glu', 'fbg', '血糖', '空腹血糖', '葡萄糖', '空腹葡萄糖'],
    unitFactors: { 'mmol/l': 1, 'mg/dl': 1 / 18.0182 },
  },
  {
    code: 'HBA1C',
    canonicalName: '糖化血红蛋白 (HbA1c)',
    canonicalUnit: '%',
    aliases: ['hba1c', '糖化血红蛋白', '糖化血红蛋白a1c'],
    unitFactors: { '%': 1 },
  },
  {
    code: 'TC',
    canonicalName: '总胆固醇 (TC)',
    canonicalUnit: 'mmol/L',
    aliases: ['tc', 'chol', '总胆固醇', '血清总胆固醇'],
    unitFactors: { 'mmol/l': 1, 'mg/dl': 1 / 38.67 },
  },
  {
    code: 'TG',
    canonicalName: '甘油三酯 (TG)',
    canonicalUnit: 'mmol/L',
    aliases: ['tg', '甘油三酯', '三酰甘油'],
    unitFactors: { 'mmol/l': 1, 'mg/dl': 1 / 88.57 },
  },
  {
    code: 'LDL_C',
    canonicalName: '低密度脂蛋白胆固醇 (LDL-C)',
    canonicalUnit: 'mmol/L',
    aliases: ['ldl', 'ldl-c', '低密度脂蛋白', '低密度脂蛋白胆固醇'],
    unitFactors: { 'mmol/l': 1, 'mg/dl': 1 / 38.67 },
  },
  {
    code: 'HDL_C',
    canonicalName: '高密度脂蛋白胆固醇 (HDL-C)',
    canonicalUnit: 'mmol/L',
    aliases: ['hdl', 'hdl-c', '高密度脂蛋白', '高密度脂蛋白胆固醇'],
    unitFactors: { 'mmol/l': 1, 'mg/dl': 1 / 38.67 },
  },
  {
    code: 'UA',
    canonicalName: '尿酸 (UA)',
    canonicalUnit: 'μmol/L',
    aliases: ['ua', '尿酸', '血尿酸', '血清尿酸'],
    unitFactors: { 'μmol/l': 1, 'umol/l': 1, 'mg/dl': 59.48 },
  },
  {
    code: 'CREA',
    canonicalName: '肌酐 (CREA)',
    canonicalUnit: 'μmol/L',
    aliases: ['crea', 'cr', 'scr', '肌酐', '血肌酐', '血清肌酐'],
    unitFactors: { 'μmol/l': 1, 'umol/l': 1, 'mg/dl': 88.4 },
  },
  {
    code: 'TSH',
    canonicalName: '促甲状腺激素 (TSH)',
    canonicalUnit: 'mIU/L',
    aliases: ['tsh', '促甲状腺激素', '超敏促甲状腺激素'],
    unitFactors: { 'miu/l': 1, 'μiu/ml': 1, 'uiu/ml': 1 },
  },
  {
    code: 'WBC',
    canonicalName: '白细胞计数 (WBC)',
    canonicalUnit: '10^9/L',
    aliases: ['wbc', '白细胞', '白细胞计数'],
    unitFactors: { '10^9/l': 1, '×10^9/l': 1, 'x10^9/l': 1 },
  },
  {
    code: 'HGB',
    canonicalName: '血红蛋白 (HGB)',
    canonicalUnit: 'g/L',
    aliases: ['hgb', 'hb', '血红蛋白', '血红蛋白浓度'],
    unitFactors: { 'g/l': 1, 'g/dl': 10 },
  },
  {
    code: 'PLT',
    canonicalName: '血小板计数 (PLT)',
    canonicalUnit: '10^9/L',
    aliases: ['plt', '血小板', '血小板计数'],
    unitFactors: { '10^9/l': 1, '×10^9/l': 1, 'x10^9/l': 1 },
  },
]

const aliasMap = new Map<string, IndicatorSpec>()
for (const spec of INDICATOR_DICTIONARY) {
  aliasMap.set(spec.code.toLowerCase(), spec)
  for (const alias of spec.aliases) {
    aliasMap.set(alias.toLowerCase(), spec)
  }
}

export function normalizeIndicator(
  rawName: string,
  value: number,
  rawUnit: string,
): {
  code: string
  canonicalName: string
  value: number
  unit: string
  converted: boolean
} {
  const key = rawName.trim().toLowerCase().replace(/\s+/g, '')
  const spec = aliasMap.get(key)
  if (!spec) {
    return {
      code: rawName.trim().toUpperCase().replace(/\s+/g, '_'),
      canonicalName: rawName.trim(),
      value: Number(value.toFixed(3)),
      unit: rawUnit.trim(),
      converted: false,
    }
  }
  const unitKey = rawUnit.trim().toLowerCase().replace(/\s+/g, '')
  const factor = spec.unitFactors[unitKey]
  if (factor !== undefined && factor !== 1) {
    return {
      code: spec.code,
      canonicalName: spec.canonicalName,
      value: Number((value * factor).toFixed(3)),
      unit: spec.canonicalUnit,
      converted: true,
    }
  }
  return {
    code: spec.code,
    canonicalName: spec.canonicalName,
    value: Number(value.toFixed(3)),
    unit: spec.canonicalUnit,
    converted: false,
  }
}
