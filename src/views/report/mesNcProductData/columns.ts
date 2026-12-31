import type { NcReportDimension, NcReportRow } from '@/api/report/ncProductData/types';
import { translateMessage } from '@/utils/i18n';

const prefix = 'report.mesNcProductData';

export const orderDimensions: NcReportDimension[] = ['NC_ORDER', 'STARTED_ORDER', 'ALL_ORDER'];
export const tabs: { name: NcReportDimension; labelKey: string }[] = [
  { name: 'NC_ORDER', labelKey: `${prefix}.tabs.ncOrder` },
  { name: 'STARTED_ORDER', labelKey: `${prefix}.tabs.startedOrder` },
  { name: 'ALL_ORDER', labelKey: `${prefix}.tabs.allOrder` },
  { name: 'ITEM', labelKey: `${prefix}.tabs.item` },
  { name: 'OPERATION', labelKey: `${prefix}.tabs.operation` },
  { name: 'NC_CODE', labelKey: `${prefix}.tabs.ncCode` },
  { name: 'DETAIL', labelKey: `${prefix}.tabs.detail` }
];
export const orderStatuses: Record<string, string> = {
  NEW: `${prefix}.status.NEW`,
  RELEASABLE: `${prefix}.status.RELEASABLE`,
  RELEASED: `${prefix}.status.RELEASED`,
  ACTIVE: `${prefix}.status.ACTIVE`,
  DONE: `${prefix}.status.DONE`,
  CLOSED: `${prefix}.status.CLOSED`,
  HOLD: `${prefix}.status.HOLD`,
  SCRAP: `${prefix}.status.SCRAP`
};
export const orderTypes: Record<string, string> = {
  PRODUCTION: `${prefix}.orderType.production`,
  'PRODUCTION-ZZ': `${prefix}.orderType.productionZz`,
  'PRODUCTION-YZ': `${prefix}.orderType.productionYz`,
  REWORK: `${prefix}.orderType.rework`,
  REPETITIVE: `${prefix}.orderType.repetitive`,
  'TEST-ORDER': `${prefix}.orderType.testOrder`,
  'REWORK-CJ': `${prefix}.orderType.reworkCj`
};
export const ncStates: Record<string, string> = {
  O: `${prefix}.ncState.open`,
  C: `${prefix}.ncState.closed`,
  P: `${prefix}.ncState.pending`
};
export interface ReportColumn {
  prop: keyof NcReportRow;
  label: string;
  width: number;
  numeric?: boolean;
  link?: boolean;
}
const col = (prop: keyof NcReportRow, labelKey: string, width = 140, numeric = false, link = false): ReportColumn => ({
  prop,
  label: translateMessage(`${prefix}.column.${labelKey}`),
  width,
  numeric,
  link
});
const detailColumns = () => [
  col('shopOrder', 'shopOrder', 165),
  col('sfc', 'sfc', 215),
  col('item', 'item', 160),
  col('itemDescription', 'itemDescription', 220),
  col('qty', 'qty', 95, true),
  col('defectCount', 'defectCount', 110, true),
  col('operation', 'operation', 140),
  col('dateTime', 'dateTime', 175),
  col('ncCode', 'ncCode', 150),
  col('ncCodeDescription', 'ncCodeDescription', 200),
  col('ncGroup', 'ncGroup', 180),
  col('ncState', 'ncState', 95),
  col('workCenter', 'workCenter', 150),
  col('resource', 'resource', 150),
  col('creator', 'creator', 120),
  col('remark', 'remark', 240)
];
const orderColumns = () => [
  col('shopOrder', 'shopOrder', 170, false, true),
  col('shopOrderType', 'shopOrderType', 120),
  col('status', 'status', 95),
  col('item', 'plannedItem', 170),
  col('itemRevision', 'itemRevision', 95),
  col('itemDescription', 'plannedItemDescription', 220),
  col('plannedBom', 'plannedBom', 170),
  col('plannedRouter', 'plannedRouter', 170),
  col('workCenter', 'plannedWorkCenter', 140),
  col('plannedStartDate', 'plannedStartDate', 175),
  col('plannedCompDate', 'plannedCompDate', 175),
  col('actualStartDate', 'actualStartDate', 175),
  col('actualCompDate', 'actualCompDate', 175),
  col('qtyToBuild', 'qtyToBuild', 110, true),
  col('qtyReleased', 'qtyReleased', 120, true),
  col('ncQty', 'ncQty', 110, true),
  col('qtyScrapped', 'qtyScrapped', 110, true),
  col('qtyDone', 'qtyDone', 110, true),
  col('recordCount', 'recordCount', 135, true),
  col('defectCount', 'defectCount', 110, true),
  col('creator', 'creator', 120),
  col('createTime', 'createTime', 175),
  col('updater', 'updater', 120),
  col('modifyTime', 'modifyTime', 175)
];
export function getColumns(dimension: NcReportDimension): ReportColumn[] {
  if (orderDimensions.includes(dimension)) return orderColumns();
  if (dimension === 'DETAIL') return detailColumns();
  return [
    col('groupName', dimension === 'ITEM' ? 'item' : dimension === 'OPERATION' ? 'operation' : 'ncCode', 180, false, true),
    col('groupDescription', 'description', 240),
    ...(dimension === 'ITEM' ? [col('itemRevision', 'itemRevision', 100)] : []),
    col('orderCount', 'orderCount', 110, true),
    col('sfcCount', 'sfcCount', 135, true),
    col('ncQty', 'ncQty', 110, true),
    col('recordCount', 'recordCount', 135, true),
    col('defectCount', 'defectCount', 110, true),
    col('firstNcTime', 'firstNcTime', 175),
    col('lastNcTime', 'lastNcTime', 175)
  ];
}
export function formatCell(row: NcReportRow, prop: keyof NcReportRow): string | number {
  const value = row[prop];
  if (value === undefined || value === null || value === '') return '-';
  if (prop === 'status') return translateMessage(orderStatuses[String(value)] ?? String(value));
  if (prop === 'shopOrderType') return translateMessage(orderTypes[String(value)] ?? String(value));
  if (prop === 'ncState') return translateMessage(ncStates[String(value)] ?? String(value));
  return typeof value === 'string' ? value.replace(/^(\d{4}-\d{2}-\d{2})T/, '$1 ') : value;
}
