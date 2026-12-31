<template>
  <div class="spray-page">
    <MesFeedbackAlert v-model="notice" class="spray-feedback" />
    <el-tabs v-model="activeTab" class="spray-tabs" @tab-change="onTabChange">
      <el-tab-pane :label="$t('mes.shopOrderReport.dailyReport')" name="report">
        <SprayScheduleReportTab />
      </el-tab-pane>
      <el-tab-pane :label="$t('mes.shopOrderReport.scheduleResults')" name="result">
        <SprayScheduleResultTab />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { computed, nextTick, onMounted, provide, reactive, ref, watch } from 'vue';
import { ElMessageBox } from 'element-plus';
import { HttpStatus } from '@/enums/RespEnum';
import MesFeedbackAlert from '@/views/mes/components/MesFeedbackAlert.vue';
import { useMesAlert } from '@/views/mes/components/useMesAlert';
import FileSaver from 'file-saver';
import { blobValidate } from '@/utils/ruoyi';
import request from '@/utils/request';
import type { AxiosRequestConfig } from 'axios';
import SprayScheduleReportTab from './SprayScheduleReportTab.vue';
import SprayScheduleResultTab from './SprayScheduleResultTab.vue';
import { SPRAY_SCHEDULE_CONTEXT } from './sprayScheduleContext';
import { displayShares, overallSprayOee } from './sprayOee';
import { sprayCapacity } from './sprayCapacity';
import { kemfloWmsDB } from '@/utils/indexedDB';
import { getProductionShiftList } from '@/api/mes/workpanel';

const { notice, feedback } = useMesAlert();
const API_ROOT = '/mes/spraySchedule';

/** request 拦截器返回 { code, msg, data }，这里统一取出 data；兼容直接返回数据的情况 */
const dataOf = (res: any): any => {
  if (res?.code === HttpStatus.PARAM_ERROR) throw new Error(res.msg || translateMessage('common.message.failed'));
  return res && typeof res === 'object' && 'code' in res && 'data' in res ? res.data : res;
};

// 报工页自行显示持久提示，避免请求拦截器再弹出相同的消息。
const reportRequest = (config: AxiosRequestConfig) => request({ ...config, headers: { isShowError: false } }).then(dataOf);

const api = {
  // 批次统一使用涂装工单计划任务列表
  listBatches: async () => {
    const data = await reportRequest({
      url: '/mes/sprayWorkOrderPlan/list',
      method: 'get',
      params: { pageNum: 1, pageSize: 1000 }
    });
    return data?.rows || data || [];
  },
  getBatch: (id: any) => reportRequest({ url: `/mes/sprayWorkOrderPlanDetail/task/${id}`, method: 'get' }),
  getReport: (id: any) => reportRequest({ url: `${API_ROOT}/reports/${id}`, method: 'get' }),
  exportReport: (id: any) => reportRequest({ url: `${API_ROOT}/reports/${id}/export`, method: 'get', responseType: 'blob' }),
  saveReport: (body: any) => reportRequest({ url: `${API_ROOT}/calculateReport`, method: 'post', data: body }),
  submitReports: (body: any) => reportRequest({ url: `${API_ROOT}/submitReports`, method: 'post', data: body }),
  listShopOrderReports: (taskId: any) => reportRequest({ url: `${API_ROOT}/shopOrderReports/${taskId}`, method: 'get' }),
  listAbnormalRecords: (taskId: any) => reportRequest({ url: `${API_ROOT}/abnormalRecords/${taskId}`, method: 'get' }),
  deleteAbnormalRecords: (taskId: any, ids: any[]) => reportRequest({ url: `${API_ROOT}/abnormalRecords/${taskId}/delete`, method: 'post', data: ids }),
  playShopOrderReport: (taskId: any, reportId: any) => reportRequest({ url: `${API_ROOT}/reports/${taskId}/${reportId}/play`, method: 'post' }),
  replayShopOrderReport: (taskId: any, reportId: any) => reportRequest({ url: `${API_ROOT}/reports/${taskId}/${reportId}/replay`, method: 'post' })
};

/* ------------------------- 状态 ------------------------- */
const activeTab = ref('report');
const batches = ref<any[]>([]);

const orders = ref<any[]>([]);
const filters = reactive<{ lines: string[]; shifts: string[]; dates: string[] }>({ lines: [], shifts: [], dates: [] });
const shiftCacheKey = 'mes:spraySchedule:selectedShift';
const reportBatch = ref<any>('');
const selectedPlan = ref<any>(null);
const resourceCacheKey = 'mes:spraySchedule:selectedResource';
const readCachedResource = () => {
  try {
    const cached = localStorage.getItem(resourceCacheKey);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};
const selectedResource = ref<any>(readCachedResource());
const selectedBatchLabel = computed(() => {
  const targetId = String(reportBatch.value);
  const plan = selectedPlan.value && String(selectedPlan.value.id) === targetId ? selectedPlan.value : null;
  const current = plan || batches.value.find((b) => String(b.id) === targetId);
  return current ? current.name : '';
});
const filterForm = reactive({ line: '', shift: localStorage.getItem(shiftCacheKey) || '', planDate: '' });
const startTime = ref('');
const endTime = ref('');
const defectIncluded = ref('0');
const allocMode = ref('weight');
const powderChangeMin = ref<any>(20);
const reportLoaded = ref(false);
const currentReportId = ref<any>(null);
const calculatedPayload = ref('');
let resultRevision = 0;
const draftStatus = ref(translateMessage('mes.shopOrderReport.sprayReport.draftNotSaved'));
const hasLocalDraft = ref(false);
const reportValidationActive = ref(false);
const calculating = ref(false);
const submitting = ref(false);
const autoSaveSuspended = ref(true);
let autoSaveTimer: ReturnType<typeof setTimeout> | undefined;

const manualOrders = ref<any[]>([]);
const reportEmployees = ref<any[]>([]);
const itemDrafts = reactive<Record<string, any>>({});
const rowOrder = ref<any[]>([]);
const productionShifts = ref<any[]>([]);
const uidSeq = ref(1);
const nextUid = (prefix: string) => prefix + uidSeq.value++;
const sprayReportDraftKey = (taskId: any) => `mes:spraySchedule:taskId:${String(taskId)}`;
const sprayReportDraftPrefix = 'mes:spraySchedule:taskId:';
const sprayReportDraftRetentionMs = 31 * 24 * 60 * 60 * 1000;
const getDraftSavedAtMs = (draft: any) => {
  if (typeof draft?.savedAtMs === 'number' && Number.isFinite(draft.savedAtMs)) return draft.savedAtMs;
  const parsed = Date.parse(String(draft?.savedAt || ''));
  return Number.isFinite(parsed) ? parsed : undefined;
};
const isExpiredSprayReportDraft = (draft: any) => {
  const savedAtMs = getDraftSavedAtMs(draft);
  return savedAtMs !== undefined && Date.now() - savedAtMs > sprayReportDraftRetentionMs;
};
const cleanupExpiredSprayReportDrafts = async () => {
  const keys = await kemfloWmsDB.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(sprayReportDraftPrefix))
      .map(async (key) => {
        const draft = await kemfloWmsDB.get(key);
        if (isExpiredSprayReportDraft(draft)) await kemfloWmsDB.remove(key);
      })
  );
};

const productionShiftOptionOf = (item: any) => String(item?.shiftDesc || item?.shiftId || '');
const resolveProductionShiftOption = (value: any) => {
  const selected = String(value || '').trim();
  if (!selected) return '';
  const matched = productionShifts.value.find((item: any) => String(item.shiftId) === selected) || productionShifts.value.find((item: any) => productionShiftOptionOf(item) === selected);
  if (matched) return productionShiftOptionOf(matched);
  // 班次列表尚未返回时先保留原值，避免加载缓存后把已选班别清空。
  return productionShifts.value.length ? '' : selected;
};
const shiftOptions = computed(() => {
  const options = [...new Set(productionShifts.value.map((item) => productionShiftOptionOf(item)).filter(Boolean))] as string[];
  const selected = String(filterForm.shift || '');
  if (selected && !options.includes(selected)) options.unshift(selected);
  return options;
});
const selectedProductionShift = computed(() => {
  const selected = String(filterForm.shift || '');
  return productionShifts.value.find((item: any) => String(item.shiftId) === selected) || productionShifts.value.find((item: any) => productionShiftOptionOf(item) === selected) || null;
});
const selectedShiftId = () => String(selectedProductionShift.value?.shiftId || '');
const loadProductionShifts = async () => {
  try {
    const { data } = await getProductionShiftList(false);
    productionShifts.value = data || [];
  } catch (e) {
    productionShifts.value = [];
    feedback.error(e);
  }
};
const addReportEmployees = (rows: any[]) => {
  const existing = new Set(reportEmployees.value.map((item) => String(item.employeeId)));
  rows.forEach((row) => {
    const employeeId = String(row.employeeId || row.employee_id || '');
    if (!employeeId || existing.has(employeeId)) return;
    reportEmployees.value.push({
      employeeId,
      employeeName: row.employeeName || row.employee_name || '',
      onLineTime: startTime.value,
      offLineTime: endTime.value
    });
    existing.add(employeeId);
  });
};
const removeReportEmployee = (employeeId: string) => {
  reportEmployees.value = reportEmployees.value.filter((item) => String(item.employeeId) !== String(employeeId));
};
/** 列表展示当前任务明细；班别下拉只用于报工班次，不拿来过滤计划行。 */
const currentOrders = computed(() => orders.value.filter((o) => (!filterForm.line || (o.line || '') === filterForm.line) && (!filterForm.planDate || (o.planDate || '') === filterForm.planDate)));

/* ------------------------- 工具 ------------------------- */
const fmtDateTimeLocal = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
// 页面控件与接口统一使用 yyyy-MM-dd HH:mm:ss。
const backendDateTime = (value: any) => {
  const text = String(value || '').replace('T', ' ');
  return text.length > 19 ? text.slice(0, 19) : text;
};
const defaultStartTime = (planDate: string, shift: string) => {
  const hour = String(shift || '').includes('夜') ? '20' : '08';
  return `${planDate} ${hour}:00:00`;
};
const defaultEndTime = (planDate: string, shift: string) => {
  if (!String(shift || '').includes('夜')) return `${planDate} 20:00:00`;
  const date = new Date(`${planDate}T00:00:00`);
  date.setDate(date.getDate() + 1);
  const nextDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return `${nextDate} 08:00:00`;
};
const draftOf = (id: any) => {
  const k = String(id);
  if (!itemDrafts[k]) itemDrafts[k] = { good_qty: 0, defect_qty: 0, note: '', user_input: 0 };
  return itemDrafts[k];
};
const manualOf = (key: any) => manualOrders.value.find((m) => m._uid === key);
const shopOrderOf = (row: any) => (row?.type === 'import' ? row.ref?.shopOrderVo : null);
const planQtyOf = (row: any) => {
  if (row?.type !== 'import') return Math.round(Number(manualOf(row?.key)?.plan_qty) || 0);
  const shopOrder = shopOrderOf(row);
  return Math.round(Number(shopOrder?.qtyToBuild) || 0);
};
const productionQtyOf = (row: any) => {
  if (row?.type !== 'import') return '';
  return Number(row.ref?.planQty) || 0;
};
const completedQtyOf = (row: any) => {
  if (row?.type !== 'import') return Number(manualOf(row?.key)?.qty_done) || 0;
  const shopOrder = shopOrderOf(row);
  return Number(shopOrder?.qtyDone ?? shopOrder?.qty_done) || 0;
};
const reportableQtyOf = (row: any) => Math.max(0, Number((planQtyOf(row) - completedQtyOf(row)).toFixed(3)));
/**
 * 计算排程使用的数量：
 * 1. 有实际良品时，以实际良品为基础；
 * 2. 开启不良品计入时，良品 + 不良品参与计算；
 * 3. 只有不良品且未开启计入时，回退到排产数量，排产数量为空或 0 时取可报数量。
 */
const scheduleQtyOf = (row: any) => {
  const draft = row?.type === 'import' ? draftOf(row.ref?.id) : manualOf(row?.key);
  const good = Math.max(0, Number(draft?.good_qty) || 0);
  const defect = Math.max(0, Number(draft?.defect_qty) || 0);
  if (good > 0) return good + (defectIncluded.value === '1' ? defect : 0);
  if (defect > 0) {
    if (defectIncluded.value === '1') return defect;
    const productionQty = Number(productionQtyOf(row)) || 0;
    return productionQty > 0 ? productionQty : reportableQtyOf(row);
  }
  const productionQty = Number(productionQtyOf(row)) || 0;
  return productionQty > 0 ? productionQty : reportableQtyOf(row);
};
/** 转换为计算接口的良品字段：没有可计入的实际数量时直接传排程数量参与计算。 */
const calculationGoodQtyOf = (row: any) => {
  const draft = row?.type === 'import' ? draftOf(row.ref?.id) : manualOf(row?.key);
  const good = Math.max(0, Number(draft?.good_qty) || 0);
  return good;
};
const hasReportQuantity = (row: any) => {
  const draft = row?.type === 'import' ? draftOf(row.ref?.id) : manualOf(row?.key);
  const good = Number(draft?.good_qty) || 0;
  const defect = Number(draft?.defect_qty) || 0;
  return defectIncluded.value === '1' ? good > 0 || defect > 0 : good > 0;
};
const capacityOf = (row: any) => {
  if (row?.type !== 'import') return Number(manualOf(row?.key)?.capacity) || 0;
  return sprayCapacity(row.ref);
};
const standardPersonNumberOf = (resultRow: any) => {
  const source = rowOrder.value.find((row: any) => (row?.type === 'import' ? String(row.ref?.id) === String(resultRow?.id) || row.ref?.workOrderNo === resultRow?.work_order_no : row?.type === 'manual' && manualOf(row.key)?.order_no === resultRow?.work_order_no));
  if (source?.type === 'import') return Number(shopOrderOf(source)?.standardPersonNumber) || 0;
  if (source?.type === 'manual') return Number(manualOf(source.key)?.standard_person_number) || 0;
  return Number(resultRow?.standard_person_number) || 0;
};
const isDone = (row: any) => Number(row.type === 'import' ? draftOf(row.ref.id).user_input : manualOf(row.key)?.user_input) === 1;
const manualTheory = (row: any) => {
  const m = manualOf(row.key);
  if (!m) return '0.0000';
  return Number(m.capacity) > 0 ? (Number(m.plan_qty || 0) / Number(m.capacity)).toFixed(4) : '0.0000';
};

/** 按后端 calculateInternal 口径实时预览理论分钟、权重、实际分钟，避免读取落库舍入后的 theory_time。 */
const previewCalc = computed(() => {
  const rawWindowHours = (new Date(endTime.value).getTime() - new Date(startTime.value).getTime()) / 3600000;
  const windowHours = Number.isFinite(rawWindowHours) && rawWindowHours > 0 ? rawWindowHours : 0;
  const standardMode = allocMode.value === 'standard';

  const picked: Array<{ key: any; theoryHours: number }> = [];
  rowOrder.value.forEach((row: any) => {
    if (row.type === 'change' || !isDone(row)) return;
    let capacity = 0;
    if (row.type === 'import') {
      capacity = capacityOf(row);
    } else {
      const m = manualOf(row.key);
      if (!m) return;
      capacity = Number(m.capacity) || 0;
    }
    const actual = scheduleQtyOf(row);
    const theoryHours = capacity > 0 ? actual / capacity : 0;
    picked.push({ key: row.key, theoryHours });
  });

  const totalTheoryHours = picked.reduce((sum, r) => sum + r.theoryHours, 0);
  const result = new Map<any, { theoryMinutes: string; weight: string; actualMinutes: string }>();
  const shares = displayShares(picked.map((row) => row.theoryHours));
  picked.forEach((r, index) => {
    const weight = totalTheoryHours > 0 ? r.theoryHours / totalTheoryHours : 0;
    const actualHours = standardMode ? r.theoryHours : windowHours * weight;
    result.set(r.key, {
      theoryMinutes: (r.theoryHours * 60).toFixed(2),
      weight: shares[index],
      actualMinutes: (actualHours * 60).toFixed(2)
    });
  });

  // 未勾选行不参与排程，只按计划数量精确显示理论分钟，权重与实际分钟留空
  rowOrder.value.forEach((row: any) => {
    if (row.type === 'change' || result.has(row.key)) return;
    const capacity = capacityOf(row);
    const planQty = reportableQtyOf(row);
    result.set(row.key, {
      theoryMinutes: (capacity > 0 ? (planQty / capacity) * 60 : 0).toFixed(2),
      weight: '—',
      actualMinutes: '—'
    });
  });
  return result;
});

/* ------------------------- 计划任务 ------------------------- */
const loadBatches = async () => {
  try {
    batches.value = (await api.listBatches()) || [];
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToLoadBatch_6010d1'));
  }
};
/* ------------------------- 报工条件 / 恢复 ------------------------- */
const loadBatchesToSelect = async () => {
  await loadBatches();
  reportLoaded.value = true;
};
const chooseBatch = async (batch: any) => {
  if (!batch?.id) return;
  reportBatch.value = batch.id;
  selectedPlan.value = batch;
  await loadBatchDetail(batch.id);
};
const loadBatchDetail = async (id: any) => {
  if (!id) return;
  calculatedPayload.value = '';
  resultRevision++;
  autoSaveSuspended.value = true;
  try {
    const d = await api.getBatch(id);
    if (String(id) !== String(reportBatch.value)) return;
    // 兼容 request 已解包、未解包以及分页对象三种返回形式。
    const rawRows = Array.isArray(d) ? d : Array.isArray(d?.rows) ? d.rows : Array.isArray(d?.items) ? d.items : Array.isArray(d?.list) ? d.list : Array.isArray(d?.records) ? d.records : Array.isArray(d?.data) ? d.data : Array.isArray(d?.data?.rows) ? d.data.rows : Array.isArray(d?.data?.items) ? d.data.items : [];
    // 计划明细接口使用 Java 驼峰字段，兼容网关转换成下划线字段的情况。
    const detailRows = rawRows.map((row: any) => ({
      ...row,
      id: String(row.id ?? row.detail_id ?? ''),
      taskId: row.taskId ?? row.task_id,
      originSeq: row.originSeq ?? row.origin_seq,
      planDate: row.planDate ?? row.plan_date,
      workOrderNo: row.workOrderNo ?? row.work_order_no ?? row.order_no,
      materialCode: row.materialCode ?? row.material_code,
      oldMaterialCode: row.oldMaterialCode ?? row.old_material_code,
      materialName: row.materialName ?? row.material_name,
      planQty: row.planQty ?? row.plan_qty,
      standardCapacity: sprayCapacity(row),
      theoryTime: row.theoryTime ?? row.theory_time,
      actualTime: row.actualTime ?? row.actual_time,
      startTime: row.startTime ?? row.start_time,
      endTime: row.endTime ?? row.end_time,
      shopOrderVo: row.shopOrderVo ?? row.shop_order_vo ?? row.shopOrderInfo ?? row.shop_order_info
    }));
    orders.value = detailRows;
    filters.lines = [...new Set(detailRows.map((row: any) => row.line).filter(Boolean))] as string[];
    filters.shifts = [...new Set(detailRows.map((row: any) => row.shift).filter(Boolean))] as string[];
    filters.dates = [...new Set(detailRows.map((row: any) => row.planDate).filter(Boolean))] as string[];
    filterForm.line = '';
    const cachedShift = localStorage.getItem(shiftCacheKey) || filterForm.shift || '';
    filterForm.shift = resolveProductionShiftOption(cachedShift);
    filterForm.planDate = filters.dates.length ? filters.dates[filters.dates.length - 1] : '';
    if (filterForm.planDate) {
      const currentShift = filterForm.shift || detailRows.find((row: any) => row.shift)?.shift || '';
      startTime.value = defaultStartTime(filterForm.planDate, currentShift);
      endTime.value = defaultEndTime(filterForm.planDate, currentShift);
    }
    manualOrders.value = [];
    reportEmployees.value = [];
    rowOrder.value = [];
    Object.keys(itemDrafts).forEach((k) => delete itemDrafts[k]);
    currentReportId.value = null;
    reportValidationActive.value = false;

    const draftKey = sprayReportDraftKey(id);
    const localDraft = await kemfloWmsDB.get(draftKey);
    if (isExpiredSprayReportDraft(localDraft)) {
      await kemfloWmsDB.remove(draftKey);
    }
    if (String(id) !== String(reportBatch.value)) return;
    const validLocalDraft = localDraft && !isExpiredSprayReportDraft(localDraft) ? localDraft : undefined;
    hasLocalDraft.value = !!validLocalDraft;
    draftStatus.value = validLocalDraft ? translateMessage('mes.shopOrderReport.sprayReport.localDraftDetected') : translateMessage('mes.shopOrderReport.sprayReport.draftNotSaved');
    renderRows();
    await nextTick();
    autoSaveSuspended.value = false;
    await loadTaskRecords();
  } catch (e: any) {
    autoSaveSuspended.value = false;
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToLoadTicket_5e6973'));
  }
};

/** 手动加载当前任务的本机缓存，避免切换任务时自动覆盖当前页面数据。 */
const loadCachedDraft = async () => {
  if (!reportBatch.value || !hasLocalDraft.value) return;
  autoSaveSuspended.value = true;
  try {
    const restored = await restoreLocalDraft(reportBatch.value);
    if (!restored) {
      hasLocalDraft.value = false;
      draftStatus.value = translateMessage('mes.shopOrderReport.sprayReport.localDraftNotFound');
      return;
    }
    hasLocalDraft.value = false;
    renderRows();
    await nextTick();
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToLoadCache_8753f4'));
  } finally {
    autoSaveSuspended.value = false;
  }
};

/** 从浏览器 IndexedDB 按 taskId 恢复报工页面数据。 */
const restoreLocalDraft = async (taskId: any) => {
  const draftKey = sprayReportDraftKey(taskId);
  let draft: any = await kemfloWmsDB.get(draftKey);
  if (isExpiredSprayReportDraft(draft)) {
    await kemfloWmsDB.remove(draftKey);
    return false;
  }
  if (typeof draft === 'string') {
    try {
      draft = JSON.parse(draft);
    } catch {
      return false;
    }
  }
  if (!draft) return false;
  const filterDraft = draft.filterForm && typeof draft.filterForm === 'object' ? draft.filterForm : {};
  Object.assign(filterForm, filterDraft);
  filterForm.shift = resolveProductionShiftOption(filterForm.shift) || String(filterForm.shift || '');
  if (draft.selectedPlan && typeof draft.selectedPlan === 'object') {
    selectedPlan.value = draft.selectedPlan;
  }
  startTime.value = draft.startTime || startTime.value;
  endTime.value = draft.endTime || endTime.value;
  defectIncluded.value = draft.defectIncluded ?? defectIncluded.value;
  allocMode.value = draft.allocMode || allocMode.value;
  powderChangeMin.value = draft.powderChangeMin ?? powderChangeMin.value;
  if (draft.selectedResource) selectedResource.value = draft.selectedResource;
  const savedItemDrafts = draft.itemDrafts && typeof draft.itemDrafts === 'object' ? draft.itemDrafts : {};
  Object.keys(itemDrafts).forEach((k) => delete itemDrafts[k]);
  Object.keys(savedItemDrafts).forEach((k) => {
    itemDrafts[String(k)] = { ...(savedItemDrafts[k] || {}) };
  });
  const savedEmployees = Array.isArray(draft.reportEmployees) ? draft.reportEmployees : [];
  reportEmployees.value = savedEmployees.filter((employee: any) => employee && typeof employee === 'object').map((employee: any) => ({ ...employee }));

  const savedManualOrders = Array.isArray(draft.manualOrders) ? draft.manualOrders : [];
  manualOrders.value = savedManualOrders.filter((order: any) => order && typeof order === 'object').map((order: any) => ({ ...order, _uid: order._uid || nextUid('manual_') }));

  // 兼容旧缓存：旧版本可能保存 rows，或保存尚未转换成 rowOrder 的明细数组。
  const savedRows = Array.isArray(draft.rowOrder) ? draft.rowOrder : Array.isArray(draft.rows) ? draft.rows : [];
  const findImportDetail = (row: any) => {
    const detailId = row.ref?.id || row.id || row.detail_id || String(row.key || '').replace(/^imp_/, '');
    const orderNo = row.ref?.workOrderNo || row.ref?.work_order_no || row.workOrderNo || row.work_order_no || row.order_no || '';
    return orders.value.find((item: any) => String(item.id) === String(detailId)) || orders.value.find((item: any) => String(item.workOrderNo || item.work_order_no) === String(orderNo));
  };
  rowOrder.value = savedRows
    .filter((row: any) => row && typeof row === 'object')
    .map((row: any) => {
      const type = row.type || row.rowType;
      const keyText = String(row.key || '');
      if (type === 'change' || type === 'changeover' || keyText.startsWith('chg_')) {
        return { ...row, type: 'change', key: row.key || nextUid('chg_'), ref: row.ref || { minutes: row.minutes || 0, note: row.note || '' } };
      }
      if (type === 'import' || keyText.startsWith('imp_')) {
        const detail = findImportDetail(row);
        return detail ? { ...row, key: `imp_${detail.id}`, type: 'import', ref: detail } : null;
      }
      if (type === 'manual' || keyText.startsWith('manual_') || row.order_no || row._uid) {
        const key = row.key || row._uid || nextUid('manual_');
        let manual = manualOrders.value.find((item: any) => item._uid === key);
        if (!manual) {
          const source = row.ref && typeof row.ref === 'object' ? row.ref : row;
          manual = { ...source, _uid: key };
          manualOrders.value.push(manual);
        }
        return { ...row, key, type: 'manual', ref: manual };
      }
      const detail = findImportDetail(row);
      return detail ? { ...row, key: `imp_${detail.id}`, type: 'import', ref: detail } : null;
    })
    .filter(Boolean);
  draftStatus.value = translateMessage('mes.shopOrderReport.sprayReport.restoredFromLocal', { time: draft.savedAt || '' });
  return true;
};
const goReport = async (id: any) => {
  activeTab.value = 'report';
  reportBatch.value = id;
  await loadBatchDetail(id);
};

const refreshReport = async () => {
  await loadBatchesToSelect();
  if (reportBatch.value) await loadBatchDetail(reportBatch.value);
};

/* ------------------------- 行序列 / 明细渲染 ------------------------- */
const syncRowOrder = () => {
  const ords = currentOrders.value;
  const importKeys = new Set(ords.map((o) => 'imp_' + o.id));
  const next: any[] = [];
  rowOrder.value.forEach((r) => {
    if (r.type === 'import') {
      if (importKeys.has(r.key)) {
        const o = ords.find((x) => 'imp_' + x.id === r.key);
        if (o) next.push({ ...r, ref: o });
      }
    } else if (r.type === 'manual') {
      if (manualOf(r.key)) next.push({ ...r, ref: manualOf(r.key) });
    } else {
      next.push(r);
    }
  });
  const present = new Set(next.map((r) => r.key));
  ords.forEach((o, idx) => {
    const key = 'imp_' + o.id;
    if (present.has(key)) return;
    const draftKey = String(o.id);
    const hasDraft = Object.prototype.hasOwnProperty.call(itemDrafts, draftKey);
    const row = { key, type: 'import', ref: o };
    let anchorIdx = -1;
    for (let j = idx + 1; j < ords.length; j++) {
      const at = next.findIndex((r) => r.key === 'imp_' + ords[j].id);
      if (at >= 0) {
        anchorIdx = at;
        break;
      }
    }
    if (anchorIdx >= 0) next.splice(anchorIdx, 0, row);
    else next.push(row);
    present.add(key);
    // 新加载的导入工单默认参与报工；已有暂存数据则保留用户的勾选状态。
    if (!hasDraft) draftOf(o.id).user_input = 1;
  });
  manualOrders.value.forEach((m) => {
    if (!present.has(m._uid)) next.push({ key: m._uid, type: 'manual', ref: m });
  });
  rowOrder.value = next;
};
const renderRows = () => {
  syncRowOrder();
  if (filterForm.planDate && !startTime.value.startsWith(filterForm.planDate)) {
    startTime.value = defaultStartTime(filterForm.planDate, filterForm.shift);
  }
};

const rowClasses = (row: any) => [row.type === 'manual' ? 'manual-row' : '', row.type === 'change' ? 'change-row' : '', reportValidationActive.value && row.type !== 'change' && isDone(row) && !hasReportQuantity(row) ? 'report-missing' : '', 'sortable-row', dragKey.value === row.key ? 'dragging' : '', dragOverKey.value === row.key ? 'drag-over' : ''];
const onDoneChange = (row: any, checked: any) => {
  const done = Number(checked) === 1;
  if (row.type === 'import') draftOf(row.ref.id).user_input = done ? 1 : 0;
  else if (row.type === 'manual') {
    const m = manualOf(row.key);
    if (m) m.user_input = done ? 1 : 0;
  }
};
const fillGoodFromPlan = (row: any) => {
  const d = row.type === 'import' ? draftOf(row.ref.id) : manualOf(row.key);
  if (!d) return;
  const plan = reportableQtyOf(row);
  d.good_qty = plan;
};
const fillGoodFromProduction = (row: any) => {
  const d = row.type === 'import' ? draftOf(row.ref.id) : manualOf(row.key);
  if (!d) return;
  const productionQty = productionQtyOf(row);
  d.good_qty = productionQty === '' ? 0 : Number(productionQty) || 0;
};
const addManualOrder = (seed: Record<string, any> = {}) => {
  const m = {
    order_no: '',
    product_name: '',
    plan_qty: 0,
    capacity: 3000,
    good_qty: 0,
    defect_qty: 0,
    user_input: 0,
    note: '',
    ...seed,
    _uid: nextUid('manual_')
  };
  manualOrders.value.push(m);
  rowOrder.value.push({ key: m._uid, type: 'manual', ref: m });
};
const addChangeover = () => addPlannedStop(false);
const addPreparation = () => addPlannedStop(true);
const addPlannedStop = async (preparation: boolean) => {
  try {
    const title = translateMessage(preparation ? 'mes.shopOrderReport.addPreparation' : 'mes.shopOrderReport.addPowderChange');
    const result = await ElMessageBox.prompt(translateMessage('mes.shopOrderReport.stopMinutes'), title, {
      inputValue: preparation ? '90' : '20',
      inputType: 'number',
      inputValidator: (value) => {
        const minutes = Number(value);
        if (!Number.isFinite(minutes) || minutes <= 0) return translateMessage('mes.shopOrderReport.stopMinutesPositive');
        return true;
      },
      confirmButtonText: translateMessage('common.action.confirm'),
      cancelButtonText: translateMessage('common.action.cancel')
    });
    const minutes = Number(result.value);
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    if (preparation) {
      rowOrder.value.unshift({ key: nextUid('chg_'), type: 'change', ref: { preparation: true, minutes, note: '' } });
      return;
    }
    powderChangeMin.value = minutes;
    rowOrder.value.push({ key: nextUid('chg_'), type: 'change', ref: { minutes, note: '' } });
    feedback.success(translateMessage('mes.shopOrderReport.powderChangeAddedDragToReorder'));
  } catch {
    // 取消输入时不新增停机行。
  }
};
const removeRow = (key: any) => {
  const r = rowOrder.value.find((x) => x.key === key);
  rowOrder.value = rowOrder.value.filter((x) => x.key !== key);
  if (r && r.type === 'manual') {
    manualOrders.value = manualOrders.value.filter((m) => m._uid !== key);
  } else if (r && r.type === 'import') {
    // 只从当前页面数据中移除，不调用后台删除接口。
    orders.value = orders.value.filter((o) => `imp_${o.id}` !== key);
  }
  feedback.success(r?.ref?.preparation ? translateMessage('mes.shopOrderReport.preparationRemoved') : r?.type === 'change' ? translateMessage('mes.auto.powderChangeRemoved_a186b6') : r?.type === 'import' ? translateMessage('mes.shopOrderReport.sprayReport.currentOrderRowRemoved') : translateMessage('mes.shopOrderReport.sprayReport.manualOrderRemoved'));
};
const qtyAllPlan = () => {
  rowOrder.value.forEach((row) => {
    if (row.type === 'import') draftOf(row.ref.id).good_qty = Number(productionQtyOf(row)) || 0;
    else if (row.type === 'manual') {
      const m = manualOf(row.key);
      if (m) m.good_qty = reportableQtyOf(row);
    }
  });
};
const qtyClear = () => {
  rowOrder.value.forEach((row) => {
    if (row.type === 'import') {
      draftOf(row.ref.id).good_qty = 0;
      draftOf(row.ref.id).user_input = 0;
    } else if (row.type === 'manual') {
      const m = manualOf(row.key);
      if (m) {
        m.good_qty = 0;
        m.user_input = 0;
      }
    }
  });
  feedback.success(translateMessage('mes.shopOrderReport.fullCompletionClearedGoodQuantityResetToZero'));
};

/* ------------------------- 拖拽排序 ------------------------- */
const dragKey = ref<any>(null);
const dragOverKey = ref<any>(null);
const onRowDragStart = (e: DragEvent, key: any) => {
  dragKey.value = key;
  (e.dataTransfer as any)?.setData?.('text/plain', '');
};
const onRowDragOver = (e: DragEvent, key: any) => {
  e.preventDefault();
  if (key !== dragKey.value) dragOverKey.value = key;
};
const resetDrag = () => {
  dragKey.value = null;
  dragOverKey.value = null;
};
const onRowDrop = (e: DragEvent, key: any) => {
  e.preventDefault();
  if (dragKey.value && key !== dragKey.value) {
    const from = rowOrder.value.findIndex((r) => r.key === dragKey.value);
    if (from >= 0) {
      const [row] = rowOrder.value.splice(from, 1);
      const to = rowOrder.value.findIndex((r) => r.key === key);
      rowOrder.value.splice(to, 0, row);
      feedback.success(translateMessage('mes.shopOrderReport.orderAdjusted'));
    }
  }
  resetDrag();
};
const onRowDragEnd = resetDrag;

/* ------------------------- 汇总提示 ------------------------- */
const windowHintText = computed(() => {
  if (!startTime.value || !endTime.value) return translateMessage('mes.shopOrderReport.sprayReport.rangeRequired');
  const h = (new Date(endTime.value).getTime() - new Date(startTime.value).getTime()) / 3600000;
  const mode = allocMode.value === 'standard' ? translateMessage('mes.shopOrderReport.mode1UseStandardTime') : translateMessage('mes.shopOrderReport.mode2AllocateTotalTimeByWeight');
  const defect = defectIncluded.value === '1' ? translateMessage('mes.shopOrderReport.defectIncludedText') : translateMessage('mes.shopOrderReport.defectExcludedText');
  return translateMessage('mes.shopOrderReport.sprayReport.windowHint', { hours: h.toFixed(2), mode, defect, minutes: powderChangeMin.value || 0 });
});
const orderCountLabel = computed(() =>
  translateMessage('mes.shopOrderReport.sprayReport.orderCountSummary', {
    importCount: currentOrders.value.length,
    manualCount: manualOrders.value.length,
    changeCount: rowOrder.value.filter((r) => r.type === 'change' && !r.ref.preparation).length
  })
);
const footStatsHtml = computed(() => {
  const importItems = rowOrder.value.filter((r) => r.type === 'import');
  let totalGood = 0;
  let totalDefect = 0;
  importItems.forEach((r) => {
    if (!isDone(r)) return;
    const draft = draftOf(r.ref.id);
    totalGood += Number(draft.good_qty) || 0;
    totalDefect += Number(draft.defect_qty) || 0;
  });
  manualOrders.value.forEach((m) => {
    if (Number(m.user_input) !== 1) return;
    totalGood += Number(m.good_qty) || 0;
    totalDefect += Number(m.defect_qty) || 0;
  });
  const mCount = manualOrders.value.length;
  const cCount = rowOrder.value.filter((r) => r.type === 'change' && !r.ref.preparation).length;
  const selectedCount = rowOrder.value.filter((r) => r.type !== 'change' && isDone(r)).length;
  const totalQty = totalGood + totalDefect;
  return translateMessage('mes.shopOrderReport.sprayReport.footStatsHtml', {
    importCount: importItems.length,
    manualCount: mCount,
    changeCount: cCount,
    selectedCount,
    totalGood,
    totalDefect,
    totalQty
  });
});

/* ------------------------- 载荷 / 暂存 / 计算 ------------------------- */
const collectItems = () =>
  rowOrder.value
    .filter((r) => r.type === 'import' && isDone(r))
    .map((r) => {
      const d = draftOf(r.ref.id);
      return {
        detail_id: r.ref.id,
        // 计算接口接收的是本次排程数量；原始良品/不良品仍保存在本地草稿中，最终提交时再按原值校验。
        good_qty: calculationGoodQtyOf(r),
        defect_qty: Number(d.defect_qty) || 0,
        schedule_qty: scheduleQtyOf(r),
        user_input: Number(d.user_input) === 1 ? 1 : 0,
        note: d.note || ''
      };
    });
/** 手工工单转换为接口字段（与 mes_spray_work_order_plan_detail 一致）。 */
const manualPayloadOf = (m: any) => ({
  work_order_no: m.order_no || '',
  material_name: m.product_name || '',
  powder: m.powder || '',
  plan_qty: Number(m.plan_qty) || 0,
  standard_capacity: Number(m.capacity) || 0,
  good_qty: Number(m.good_qty) || 0,
  defect_qty: Number(m.defect_qty) || 0,
  user_input: Number(m.user_input) === 1 ? 1 : 0,
  note: m.note || ''
});
const collectManualOrders = () =>
  rowOrder.value
    .filter((r) => r.type === 'manual' && isDone(r))
    .map((r) => ({
      ...manualPayloadOf(manualOf(r.key) || {}),
      // 手工工单按可报数量参与排程，避免把已完成数量再次排入计划。
      plan_qty: reportableQtyOf(r),
      good_qty: calculationGoodQtyOf(r),
      schedule_qty: scheduleQtyOf(r)
    }));
const quantityNumber = (value: any) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 1000) / 1000 : 0;
};
const collectSequence = () => {
  const hasChange = rowOrder.value.some((r) => r.type === 'change');
  if (!hasChange) return [];
  // manual_index 以本次提交的 manual_orders 数组下标为准
  const selectedManualKeys = rowOrder.value.filter((r) => r.type === 'manual' && isDone(r)).map((r) => r.key);
  return rowOrder.value
    .filter((r) => r.type === 'change' || isDone(r))
    .map((r) => {
      if (r.type === 'import') return { kind: 'production', detail_id: r.ref.id };
      if (r.type === 'manual') {
        const m = manualOf(r.key);
        return {
          kind: 'production',
          work_order_no: m?.order_no || '',
          manual_index: selectedManualKeys.indexOf(r.key)
        };
      }
      return { kind: r.ref.preparation ? 'preparation' : 'changeover', minutes: Number(r.ref.minutes) || 0, remark: r.ref.note || '' };
    });
};
const validateFixedStops = () => {
  // 与后端 LocalDateTime 一致，按输入的日期时间计算，不引入浏览器时区偏移。
  const seconds = (value: string) => Date.parse(backendDateTime(value).replace(' ', 'T') + 'Z') / 1000;
  const windowSeconds = seconds(endTime.value) - seconds(startTime.value);
  if (!(windowSeconds > 0)) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.rangeRequired'));
  let stopSeconds = 0;
  for (const row of rowOrder.value) {
    if (row.type !== 'change') continue;
    const duration = Math.round(Number(row.ref.minutes) * 60);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(translateMessage('mes.shopOrderReport.stopMinutesPositive'));
    stopSeconds += duration;
  }
  if (stopSeconds >= windowSeconds) {
    throw new Error(
      translateMessage('mes.shopOrderReport.sprayReport.fixedStopsTooLong', {
        window: Number((windowSeconds / 60).toFixed(3)),
        stops: Number((stopSeconds / 60).toFixed(3))
      })
    );
  }
};

const buildReportPayload = () => {
  if (!selectedResource.value?.resrce) throw new Error(translateMessage('mes.common.selectAResourceFirst'));
  if (!reportBatch.value) throw new Error(translateMessage('mes.common.selectWorkOrderPlan'));
  if (!filterForm.shift) throw new Error(translateMessage('mes.shopOrderReport.selectShiftBeforeReporting'));
  if (!selectedShiftId()) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.shiftMissing'));
  if (!startTime.value || !endTime.value) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.rangeRequired'));
  validateFixedStops();
  rowOrder.value.forEach((row) => {
    if (!isDone(row)) return;
    const actual = quantityNumber(row.type === 'import' ? draftOf(row.ref.id).good_qty : manualOf(row.key)?.good_qty);
    const plan = quantityNumber(planQtyOf(row));
    const completed = quantityNumber(completedQtyOf(row));
    if (actual + completed > plan) {
      const order = row.type === 'import' ? row.ref.workOrderNo : manualOf(row.key)?.order_no || '-';
      throw new Error(translateMessage('mes.shopOrderReport.sprayReport.overPlan', { order }));
    }
  });
  const sequence = collectSequence();
  const items = collectItems();
  const manual = collectManualOrders();
  manual.forEach((m, i) => {
    if (!String(m.work_order_no || '').trim()) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.missingOrder', { row: items.length + i + 1 }));
    if (!(Number(m.standard_capacity) > 0)) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.capacity', { order: m.work_order_no }));
  });
  if (!items.length && !manual.length) throw new Error(translateMessage('mes.shopOrderReport.sprayReport.noOrders'));
  return {
    task_id: String(reportBatch.value),
    resource: selectedResource.value?.resrce || '',
    start_time: backendDateTime(startTime.value),
    end_time: backendDateTime(endTime.value),
    calc_type: defectIncluded.value === '1' ? 1 : 0,
    alloc_mode: allocMode.value === 'standard' ? 0 : 1,
    powder_change_min: Number(powderChangeMin.value) || 0,
    production_shift: selectedShiftId(),
    items,
    manual_orders: manual,
    sequence,
    employees: reportEmployees.value.map((employee) => ({
      employee_id: String(employee.employeeId),
      employee_name: employee.employeeName || '',
      on_line_time: backendDateTime(employee.onLineTime || startTime.value),
      off_line_time: backendDateTime(employee.offLineTime || endTime.value)
    })),
    shift_breaks: selectedProductionShift.value?.shiftBreaksList || []
  };
};
const persistDraft = async () => {
  const taskId = reportBatch.value;
  if (!taskId || autoSaveSuspended.value) return;
  const savedAt = new Date().toLocaleString();
  await kemfloWmsDB.set(sprayReportDraftKey(taskId), {
    taskId,
    selectedPlan: selectedPlan.value,
    filterForm: { ...filterForm },
    startTime: startTime.value,
    endTime: endTime.value,
    defectIncluded: defectIncluded.value,
    allocMode: allocMode.value,
    powderChangeMin: powderChangeMin.value,
    selectedResource: selectedResource.value,
    itemDrafts: { ...itemDrafts },
    manualOrders: manualOrders.value,
    rowOrder: rowOrder.value,
    reportEmployees: reportEmployees.value,
    savedAt,
    savedAtMs: Date.now()
  });
  draftStatus.value = translateMessage('mes.shopOrderReport.sprayReport.autoSaved', { time: savedAt });
};
const scheduleAutoSave = () => {
  if (!reportBatch.value || autoSaveSuspended.value) return;
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    persistDraft().catch((error) => {
      draftStatus.value = translateMessage('mes.shopOrderReport.sprayReport.autoSaveFailed');
      feedback.error(error);
    });
  }, 400);
};
watch([rowOrder, itemDrafts, manualOrders, reportEmployees, filterForm, startTime, endTime, defectIncluded, allocMode, powderChangeMin, selectedResource], scheduleAutoSave, { deep: true });
watch(
  selectedResource,
  (value) => {
    try {
      if (value) localStorage.setItem(resourceCacheKey, JSON.stringify(value));
      else localStorage.removeItem(resourceCacheKey);
    } catch {
      // 浏览器禁用本地存储时不影响报工操作。
    }
  },
  { deep: true }
);
watch(productionShifts, () => {
  const resolved = resolveProductionShiftOption(filterForm.shift);
  if (resolved && resolved !== filterForm.shift) filterForm.shift = resolved;
});
watch(
  () => filterForm.shift,
  (value, oldValue) => {
    try {
      if (value) localStorage.setItem(shiftCacheKey, value);
      else localStorage.removeItem(shiftCacheKey);
    } catch {
      // 浏览器禁用本地存储时不影响班别选择。
    }
    if (autoSaveSuspended.value) return;
    if (filterForm.planDate) {
      if (!startTime.value || startTime.value === defaultStartTime(filterForm.planDate, oldValue)) {
        startTime.value = defaultStartTime(filterForm.planDate, value);
      }
      if (!endTime.value || endTime.value === defaultEndTime(filterForm.planDate, oldValue)) {
        endTime.value = defaultEndTime(filterForm.planDate, value);
      }
    }
    renderRows();
  }
);
// 只允许提交本次计算对应的输入。历史排程只供查看，改动报工条件后须重新计算。
const matchesCurrentInput = (snapshot: string) => {
  if (!snapshot || autoSaveSuspended.value) return false;
  try {
    return JSON.stringify(buildReportPayload()) === snapshot;
  } catch {
    return false;
  }
};
const canSubmit = computed(() => !calculating.value && !submitting.value && matchesCurrentInput(calculatedPayload.value));
const calculate = async () => {
  if (calculating.value || submitting.value || autoSaveSuspended.value) return;
  try {
    const p = buildReportPayload();
    const snapshot = JSON.stringify(p);
    const revision = ++resultRevision;
    calculatedPayload.value = '';
    calculating.value = true;
    const result = await api.saveReport(p);
    if (revision !== resultRevision) return;
    if (!matchesCurrentInput(snapshot)) {
      feedback.warning(translateMessage('mes.shopOrderReport.sprayReport.recalculate'));
      return;
    }
    calculatedPayload.value = snapshot;
    const id = p.task_id;
    currentReportId.value = id;
    draftStatus.value = translateMessage('mes.shopOrderReport.sprayReport.calculated');
    renderResult(result);
    const s: any = result?.summary || deriveSummary(result?.rows || []);
    feedback.success(translateMessage('mes.shopOrderReport.sprayReport.scheduled', { orders: s.order_count, actual: s.actual_qty_count, planned: s.plan_qty_count, changes: s.changeover_count }));
    await nextTick();
    activeTab.value = 'result';
    resultReport.value = id;
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.shopOrderReport.sprayReport.calculationFailed'));
  } finally {
    calculating.value = false;
  }
};

const sourceRowForResult = (resultRow: any) => {
  const detailId = resultRow?.id ?? resultRow?.detail_id;
  const orderNo = String(resultRow?.work_order_no || resultRow?.shop_order || '').trim();
  if (detailId != null) {
    return rowOrder.value.find((row) => row.type === 'import' && String(row.ref?.id) === String(detailId));
  }
  const manualIndex = resultRow?.manual_index ?? resultRow?.manualIndex;
  if (manualIndex != null) {
    return rowOrder.value.filter((row) => row.type === 'manual' && isDone(row))[Number(manualIndex)];
  }
  if (!orderNo) return undefined;
  return rowOrder.value.find((row) => row.type === 'manual' && String(manualOf(row.key)?.order_no || '').trim() === orderNo);
};
// 历史结果和当前草稿相互独立，表格、甘特图均使用本次排程返回的数量和计算方式。
const resultIncludesDefects = ref(false);
const hasActualQuantity = (row: any) => Number(row.good_qty ?? row.qty_report ?? 0) > 0 || (resultIncludesDefects.value && Number(row.defect_qty ?? row.qty_scrapped ?? 0) > 0);

/** 提交成功后把本次良品累加到页面完成数量，拆分第二次报工时按剩余可报数量计算。 */
const applySubmittedCompletedQty = (rows: any[]) => {
  const addByOrder = new Map<string, number>();
  (rows || []).forEach((row: any) => {
    const orderNo = String(row?.work_order_no || row?.workOrderNo || row?.shop_order || row?.shopOrder || '').trim();
    const goodQty = Number(row?.good_qty ?? row?.qty_report ?? 0) || 0;
    if (!orderNo || goodQty <= 0) return;
    addByOrder.set(orderNo, (addByOrder.get(orderNo) || 0) + goodQty);
  });
  orders.value.forEach((order: any) => {
    const orderNo = String(order?.workOrderNo || order?.work_order_no || '').trim();
    const addQty = addByOrder.get(orderNo);
    if (!addQty || !order?.shopOrderVo) return;
    const currentQty = Number(order.shopOrderVo.qtyDone ?? order.shopOrderVo.qty_done ?? 0) || 0;
    const nextQty = currentQty + addQty;
    order.shopOrderVo.qtyDone = nextQty;
    order.shopOrderVo.qty_done = nextQty;
  });
  manualOrders.value.forEach((manual: any) => {
    const orderNo = String(manual?.order_no || manual?.work_order_no || '').trim();
    const addQty = addByOrder.get(orderNo);
    if (!addQty) return;
    manual.qty_done = (Number(manual.qty_done) || 0) + addQty;
  });
};

const submitReports = async (rows: any[]) => {
  if (submitting.value || calculating.value) return;
  if (!canSubmit.value || rows !== scheduleRows.value) {
    feedback.warning(translateMessage('mes.shopOrderReport.sprayReport.recalculate'));
    return;
  }
  if (!reportBatch.value) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectAWorkOrderPlanFirst'));
    return;
  }
  const selectedRows = (rows || []).filter((row: any) => row.kind === 'production' && Number(row.user_input) === 1);
  if (!selectedRows.length) {
    feedback.warning(translateMessage('mes.shopOrderReport.checkWorkOrdersToReport'));
    return;
  }
  const invalidRows = selectedRows.filter((row: any) => {
    const source = sourceRowForResult(row);
    return !source || !hasReportQuantity(source);
  });
  if (invalidRows.length) {
    reportValidationActive.value = true;
    activeTab.value = 'report';
    const invalid = invalidRows[0];
    const order = invalid.work_order_no || invalid.shop_order || '-';
    feedback.warning(defectIncluded.value === '1' ? translateMessage('mes.shopOrderReport.sprayReport.actualRequired', { order }) : translateMessage('mes.shopOrderReport.sprayReport.goodRequired', { order }));
    return;
  }
  const productionShift = selectedShiftId();
  if (!productionShift) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectShiftBeforeReporting'));
    return;
  }
  const reportQtyByOrder = new Map<string, { reportQty: number; completedQty: number; planQty: number }>();
  for (const row of selectedRows) {
    const source = sourceRowForResult(row);
    const orderNo = String(row.work_order_no || row.shop_order || source?.ref?.workOrderNo || manualOf(source?.key)?.order_no || '').trim();
    if (!orderNo || !source) continue;
    const current = reportQtyByOrder.get(orderNo) || {
      reportQty: 0,
      completedQty: quantityNumber(completedQtyOf(source)),
      planQty: quantityNumber(planQtyOf(source))
    };
    current.reportQty += quantityNumber(row.good_qty ?? row.qty_report ?? 0);
    reportQtyByOrder.set(orderNo, current);
  }
  const overPlanOrder = [...reportQtyByOrder.entries()].find(([, qty]) => qty.reportQty + qty.completedQty > qty.planQty);
  if (overPlanOrder) {
    feedback.warning(translateMessage('mes.shopOrderReport.sprayReport.overPlan', { order: overPlanOrder[0] }));
    return;
  }
  submitting.value = true;
  try {
    const taskId = String(reportBatch.value);
    // 服务端依前后工单归属换粉记录，必须保留时间线顺序。
    const submitRows = rows
      .filter((row) => row.kind === 'changeover' || row.kind === 'preparation' || Number(row.user_input) === 1)
      .map((row: any) => {
        const { reportResult, report_result, ...submitRow } = row;
        return { ...submitRow, productionShift };
      });
    await api.submitReports({
      // 任务 ID 是 bigint，必须按字符串传递，禁止转换为 Number 丢失精度。
      task_id: taskId,
      resource: selectedResource.value?.resrce || selectedResource.value?.resource || '',
      production_shift: productionShift,
      rows: submitRows
    });
    calculatedPayload.value = '';
    feedback.success(translateMessage('mes.shopOrderReport.sprayReport.submitted', { count: selectedRows.length }));
    if (String(reportBatch.value) === taskId) {
      applySubmittedCompletedQty(selectedRows);
      await refreshAfterAction();
    }
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.shopOrderReport.sprayReport.submitFailed'));
  } finally {
    submitting.value = false;
  }
};

const submittedReports = ref<any[]>([]);
const abnormalRecords = ref<any[]>([]);
const recordsLoading = ref(false);
const selectedAbnormalIds = ref<string[]>([]);
const abnormalActionLoading = ref(false);

const abnormalIdOf = (row: any) => String(row?.id ?? '');
const selectedAbnormalCount = computed(() => selectedAbnormalIds.value.length);
const isAbnormalSelected = (row: any) => selectedAbnormalIds.value.includes(abnormalIdOf(row));
const isAllAbnormalSelected = computed(() => abnormalRecords.value.length > 0 && abnormalRecords.value.every((row: any) => isAbnormalSelected(row)));
const isAbnormalIndeterminate = computed(() => selectedAbnormalCount.value > 0 && selectedAbnormalCount.value < abnormalRecords.value.length);

const clearAbnormalSelection = () => {
  selectedAbnormalIds.value = [];
};

const toggleAbnormalSelect = (row: any, checked: boolean) => {
  const id = abnormalIdOf(row);
  if (!id) return;
  const next = new Set(selectedAbnormalIds.value);
  if (checked) next.add(id);
  else next.delete(id);
  selectedAbnormalIds.value = [...next];
};

const toggleAllAbnormalSelect = (checked: boolean) => {
  selectedAbnormalIds.value = checked ? abnormalRecords.value.map((row: any) => abnormalIdOf(row)).filter(Boolean) : [];
};

const deleteSelectedAbnormalRecords = async () => {
  if (!reportBatch.value) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectAWorkOrderPlanFirst'));
    return;
  }
  if (!selectedAbnormalIds.value.length) {
    feedback.warning(translateMessage('mes.shopOrderReport.checkExceptionRecordsToDelete'));
    return;
  }
  try {
    await ElMessageBox.confirm(`${translateMessage('mes.auto.areYouSureYou_92b47a')} ${selectedAbnormalIds.value.length} ${translateMessage('mes.auto.exceptionRegistrationRecords_9eb7e0')}`, translateMessage('common.message.prompt'), { type: 'warning' });
  } catch {
    return;
  }
  abnormalActionLoading.value = true;
  try {
    await api.deleteAbnormalRecords(reportBatch.value, selectedAbnormalIds.value);
    feedback.success(translateMessage('common.message.deleted'));
    await refreshAfterAction();
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToDeleteException_8e8f65'));
  } finally {
    abnormalActionLoading.value = false;
  }
};

const listOf = (data: any) => (Array.isArray(data) ? data : Array.isArray(data?.rows) ? data.rows : Array.isArray(data?.list) ? data.list : []);

/** 将 BO 行号还原为展示编号，例如 ShopOrderBO:CN00,xxx-10 -> xxx-10。 */
const displayBoValue = (value: any) => {
  const text = String(value || '').trim();
  if (!text) return '';
  const comma = text.lastIndexOf(',');
  return comma >= 0 ? text.slice(comma + 1) : text;
};

const reportActionLoading = ref(false);
const selectedReportIds = ref<string[]>([]);
const reportStatusFilter = ref<number | 'all'>('all');
const REPORT_STATUS_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, -1];

const reportStatusOf = (row: any) => Number(row?.status);
const reportIdOf = (row: any) => String(row?.id ?? '');

const submittedReportGroups = computed(() => {
  const buckets = new Map<number, any[]>();
  (submittedReports.value || []).forEach((row: any) => {
    const status = reportStatusOf(row);
    if (!buckets.has(status)) buckets.set(status, []);
    buckets.get(status)!.push(row);
  });
  return [...buckets.keys()]
    .sort((left, right) => {
      const leftIndex = REPORT_STATUS_ORDER.indexOf(left);
      const rightIndex = REPORT_STATUS_ORDER.indexOf(right);
      return (leftIndex < 0 ? 99 : leftIndex) - (rightIndex < 0 ? 99 : rightIndex);
    })
    .map((status) => ({ status, rows: buckets.get(status) || [] }));
});

const visibleReportGroups = computed(() => {
  if (reportStatusFilter.value === 'all') return submittedReportGroups.value;
  return submittedReportGroups.value.filter((group) => group.status === reportStatusFilter.value);
});

const selectedReportsOf = (status: number) => {
  const selected = new Set(selectedReportIds.value);
  return (submittedReports.value || []).filter((row: any) => reportStatusOf(row) === status && selected.has(reportIdOf(row)));
};

const selectedReportCount = computed(() => selectedReportIds.value.length);

const selectedReportActionStatus = computed(() => {
  if (selectedReportIds.value.length) {
    const selected = (submittedReports.value || []).find((row: any) => reportIdOf(row) === selectedReportIds.value[0]);
    return selected ? reportStatusOf(selected) : null;
  }
  return reportStatusFilter.value === 'all' ? null : reportStatusFilter.value;
});

const selectedReportActionRow = computed(() => (selectedReportActionStatus.value == null ? null : { status: selectedReportActionStatus.value }));

const isReportSelected = (row: any) => selectedReportIds.value.includes(reportIdOf(row));

const canSelectReport = (row: any) => Boolean(playActionLabel(row) || replayActionLabel(row));

const isReportGroupAllSelected = (group: any) => {
  const rows = (group?.rows || []).filter((row: any) => canSelectReport(row));
  return rows.length > 0 && rows.every((row: any) => isReportSelected(row));
};

const isReportGroupIndeterminate = (group: any) => {
  const rows = (group?.rows || []).filter((row: any) => canSelectReport(row));
  const selectedCount = rows.filter((row: any) => isReportSelected(row)).length;
  return selectedCount > 0 && selectedCount < rows.length;
};

const toggleReportSelect = (row: any, checked: boolean) => {
  const id = reportIdOf(row);
  if (!id || !canSelectReport(row)) return;
  const next = new Set(selectedReportIds.value);
  if (checked) {
    const currentStatus = selectedReportIds.value.length ? reportStatusOf((submittedReports.value || []).find((item: any) => reportIdOf(item) === selectedReportIds.value[0])) : reportStatusOf(row);
    if (selectedReportIds.value.length && currentStatus !== reportStatusOf(row)) {
      next.clear();
    }
    next.add(id);
  } else {
    next.delete(id);
  }
  selectedReportIds.value = [...next];
};

const toggleReportGroupSelect = (group: any, checked: boolean) => {
  const rows = (group?.rows || []).filter((row: any) => canSelectReport(row));
  if (!rows.length) return;
  if (!checked) {
    const ids = new Set(rows.map((row: any) => reportIdOf(row)));
    selectedReportIds.value = selectedReportIds.value.filter((id) => !ids.has(id));
    return;
  }
  selectedReportIds.value = rows.map((row: any) => reportIdOf(row)).filter(Boolean);
};

const clearReportSelection = () => {
  selectedReportIds.value = [];
};

const selectReportStatusFilter = (status: number | 'all') => {
  reportStatusFilter.value = status;
  clearReportSelection();
};

/** 正向操作按钮：完工登记 / 重新报工 / 重新取消SAP报工。 */
const playActionLabel = (row: any) => {
  const status = reportStatusOf(row);
  if (status === 0) return translateMessage('mes.lineLeader.recordCompletion');
  if (status === 4 || status === 7) return translateMessage('mes.lineLeader.resubmitReport');
  if (status === 8) return translateMessage('mes.lineLeader.retrySapReportCancellation');
  return '';
};

/** 回退操作按钮：删除开工 / 取消SAP报工 / 恢复报工。 */
const replayActionLabel = (row: any) => {
  const status = reportStatusOf(row);
  if (status === 0) return translateMessage('mes.shopOrderReport.sprayReport.deleteStart');
  if (status === 1 || status === 4 || status === 7) return translateMessage('mes.shopOrderReport.sprayReport.deleteStart');
  if (status === 3) return translateMessage('mes.lineLeader.cancelSapReport');
  if (status === 8) return translateMessage('mes.lineLeader.restoreReport');
  return '';
};

const playConfirmText = (row: any) => {
  const status = reportStatusOf(row);
  if (status === 0) return translateMessage('mes.shopOrderReport.sprayReport.confirmRecordCompletion');
  if (status === 4 || status === 7) return translateMessage('mes.shopOrderReport.sprayReport.confirmResubmitReport');
  if (status === 8) return translateMessage('mes.lineLeader.retryCancellingSapProductionReport');
  return translateMessage('mes.lineLeader.confirm');
};

const replayConfirmText = (row: any) => {
  const status = reportStatusOf(row);
  if (status === 0) return translateMessage('mes.shopOrderReport.sprayReport.deleteStartConfirm');
  if (status === 1 || status === 4 || status === 7) return translateMessage('mes.shopOrderReport.sprayReport.deleteStartConfirm');
  if (status === 3) return translateMessage('mes.lineLeader.cancel');
  if (status === 8) return translateMessage('mes.lineLeader.restore');
  return translateMessage('mes.lineLeader.confirm');
};

/** 取消完工删除报工后，把该笔良品从页面完成数量中扣回。 */
const applyCancelledCompletedQty = (row: any, previousStatus: number, nextStatus: number) => {
  if (nextStatus !== -1 || ![1, 2, 3, 4, 5, 6, 7, 8].includes(previousStatus)) return;
  const orderNo = String(row?.shopOrder || row?.shop_order || '').trim();
  const goodQty = Number(row?.qtyReport ?? row?.qty_report ?? 0) || 0;
  if (!orderNo || goodQty <= 0) return;
  orders.value.forEach((order: any) => {
    const currentNo = String(order?.workOrderNo || order?.work_order_no || '').trim();
    if (currentNo !== orderNo || !order?.shopOrderVo) return;
    const currentQty = Number(order.shopOrderVo.qtyDone ?? order.shopOrderVo.qty_done ?? 0) || 0;
    const nextQty = Math.max(0, currentQty - goodQty);
    order.shopOrderVo.qtyDone = nextQty;
    order.shopOrderVo.qty_done = nextQty;
  });
  manualOrders.value.forEach((manual: any) => {
    const currentNo = String(manual?.order_no || manual?.work_order_no || '').trim();
    if (currentNo !== orderNo) return;
    manual.qty_done = Math.max(0, (Number(manual.qty_done) || 0) - goodQty);
  });
};

const runReportAction = async (row: any, action: 'play' | 'replay') => {
  if (!reportBatch.value || !row?.id) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectAWorkOrderPlanAndReport'));
    return;
  }
  const confirmText = action === 'play' ? playConfirmText(row) : replayConfirmText(row);
  try {
    await ElMessageBox.confirm(confirmText, translateMessage('common.message.prompt'), { type: 'warning' });
  } catch {
    return;
  }
  reportActionLoading.value = true;
  const previousStatus = reportStatusOf(row);
  try {
    const updated = action === 'play' ? await api.playShopOrderReport(reportBatch.value, row.id) : await api.replayShopOrderReport(reportBatch.value, row.id);
    if (action === 'replay') {
      applyCancelledCompletedQty(row, previousStatus, Number(updated?.status));
    } else if (previousStatus === 0) {
      applySubmittedCompletedQty([{ shop_order: row.shopOrder, good_qty: row.qtyReport }]);
    }
    feedback.success(translateMessage('common.message.success'));
    await refreshAfterAction();
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('common.message.failed'));
  } finally {
    reportActionLoading.value = false;
  }
};

const playShopOrderReport = (row: any) => runReportAction(row, 'play');
const replayShopOrderReport = (row: any) => runReportAction(row, 'replay');

const batchConfirmText = (rows: any[], action: 'play' | 'replay') => {
  const first = rows[0];
  const actionLabel = action === 'play' ? playActionLabel(first) : replayActionLabel(first);
  return translateMessage('mes.shopOrderReport.sprayReport.confirmBatchAction', { count: rows.length, action: actionLabel });
};

/** 相同状态的报工按当前操作逐条提交，全部完成后再刷新明细。 */
const runBatchReportAction = async (status: number, action: 'play' | 'replay') => {
  if (!reportBatch.value) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectAWorkOrderPlanFirst'));
    return;
  }
  const rows = selectedReportsOf(status).filter((row: any) => (action === 'play' ? playActionLabel(row) : replayActionLabel(row)));
  if (!rows.length) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectEligibleReportsWithTheSameStatus'));
    return;
  }
  try {
    await ElMessageBox.confirm(batchConfirmText(rows, action), translateMessage('common.message.prompt'), { type: 'warning' });
  } catch {
    return;
  }
  reportActionLoading.value = true;
  let successCount = 0;
  const failedMessages: string[] = [];
  try {
    for (const row of rows) {
      const previousStatus = reportStatusOf(row);
      try {
        const updated = action === 'play' ? await api.playShopOrderReport(reportBatch.value, row.id) : await api.replayShopOrderReport(reportBatch.value, row.id);
        if (action === 'replay') {
          applyCancelledCompletedQty(row, previousStatus, Number(updated?.status));
        } else if (previousStatus === 0) {
          applySubmittedCompletedQty([{ shop_order: row.shopOrder, good_qty: row.qtyReport }]);
        }
        successCount += 1;
      } catch (e: any) {
        failedMessages.push(
          translateMessage('mes.shopOrderReport.sprayReport.actionFailedItem', {
            item: row.shopOrder || row.id,
            message: e?.msg || e?.message || translateMessage('common.message.failed')
          })
        );
      }
    }
    if (!failedMessages.length) {
      feedback.success(translateMessage('mes.shopOrderReport.sprayReport.batchCompleted', { count: successCount }));
    } else {
      feedback.warning([translateMessage('mes.shopOrderReport.sprayReport.batchSummary', { success: successCount, failed: failedMessages.length }), ...failedMessages].join('\n'));
    }
    await refreshAfterAction();
  } finally {
    reportActionLoading.value = false;
  }
};

const refreshAfterAction = () => loadTaskRecords(notice.value?.text);

const batchPlayShopOrderReport = (status: number) => runBatchReportAction(status, 'play');
const batchReplayShopOrderReport = (status: number) => runBatchReportAction(status, 'replay');

/** 按当前工单计划 taskId 查询已提交报工明细和异常登记记录。 */
const loadTaskRecords = async (actionMessage = '') => {
  const taskId = reportBatch.value;
  if (!taskId) {
    submittedReports.value = [];
    abnormalRecords.value = [];
    clearReportSelection();
    clearAbnormalSelection();
    return;
  }
  recordsLoading.value = true;
  try {
    const [reports, abnormals] = await Promise.all([api.listShopOrderReports(taskId), api.listAbnormalRecords(taskId)]);
    submittedReports.value = listOf(reports);
    abnormalRecords.value = listOf(abnormals);
    clearReportSelection();
    clearAbnormalSelection();
    if (reportStatusFilter.value !== 'all' && !submittedReportGroups.value.some((group) => group.status === reportStatusFilter.value)) {
      reportStatusFilter.value = 'all';
    }
  } catch (e: any) {
    submittedReports.value = [];
    abnormalRecords.value = [];
    clearReportSelection();
    clearAbnormalSelection();
    feedback.error([actionMessage, e?.msg || e?.message || translateMessage('mes.shopOrderReport.sprayReport.loadReportDetailsFailed')].filter(Boolean).join('\n'));
  } finally {
    recordsLoading.value = false;
  }
};

/* ------------------------- 结果 ------------------------- */
const resultReports = ref<any[]>([]);
const resultReport = ref<any>('');
const scheduleRows = ref<any[]>([]);
const employeeSchedules = ref<any[]>([]);
const scheduleSummary = ref<any>(null);
const taskNameOf = (task: any, fallback: any) => task?.name || task?.taskName || task?.task_name || task?.batchName || fallback;
const loadResultReports = async () => {
  if (calculating.value && !calculatedPayload.value) return;
  const revision = resultRevision;
  try {
    const list = await api.listBatches();
    const opts: any[] = [];
    const currentId = resultReport.value;
    if (currentId && scheduleRows.value.length) {
      let currentTask = (list || []).find((x: any) => String(x.id) === String(currentId));
      if (!taskNameOf(currentTask, '')) {
        try {
          const currentDetail = await api.getReport(currentId);
          currentTask = currentDetail?.task || currentTask;
        } catch (e) {
          // 当前报表详情查询失败时仍保留任务选项
        }
      }
      opts.push({ id: currentId, label: taskNameOf(currentTask, translateMessage('mes.shopOrderReport.sprayReport.taskFallback', { id: currentId })) });
    }
    await Promise.all(
      (list || []).map(async (b: any) => {
        if (currentId && String(b.id) === String(currentId)) return;
        try {
          const detail = await api.getReport(b.id);
          if (!detail?.rows?.length) return;
          opts.push({
            id: b.id,
            label: taskNameOf(detail.task, taskNameOf(b, translateMessage('mes.shopOrderReport.sprayReport.taskFallback', { id: b.id })))
          });
        } catch (e) {
          // 忽略单个任务查询失败
        }
      })
    );
    opts.sort((a, b) => Number(b.id) - Number(a.id));
    if (revision !== resultRevision) return;
    resultReports.value = opts;
    if (currentId && opts.some((o) => String(o.id) === String(currentId))) {
      resultReport.value = currentId;
    } else if (opts.length) {
      resultReport.value = opts[0].id;
      await loadSchedule(opts[0].id);
    } else {
      resultReport.value = '';
      scheduleRows.value = [];
      employeeSchedules.value = [];
      scheduleSummary.value = null;
    }
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToLoadSchedule_deb722'));
  }
};
const loadSchedule = async (id: any) => {
  if (!id) return;
  calculatedPayload.value = '';
  const revision = ++resultRevision;
  renderResult(null);
  try {
    currentReportId.value = id;
    const d = await api.getReport(id);
    if (revision !== resultRevision) return;
    if (d?.rows?.length) renderResult({ rows: d.rows, summary: d.summary, employee_schedules: d.employee_schedules || [] });
    else {
      scheduleRows.value = [];
      employeeSchedules.value = [];
      scheduleSummary.value = null;
    }
  } catch (e: any) {
    feedback.error(e?.msg || e?.message || translateMessage('mes.auto.failedToLoadSchedule_a883c2'));
  }
};
const toTime = (v: any) => new Date(String(v || '').replace(' ', 'T')).getTime();
const deriveSummary = (rows: any[]) => {
  const prod = rows.filter((r) => r.kind === 'production');
  const chg = rows.filter((r) => r.kind === 'changeover');
  const preparationHours = rows.reduce((s, r) => s + (r.kind === 'preparation' ? Number(r.actual_time || 0) : 0), 0);
  const th = prod.reduce((s, r) => s + Number(r.theory_time || 0), 0);
  const ah = prod.reduce((s, r) => s + Number(r.actual_time || 0), 0);
  const ch = chg.reduce((s, r) => s + Number(r.actual_time || 0), 0);
  const elapsed = rows.length ? (toTime(rows[rows.length - 1].end_time) - toTime(rows[0].start_time)) / 3600000 : 0;
  const actualCount = prod.filter((r) => Number(r.user_input) === 1).length;
  return {
    order_count: prod.length,
    actual_qty_count: actualCount,
    plan_qty_count: prod.length - actualCount,
    changeover_count: chg.length,
    window_time: +(elapsed - ch - preparationHours).toFixed(2),
    theory_time: +th.toFixed(4),
    actual_time: +ah.toFixed(4),
    changeover_time: +ch.toFixed(4),
    total_elapsed_time: +elapsed.toFixed(4),
    person_time: prod.reduce((sum, row) => sum + Number(row.person_time || 0), 0),
    oee: overallSprayOee(prod)
  };
};
const renderResult = (result: any) => {
  const resultCalcType = result?.calc_type ?? result?.calcType ?? result?.rows?.[0]?.calc_type;
  resultIncludesDefects.value = Number(resultCalcType) === 1;
  scheduleRows.value = result?.rows || [];
  employeeSchedules.value = result?.employee_schedules || [];
  scheduleSummary.value = result?.summary || deriveSummary(scheduleRows.value);
};
const statCards = computed(() => {
  const s = scheduleSummary.value;
  if (!s) return [];
  return [
    { cls: 'blue', label: translateMessage('mes.shopOrderReport.totalOrders'), value: s.order_count, unit: '' },
    { cls: 'orange', label: translateMessage('mes.shopOrderReport.powderChanges'), value: s.changeover_count, unit: '' },
    { cls: '', label: translateMessage('mes.shopOrderReport.timeWindow'), value: (Number(s.window_time || 0) * 60).toFixed(2), unit: translateMessage('mes.shopOrderReport.sprayReport.minute') },
    { cls: '', label: translateMessage('mes.common.theoreticalTime'), value: (Number(s.theory_time || 0) * 60).toFixed(2), unit: translateMessage('mes.shopOrderReport.sprayReport.minute') },
    { cls: 'blue', label: translateMessage('mes.shopOrderReport.allocatedTime'), value: (Number(s.actual_time || 0) * 60).toFixed(2), unit: translateMessage('mes.shopOrderReport.sprayReport.minute') },
    { cls: 'blue', label: translateMessage('mes.shopOrderReport.sprayReport.labor'), value: Number(s.person_time || 0).toFixed(2), unit: translateMessage('mes.shopOrderReport.sprayReport.minute') },
    { cls: 'green', label: translateMessage('mes.shopOrderReport.overallOee'), value: (Number(s.oee || 0) * 100).toFixed(2), unit: '%' }
  ];
});
const ganttModel = computed(() => {
  const rows = scheduleRows.value;
  if (!rows.length) return null;
  const t0 = toTime(rows[0].start_time);
  const t1 = toTime(rows[rows.length - 1].end_time);
  const span = t1 - t0 || 1;
  const ticks = 6;
  const p = (n: number) => String(n).padStart(2, '0');
  const axis = Array.from({ length: ticks + 1 }, (_, i) => {
    const d = new Date(t0 + (span * i) / ticks);
    return { label: `${p(d.getHours())}:${p(d.getMinutes())}`, pos: +((i / ticks) * 100).toFixed(2) };
  });
  const bars = rows.map((r) => {
    const a = toTime(r.start_time);
    const b = toTime(r.end_time);
    const left = +(((a - t0) / span) * 100).toFixed(2);
    const width = +Math.max(((b - a) / span) * 100, 0.3).toFixed(2);
    const change = r.kind === 'changeover' || r.kind === 'preparation';
    const changeName = translateMessage(r.kind === 'preparation' ? 'mes.shopOrderReport.preparation' : 'mes.shopOrderReport.powderChange');
    const label = change ? changeName : r.work_order_no;
    const goodQty = Number(r.good_qty ?? r.qty_report ?? 0);
    const defectQty = Number(r.defect_qty ?? r.qty_scrapped ?? 0);
    const hasActualInput = hasActualQuantity(r);
    const scheduleQty = Number(r.actual_qty || 0);
    const goodText = translateMessage('report.mesReportHRDifferenceData.goodUnits') + ' ' + goodQty;
    const quantityText = resultIncludesDefects.value ? goodText + ' + ' + translateMessage('common.label.defects') + ' ' + defectQty : goodText;
    const scheduleText = translateMessage('mes.shopOrderReport.plannedProductionQuantity') + ' ' + scheduleQty;
    const displayLabel = change ? label : [label, hasActualInput && quantityText, scheduleText].filter(Boolean).join(' · ');
    const actualMinutes = Number(r.actual_time || 0) * 60;
    const time = String(r.start_time || '').slice(11, 16) + '-' + String(r.end_time || '').slice(11, 16);
    const title = displayLabel + ' ' + time + ' (' + actualMinutes.toFixed(2) + ' ' + translateMessage('mes.shopOrderReport.sprayReport.minute') + ')';
    const cls = change ? 'change' : hasActualInput ? 'prod-actual' : scheduleQty > 0 ? 'prod-schedule' : 'prod-plan';
    return {
      seq: r.seq,
      rowLabel: displayLabel,
      barLabel: '',
      title,
      left,
      width,
      cls
    };
  });
  return { ticks: axis, rows: bars };
});
const exportResult = async () => {
  if (!currentReportId.value) return feedback.warning(translateMessage('mes.shopOrderReport.calculateTheScheduleFirst'));
  try {
    const blob = await api.exportReport(currentReportId.value);
    if (!blobValidate(blob) || String(blob?.type || '').includes('json')) {
      const text = await blob.text();
      const error = JSON.parse(text);
      throw new Error(error?.msg || error?.message || translateMessage('common.request.downloadFailed'));
    }
    FileSaver.saveAs(blob, `schedule_${currentReportId.value}.xlsx`);
  } catch (error: any) {
    feedback.error(error?.msg || error?.message || translateMessage('common.request.downloadFailed'));
  }
};

const onTabChange = (name: string) => {
  if (name === 'report' && !reportLoaded.value) loadBatchesToSelect();
  if (name === 'result') loadResultReports();
};

const sprayScheduleState = {
  feedback,
  batches,
  reportBatch,
  goReport,
  loadBatches,
  selectedBatchLabel,
  selectedResource,
  filters,
  filterForm,
  shiftOptions,
  startTime,
  endTime,
  defectIncluded,
  allocMode,
  powderChangeMin,
  refreshReport,
  windowHintText,
  orderCountLabel,
  footStatsHtml,
  rowOrder,
  reportEmployees,
  addReportEmployees,
  removeReportEmployee,
  reportValidationActive,
  resultIncludesDefects,
  calculatedPayload,
  hasActualQuantity,
  rowClasses,
  onRowDragStart,
  onRowDragOver,
  onRowDrop,
  onRowDragEnd,
  fillGoodFromPlan,
  fillGoodFromProduction,
  draftOf,
  productionQtyOf,
  planQtyOf,
  reportableQtyOf,
  capacityOf,
  standardPersonNumberOf,
  isDone,
  onDoneChange,
  manualOf,
  manualTheory,
  previewCalc,
  removeRow,
  addManualOrder,
  addPreparation,
  addChangeover,
  qtyAllPlan,
  qtyClear,
  draftStatus,
  hasLocalDraft,
  loadCachedDraft,
  calculating,
  submitting,
  calculate,
  submitReports,
  canSubmit,
  chooseBatch,
  resultReport,
  loadSchedule,
  resultReports,
  loadResultReports,
  exportResult,
  statCards,
  ganttModel,
  scheduleRows,
  employeeSchedules,
  submittedReports,
  submittedReportGroups,
  visibleReportGroups,
  reportStatusFilter,
  selectedReportIds,
  selectedReportsOf,
  selectedReportCount,
  selectedReportActionStatus,
  selectedReportActionRow,
  isReportSelected,
  canSelectReport,
  isReportGroupAllSelected,
  isReportGroupIndeterminate,
  toggleReportSelect,
  toggleReportGroupSelect,
  selectReportStatusFilter,
  abnormalRecords,
  selectedAbnormalIds,
  selectedAbnormalCount,
  isAbnormalSelected,
  isAllAbnormalSelected,
  isAbnormalIndeterminate,
  toggleAbnormalSelect,
  toggleAllAbnormalSelect,
  abnormalActionLoading,
  deleteSelectedAbnormalRecords,
  recordsLoading,
  loadTaskRecords,
  displayBoValue,
  reportActionLoading,
  playActionLabel,
  replayActionLabel,
  playShopOrderReport,
  replayShopOrderReport,
  batchPlayShopOrderReport,
  batchReplayShopOrderReport
};
provide(SPRAY_SCHEDULE_CONTEXT, sprayScheduleState);

onMounted(async () => {
  await cleanupExpiredSprayReportDrafts();
  await loadProductionShifts();
  startTime.value = fmtDateTimeLocal(new Date());
  endTime.value = fmtDateTimeLocal(new Date(Date.now() + 11.5 * 3600000));
  await loadBatchesToSelect();
});
</script>

<style>
.spray-page .spray-feedback {
  position: sticky;
  top: 0;
  z-index: 10;
}

.spray-page {
  background: #f4f6fa;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.5;
}

.spray-tabs :deep(.el-tabs__header) {
  margin-bottom: 16px;
}

.spray-tabs :deep(.el-tabs__nav-wrap) {
  padding-left: 16px;
}

.spray-tabs :deep(.el-tabs__item) {
  font-weight: 600;
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page-head h1 {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.head-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 18px;
}

.card {
  background: #fff;
  border: 1px solid #e5e9f0;
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
}

.report-condition-card {
  padding: 20px 22px 8px;
  background: linear-gradient(180deg, #f8fbff 0%, #fff 44%);
}

.condition-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #e8eef7;
}

.condition-title {
  color: #153b67;
  font-size: 18px;
  font-weight: 700;
}

.condition-subtitle {
  margin-top: 4px;
  color: #8a9bb0;
  font-size: 12px;
}

.condition-required,
.form-row label i {
  color: #f04438;
  font-style: normal;
}

.condition-required {
  color: #64748b;
  font-size: 12px;
}

.card-title {
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 18px;
}

.card-title.title-row {
  justify-content: space-between;
}

.muted {
  color: #6b7280;
  font-weight: 400;
  font-size: 12px;
}

.tip {
  font-size: 11px;
  margin-right: 4px;
}

.empty {
  color: #6b7280;
  text-align: center;
  padding: 40px 10px;
  font-size: 13px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.form-row label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}

.upload-zone :deep(.el-upload) {
  display: block;
}

.upload-zone :deep(.el-upload-dragger) {
  border: 2px dashed #cbd5e1;
  border-radius: 10px;
  padding: 28px 20px;
  background: #fafcff;
  width: 100%;
}

.upload-zone :deep(.el-upload-dragger:hover) {
  border-color: #2563eb;
  background: #eff4ff;
}

.upload-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 12px;
  background: #eff4ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 26px;
  font-weight: 700;
}

.upload-main {
  font-weight: 600;
  font-size: 14px;
}

.upload-hint {
  color: #6b7280;
  font-size: 12px;
  margin-top: 6px;
}

.preview-box {
  margin-top: 18px;
}

.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.preview-title {
  font-weight: 600;
  font-size: 13px;
}

.mini-select {
  width: 360px;
  min-width: 280px;
  max-width: 42vw;
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}

.table-scroll {
  overflow: auto;
  max-height: 460px;
  border: 1px solid #e5e9f0;
  border-radius: 8px;
}

.preview-table {
  max-height: 300px;
}

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 12px;
  white-space: nowrap;
}

th {
  position: sticky;
  top: 0;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e9f0;
  z-index: 2;
}

td {
  padding: 8px 12px;
  border-bottom: 1px solid #f1f5f9;
}

tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: #f8fbff;
}

.batch-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 560px;
  overflow: auto;
}

.batch-item {
  border: 1px solid #e5e9f0;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-item:hover {
  border-color: #bfdbfe;
  background: #fafcff;
}

.batch-check {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #eff4ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 18px;
}

.batch-info {
  flex: 1;
  min-width: 0;
}

.batch-info b {
  font-size: 13px;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-info span {
  font-size: 11px;
  color: #6b7280;
}

.batch-actions,
.mini-actions {
  display: flex;
  gap: 6px;
  align-items: center;
}

.spray-page .report-condition-card {
  container-type: inline-size;
}

.spray-page .filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 18px;
}

.spray-page .schedule-options {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.spray-page .filter-grid .form-row {
  min-width: 0;
  justify-content: flex-end;
}

.spray-page .schedule-options .el-date-editor.el-input {
  width: 100%;
}

@container (min-width: 1640px) {
  .spray-page .report-filters {
    display: grid;
    grid-template-columns:
      minmax(150px, 0.8fr) minmax(240px, 1.45fr) minmax(270px, 1.6fr)
      repeat(2, clamp(210px, 12cqi, 280px)) clamp(155px, 8cqi, 200px) clamp(260px, 14cqi, 340px);
    column-gap: 18px;
    max-width: 2480px;
  }

  .spray-page .report-filters .filter-grid {
    display: contents;
  }
}

@container (max-width: 1020px) {
  .spray-page .schedule-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (max-width: 640px) {
  .spray-page .filter-grid {
    grid-template-columns: 1fr;
  }
}

.spray-page .filter-grid .defect-switch {
  align-self: flex-start;
  width: fit-content;
  height: 20px;
  margin-block: 6px;
}

.spray-page .filter-grid .allocation-mode {
  width: 100%;
  --el-segmented-item-selected-bg-color: var(--el-color-primary);
  --el-segmented-item-selected-color: var(--el-color-white);
}

.calc-hint {
  margin-top: 6px;
  padding: 10px 14px;
  background: #eff4ff;
  border-radius: 8px;
  color: #1e40af;
  font-size: 12px;
  font-weight: 600;
}

.report-table td {
  padding: 6px 10px;
}

.report-condition-card .title-row {
  padding: 12px 14px;
  border: 1px solid #e2eaf5;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(90deg, #f7fbff 0%, #fff 72%);
  margin-bottom: 0;
}

.report-condition-card .title-row > span:first-child {
  color: #123b68;
  font-size: 16px;
  font-weight: 700;
}

.report-condition-card > .table-scroll {
  border-top: 0;
  border-radius: 0 0 10px 10px;
  box-shadow: inset 0 1px 0 rgba(226, 234, 245, 0.5);
}

.report-condition-card .report-table thead th {
  height: 42px;
  background: linear-gradient(180deg, #f7faff 0%, #edf4fc 100%);
  color: #385a7c;
  font-weight: 700;
}

.report-condition-card .report-table tbody tr {
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease;
}

.report-condition-card .report-table tbody tr:hover {
  background: #f3f8ff;
  box-shadow: inset 3px 0 0 #60a5fa;
}

.report-table :deep(.el-input__wrapper),
.report-table :deep(.el-input-number) {
  width: 100%;
}

.report-table .good-qty :deep(.el-input__inner) {
  background: #fff;
}

.report-table .good-qty.user-input :deep(.el-input__inner) {
  background: #eafaf0;
  border-color: #86efac;
  color: #166534;
  font-weight: 600;
}

.plan-qty-cell {
  cursor: copy;
  user-select: none;
}

.plan-qty-cell:hover {
  background: #eff4ff;
  color: #2563eb;
}

.product-cell {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.change-note-cell {
  min-width: 320px;
  max-width: 360px;
}

.change-note-input {
  width: 100%;
}

.calc-cell {
  white-space: nowrap;
  min-width: 150px;
}

.calc-cell :deep(.el-checkbox) {
  margin-right: 6px;
  height: 15px;
}

.calc-cell :deep(.el-checkbox__inner) {
  width: 15px;
  height: 15px;
}

.qty-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  margin-right: 4px;
}

.qty-tag.actual {
  background: #eafaf0;
  color: #16a34a;
}

.qty-tag.plan {
  background: #f1f5f9;
  color: #64748b;
}

.calc-value {
  font-size: 11px;
  font-weight: 600;
  margin-right: 4px;
}

.calc-value.actual {
  color: #16a34a;
}

.calc-value.plan {
  color: #64748b;
}

.tag {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
}

.tag-import {
  background: #f1f5f9;
  color: #64748b;
}

.tag-manual {
  background: #fff3e0;
  color: #c2410c;
}

.tag-change {
  background: #fef3c7;
  color: #b45309;
  font-weight: 700;
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
}

.badge-blue {
  background: #eff4ff;
  color: #2563eb;
}

.badge-green {
  background: #eafaf0;
  color: #16a34a;
}

.badge-orange {
  background: #fff4e8;
  color: #ea580c;
}

.manual-row {
  background: #fffbf0;
}

.manual-row td {
  border-bottom-color: #fce7c8;
}

.change-row {
  background: #fffbeb;
}

.change-row td {
  border-bottom-color: #fde68a;
  color: #92400e;
}

.report-missing td {
  background: #fff1f2 !important;
  border-bottom-color: #fecdd3 !important;
  color: #b42318 !important;
}

.report-missing .good-qty,
.report-missing .defect-cell {
  --el-input-bg-color: #fff1f2;
  --el-input-border-color: #fda4af;
}

.change-time-cell {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.change-time-cell :deep(.el-input-number) {
  width: 80px;
}

.new-order-input :deep(.el-input__inner) {
  height: 28px;
  font-size: 12px;
}

.drag-handle {
  color: #94a3b8;
  font-size: 16px;
  cursor: grab;
  margin-right: 6px;
  user-select: none;
}

.sortable-row {
  cursor: grab;
}

.sortable-row.dragging {
  opacity: 0.4;
  background: #e0f2fe;
}

.sortable-row.drag-over {
  outline: 2px dashed #2563eb;
  outline-offset: -2px;
}

.del-order {
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid #fecaca;
  background: #fff;
  color: #dc2626;
  border-radius: 6px;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
}

.del-order:hover {
  background: #fef2f2;
}

.task-record-card {
  margin-top: 16px;
  border: 1px solid #e1eaf5;
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(31, 71, 122, 0.06);
}

.task-record-card .condition-head {
  padding: 2px 0 14px;
  border-bottom-color: #e2eaf5;
}

.task-record-card .condition-title {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #123b68;
  font-size: 17px;
}

.task-record-card .condition-title::before {
  width: 4px;
  height: 19px;
  border-radius: 4px;
  background: linear-gradient(180deg, #2563eb, #60a5fa);
  content: '';
}

.record-head-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}

.task-record-card .condition-head p {
  color: #6b7280;
  font-size: 13px;
  margin: 4px 0 0;
}

.report-status-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.report-status-toolbar-main {
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.report-status-toolbar-main .report-status-filters {
  flex: 1 1 auto;
  margin-bottom: 0;
}

.report-status-toolbar-main > .muted {
  margin-left: auto;
}

.report-status-filters :deep(.el-check-tag) {
  padding: 7px 12px;
  border: 1px solid #dbe7f3;
  border-radius: 999px;
  background: #f8fbff;
  color: #58718c;
  transition: all 0.16s ease;
}

.report-status-filters :deep(.el-check-tag.is-checked) {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
  box-shadow: 0 2px 7px rgba(37, 99, 235, 0.12);
}

.report-status-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding: 10px 12px;
  border: 1px solid #e6eef7;
  border-radius: 9px;
  background: #f8fbff;
}

.report-status-group {
  margin-bottom: 16px;
}

.report-status-group:last-child {
  margin-bottom: 0;
}

.report-status-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.report-status-group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #153b67;
  font-weight: 600;
}

.report-status-group-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.report-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e9f0;
}

.foot-stats {
  font-size: 13px;
  color: #475569;
}

.foot-stats :deep(b) {
  color: #2563eb;
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.draft-status {
  font-size: 11px;
  white-space: nowrap;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 14px;
}

.stat {
  background: #fff;
  border: 1px solid #e5e9f0;
  border-radius: 10px;
  padding: 16px 18px;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
}

.stat-label {
  font-size: 11px;
  color: #6b7280;
  font-weight: 600;
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  margin-top: 6px;
}

.stat-value small {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  margin-left: 3px;
}

.stat.blue .stat-value {
  color: #2563eb;
}

.stat.green .stat-value {
  color: #16a34a;
}

.stat.orange .stat-value {
  color: #ea580c;
}

.gantt {
  position: relative;
  padding: 6px 0;
}

.gantt-axis {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 10px;
  color: #6b7280;
  border-bottom: 1px solid #e5e9f0;
  padding-bottom: 6px;
  margin-bottom: 8px;
}

.gantt-axis-spacer {
  width: 200px;
  flex: none;
}

.gantt-axis-track {
  flex: 1;
  position: relative;
  height: 14px;
}

.gantt-tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  white-space: nowrap;
}

.gantt-tick:first-child {
  transform: none;
}

.gantt-tick:last-child {
  transform: translateX(-100%);
}

.gantt-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 5px;
  min-height: 22px;
}

.gantt-label {
  width: 200px;
  flex: none;
  font-size: 11px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #475569;
}

.gantt-track {
  flex: 1;
  height: 20px;
  background: #f1f5f9;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.gantt-bar {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 0 6px;
  font-size: 10px;
  color: #fff;
  overflow: hidden;
  white-space: nowrap;
}

.gantt-bar.prod-actual {
  background: linear-gradient(90deg, #16a34a, #4ade80);
}

.gantt-bar.prod-schedule {
  background: linear-gradient(90deg, #94a3b8, #cbd5e1);
}

.gantt-bar.prod-plan {
  background: linear-gradient(90deg, #94a3b8, #cbd5e1);
  color: #334155;
}

.gantt-bar.change {
  background: linear-gradient(90deg, #f97316, #fb923c);
}

.gantt-legend {
  display: flex;
  gap: 16px;
  margin-top: 12px;
  font-size: 11px;
  color: #6b7280;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

@media (max-width: 1100px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }

  .stat-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 640px) {
  .spray-result-tab .page-head {
    align-items: stretch;
    flex-direction: column;
  }

  .spray-result-tab .head-actions {
    width: 100%;
  }

  .spray-result-tab .mini-select {
    min-width: 0;
    max-width: none;
    flex: 1;
  }
}
</style>
