type Measure = number | string | null;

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
