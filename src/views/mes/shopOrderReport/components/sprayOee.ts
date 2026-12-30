type Measure = number | string | null;

/** 按最大余数法分配 10000 个百分之一百分点，仅用于展示。 */
export function displayShares(values: Measure[]): string[] {
  const weights = values.map(Number).map((value) => (Number.isFinite(value) && value > 0 ? value : 0));
  const total = weights.reduce((sum, value) => sum + value, 0);
  if (!total) return weights.map(() => '0.00%');
  const exact = weights.map((value) => (value / total) * 10000);
  const units = exact.map(Math.floor);
  const remaining = 10000 - units.reduce((sum, value) => sum + value, 0);
  const priority = exact.map((value, index) => ({ index, remainder: value - units[index] }));
  priority.sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < remaining; i++) units[priority[i].index]++;
  return units.map((value) => (value / 100).toFixed(2) + '%');
}

interface SprayOeeRow {
  kind: string;
  oee?: Measure;
  load_duration?: Measure;
  actual_time?: Measure;
  rest_duration?: Measure;
}

/** 接口缺少汇总时，按后端相同的负荷分钟口径计算。旧明细的 actual_time 单位为小时。 */
export function overallSprayOee(rows: SprayOeeRow[]): number {
  let totalLoad = 0;
  let productiveMinutes = 0;
  for (const row of rows) {
    if (row.kind !== 'production') continue;
    const load = Number(row.load_duration ?? Number(row.actual_time ?? 0) * 60 - Number(row.rest_duration ?? 0));
    if (!Number.isFinite(load) || load <= 0) continue;
    totalLoad += load;
    productiveMinutes += load * Number(row.oee ?? 0);
  }
  return totalLoad > 0 ? Math.round((productiveMinutes / totalLoad) * 1e6) / 1e6 : 0;
}
