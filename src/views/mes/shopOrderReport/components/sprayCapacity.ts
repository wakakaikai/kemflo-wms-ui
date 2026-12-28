/** 工单标准产能优先，工单未维护有效产能时沿用导入值。 */
export function sprayCapacity(detail: any): number {
  const order = detail?.shopOrderVo ?? detail?.shop_order_vo ?? detail?.shopOrderInfo ?? detail?.shop_order_info;
  const capacity = Number(order?.standardCapacity ?? order?.standard_capacity);
  if (Number.isFinite(capacity) && capacity > 0) return capacity;
  return Number(detail?.standardCapacity ?? detail?.standard_capacity) || 0;
}
