<template>
  <el-dialog v-model="visible" :title="$t('wms.auto.selectWorkOrder_7a8fe2')" width="100%" @close="handleClose">
    <div class="order-selection-dialog">
      <!-- 搜索区域 -->
      <el-card shadow="hover">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
          <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNoStr">
            <el-input v-model="queryParams.workOrderNoStr" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery">
              <template #append>
                <el-button icon="CopyDocument" @click="openBatchInputDialog" :title="$t('wms.common.enterMultipleWorkOrders')" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item :label="$t('common.fields.productItemNumber')" prop="item">
            <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.productItemNumber') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.workOrderType')" prop="workOrderType">
            <el-select v-model="queryParams.workOrderType" :placeholder="$t('common.message.choose', { field: $t('common.fields.workOrderType') })" clearable filterable :disabled="!!props.workOrderType" style="width: 180px" @change="handleQuery">
              <el-option v-for="item in wms_work_order_type" :key="item.value" :label="item.value + '-' + item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('wms.auto.plannedStartDate_a10e53')" prop="plannedStartDateRange">
            <el-date-picker v-model="queryParams.plannedStartDateRange" type="daterange" :range-separator="$t('common.label.to')" :start-placeholder="$t('common.label.startDate')" :end-placeholder="$t('common.label.endDate')" value-format="YYYY-MM-DD" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" :disabled="loading" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 工单列表 -->
      <div class="order-list" v-loading="loading">
        <el-table ref="orderTableRef" :data="workOrderList" border height="400" row-key="id" highlight-current-row @row-click="handleRowClick" @selection-change="handleSelectionChange">
          <el-table-column v-if="singleSelect" width="55" align="center">
            <template #default="{ row }">
              <el-radio v-model="singleSelectedNo" :value="row.workOrderNo" @change="handleSingleSelect(row)">
                <span></span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column v-else type="selection" width="55" />
          <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')">
            <template #default="{ row }">
              <el-tooltip v-if="row.isUrgent" :content="$t('wms.auto.urgentWorkOrder_9162c8')" placement="top">
                <el-tag type="danger" size="small">{{ $t('wms.auto.urgent_eec997') }}</el-tag>
              </el-tooltip>
              <span>{{ row.workOrderNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="item" :label="$t('common.fields.productItemNumber')" />
          <el-table-column prop="itemDesc" :label="$t('common.fields.productDescription')" min-width="150" show-overflow-tooltip />
          <el-table-column prop="plannedQty" :label="$t('common.fields.plannedQuantity')" />
          <el-table-column prop="plannedStartDate" :label="$t('wms.auto.scheduledStart_dbecc7')" />
          <el-table-column prop="plannedEndDate" :label="$t('wms.auto.planCompleted_0d1e78')" />
          <el-table-column prop="status" :label="$t('common.label.status')" align="center">
            <template #default="{ row }">
              <dict-tag :options="wms_work_order_status" :value="row.status" />
            </template>
          </el-table-column>
          <el-table-column v-if="showBomAction" :label="$t('common.label.operations')" fixed="right" align="center">
            <template #default="{ row }">
              <el-button type="primary" link @click.stop="viewBom(row)">
                {{ bomMode === 'prep' ? $t('wms.auto.fillInMaterialPreparation_321f1f') : $t('wms.auto.viewMaterialRequisition_590077') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
      </div>

      <!-- 已选工单 -->
      <div class="selected-orders">
        <div class="selected-title">
          <span>{{ $t('wms.auto.selectedWorkOrder_88a162') }}{{ pickedOrders.length }})</span>
          <el-button type="danger" size="small" :disabled="pickedOrders.length === 0" @click="clearSelection"> {{ $t('wms.workOrder.clearSelection') }} </el-button>
        </div>
        <div class="selected-list">
          <el-tag v-for="order in pickedOrders" :key="order.id" closable @close="removeSelectedOrder(order)" class="selected-tag">
            {{ order.workOrderNo }}
            <span v-if="order.materialIssues?.length" class="partial-badge">{{ bomMode === 'prep' ? $t('wms.auto.partialMaterialPreparation_09de3b') : $t('wms.auto.partialMaterialCollection_471ad0') }}</span>
          </el-tag>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="pickedOrders.length === 0"> {{ $t('wms.auto.confirmSelection_5a948f') }}{{ pickedOrders.length }}{{ $t('wms.auto.workOrders_42ef08') }} </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 批量输入对话框 -->
  <BatchInputDialog ref="batchInputDialogRef" v-model="batchInputDialogVisible" :title="$t('wms.common.enterMultipleWorkOrders')" :placeholder="$t('wms.auto.pleaseEnterTheWork_5830e1')" @confirm="handleBatchInputConfirm" />

  <!-- BOM详情对话框 -->
  <work-order-bom-dialog v-if="showBomAction" v-model="showBomDialog" :work-order="currentWorkOrder" :material-issues="currentWorkOrder ? orderMaterialIssues[currentWorkOrder.workOrderNo] : undefined" :mode="bomMode" @save="onBomMaterialIssuesSave" />
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, reactive, watch, getCurrentInstance, toRefs, nextTick } from 'vue';
import WorkOrderBomDialog from '@/views/wms/allocation/components/WorkOrderBomDialog.vue';
import type { WorkOrderVO, WorkOrderMaterialIssueLine } from '@/api/wms/allocation/types';

import { listWorkOrder } from '@/api/wms/workOrder';
import { WorkOrderForm, WorkOrderQuery } from '@/api/wms/workOrder/types';
import BatchInputDialog from '@/components/BatchInputDialog/index.vue';
interface Props {
  modelValue: boolean;
  selectedOrders?: WorkOrderVO[];
  /** issue=261领料；prep=平面仓备料需求 */
  bomMode?: 'issue' | 'prep';
  /** 是否显示列表内 BOM 快捷操作（统一工作台选单时关闭） */
  showBomAction?: boolean;
  /** 工单类型过滤（如 ZP92 → 00092，ZP93 → 00093），传空则不过滤 */
  workOrderType?: string;
  /** 工单状态过滤（如 RELEASABLE、CRTD），传空数组则不过滤 */
  statusList?: string[];
  /** 单选模式：仅允许选择一个工单（用 radio 替代多选复选框） */
  singleSelect?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  selectedOrders: () => [],
  bomMode: 'issue',
  showBomAction: true,
  workOrderType: undefined,
  statusList: () => [],
  singleSelect: false
});

const bomMode = computed(() => props.bomMode);
const showBomAction = computed(() => props.showBomAction);

const emit = defineEmits(['update:modelValue', 'confirm']);

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_work_order_status, wms_work_order_type } = toRefs<any>(proxy?.useDict('wms_work_order_status', 'wms_work_order_type'));

const visible = ref(false);
const queryFormRef = ref<ElFormInstance>();
const orderTableRef = ref();
const showBomDialog = ref(false);
/** 工单号 -> 部分发料明细 */
const orderMaterialIssues = ref<Record<string, WorkOrderMaterialIssueLine[]>>({});

const batchInputDialogVisible = ref(false);
const batchInputDialogRef = ref<InstanceType<typeof BatchInputDialog>>();

const loading = ref(false);
const currentWorkOrder = ref<WorkOrderVO | null>(null);

const initFormData: WorkOrderForm = {
  id: undefined,
  workOrderNo: undefined,
  status: undefined,
  item: undefined,
  itemDesc: undefined,
  receiptInspectionFlag: undefined,
  plannedStartDate: undefined,
  plannedEndDate: undefined,
  plannedQty: undefined,
  deliveredQty: undefined,
  issuedQty: undefined,
  unit: undefined,
  salesOrderNo: undefined,
  salesOrderItem: undefined,
  soDeliveryDate: undefined,
  previousOrderNo: undefined,
  remark: undefined,
  priority: undefined
};
const data = reactive<PageData<WorkOrderForm, WorkOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    workOrderType: undefined,
    status: '',
    item: undefined,
    itemDesc: undefined,
    receiptInspectionFlag: undefined,
    plannedStartDate: undefined,
    plannedEndDate: undefined,
    plannedQty: undefined,
    deliveredQty: undefined,
    issuedQty: undefined,
    unit: undefined,
    salesOrderNo: undefined,
    salesOrderItem: undefined,
    soDeliveryDate: undefined,
    previousOrderNo: undefined,
    priority: undefined,
    params: {}
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.workOrderNumber'), visible: true },
  { key: 2, label: translateMessage('common.fields.productItemNumber'), visible: true },
  { key: 3, label: translateMessage('common.fields.productDescription'), visible: true },
  { key: 4, label: translateMessage('common.fields.plannedProductionStartDate'), visible: true },
  { key: 5, label: translateMessage('common.fields.plannedCompletionDate'), visible: true },
  { key: 6, label: translateMessage('common.fields.plannedQuantity'), visible: true },
  { key: 7, label: translateMessage('wms.auto.quantityDelivered_26944d'), visible: true },
  { key: 8, label: translateMessage('common.fields.unit'), visible: true },
  { key: 9, label: translateMessage('common.fields.salesOrderNumber'), visible: true },
  { key: 10, label: translateMessage('common.fields.salesOrderItem'), visible: true },
  { key: 11, label: translateMessage('wms.auto.traceabilityWorkOrderNumber_024ab1'), visible: true },
  { key: 12, label: translateMessage('wms.auto.salesOrderDeliveryDate_b3a036'), visible: true },
  { key: 13, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 14, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 15, label: translateMessage('common.label.updatedAt'), visible: false },
  { key: 16, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 17, label: translateMessage('common.fields.remark'), visible: false }
]);

// 分页
const total = ref(0);

// 工单列表
const workOrderList = ref<WorkOrderVO[]>([]);
// 已选工单（本地状态，避免与 props.selectedOrders 重名）
const pickedOrders = ref<WorkOrderVO[]>([]);
const selectedIds = ref<number[]>([]);
const syncingSelection = ref(false);
// 单选模式下当前勾选的工单号
const singleSelectedNo = ref<string | number | null>(null);

/** 单选：选择某行工单 */
const handleSingleSelect = (row: WorkOrderVO) => {
  singleSelectedNo.value = row.workOrderNo;
  pickedOrders.value = [
    {
      ...row,
      materialIssues: orderMaterialIssues.value[row.workOrderNo] ?? row.materialIssues
    }
  ];
  selectedIds.value = pickedOrders.value.map((item) => item.id);
};

/** 点击行选中：单选直接选中，多选切换勾选（参考 itemDialog 行点击选中） */
const handleRowClick = (row: WorkOrderVO) => {
  if (props.singleSelect) {
    handleSingleSelect(row);
  } else {
    orderTableRef.value?.toggleRowSelection(row);
  }
};

const initPickedOrdersFromProps = () => {
  pickedOrders.value = [...props.selectedOrders];
  singleSelectedNo.value = props.singleSelect ? (pickedOrders.value[0]?.workOrderNo ?? null) : null;
  orderMaterialIssues.value = {};
  props.selectedOrders.forEach((o) => {
    if (o.materialIssues?.length) {
      orderMaterialIssues.value[o.workOrderNo] = [...o.materialIssues];
    }
  });
};

/** 按 pickedOrders 同步当前页表格勾选（与外部列表保持一致） */
const syncTableSelection = async (clearAll = false) => {
  if (props.singleSelect) return;
  await nextTick();
  const table = orderTableRef.value;
  if (!table) return;
  syncingSelection.value = true;
  if (clearAll) table.clearSelection();
  const pickedWoNos = new Set(pickedOrders.value.map((o) => o.workOrderNo));
  workOrderList.value.forEach((row) => {
    table.toggleRowSelection(row, pickedWoNos.has(row.workOrderNo));
  });
  await nextTick();
  syncingSelection.value = false;
};

// 监听props变化
watch(
  () => props.modelValue,
  async (val) => {
    visible.value = val;
    if (val) {
      initPickedOrdersFromProps();
      await getList();
      await syncTableSelection(true);
    }
  }
);

// 监听visible变化
watch(visible, (val) => {
  emit('update:modelValue', val);
});

// 打开批量录入条码弹框
const openBatchInputDialog = () => {
  batchInputDialogVisible.value = true;
};
// 补零函数：将单个工单号补足12位
const padWorkOrder = (order) => {
  if (!order) return order;
  const str = String(order);
  return str.length >= 12 ? str : str.padStart(12, '0');
};
// 弹框确定的回调
const handleBatchInputConfirm = (values: string[]) => {
  // 将批量输入的值回填到输入框，查询时统一解析
  queryParams.value.workOrderNoStr = values.map(padWorkOrder).join(',');
  handleQuery(); // 执行查询
};

/** 查询工单信息列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listWorkOrder({
      ...queryParams.value,
      workOrderType: props.workOrderType || queryParams.value.workOrderType,
      statusList: props.statusList
    });
    workOrderList.value = res.rows;
    total.value = res.total;
    if (visible.value) {
      await syncTableSelection();
    }
  } finally {
    loading.value = false;
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  // 从输入框内容解析工单号列表（支持手动输入单个/多个，或批量录入回填）
  const str = String(queryParams.value.workOrderNoStr || '').trim();
  queryParams.value.workOrderNoList = str
    ? str
        .split(/[,;，；\s]+/)
        .filter(Boolean)
        .map(padWorkOrder)
    : [];
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  // 清空批量录入的工单号（workOrderNoList 未绑定表单项，resetFields 不会重置）
  queryParams.value.workOrderNoStr = undefined;
  queryParams.value.workOrderNoList = [];
  batchInputDialogRef.value?.resetInput();
  handleQuery();
};

/** 表格勾选变化：合并当前页选择，保留其他页已选工单 */
const handleSelectionChange = (rows: WorkOrderVO[]) => {
  if (syncingSelection.value) return;
  const currentPageWoNos = new Set(workOrderList.value.map((r) => r.workOrderNo));
  const selectedOnPage = new Set(rows.map((r) => r.workOrderNo));
  const kept = pickedOrders.value.filter((o) => !currentPageWoNos.has(o.workOrderNo) || selectedOnPage.has(o.workOrderNo));
  const keptWoNos = new Set(kept.map((o) => o.workOrderNo));
  rows.forEach((row) => {
    if (keptWoNos.has(row.workOrderNo)) return;
    kept.push({
      ...row,
      materialIssues: orderMaterialIssues.value[row.workOrderNo] ?? row.materialIssues
    });
    keptWoNos.add(row.workOrderNo);
  });
  pickedOrders.value = kept;
  selectedIds.value = pickedOrders.value.map((item) => item.id);
};

/** 从已选列表移除工单并取消表格勾选 */
const removeSelectedOrder = (order: WorkOrderVO) => {
  pickedOrders.value = pickedOrders.value.filter((o) => o.workOrderNo !== order.workOrderNo);
  const tableRow = workOrderList.value.find((r) => r.workOrderNo === order.workOrderNo);
  if (orderTableRef.value && tableRow) {
    orderTableRef.value.toggleRowSelection(tableRow, false);
  }
};

/** 清空全部已选工单 */
const clearSelection = () => {
  pickedOrders.value = [];
  if (orderTableRef.value) {
    orderTableRef.value.clearSelection();
  }
};

/** 打开工单 BOM 领料/备料弹窗 */
const viewBom = (order: WorkOrderVO) => {
  currentWorkOrder.value = order;
  showBomDialog.value = true;
};

/** 关闭工单选择弹窗 */
const handleClose = () => {
  orderTableRef.value?.clearSelection();
  visible.value = false;
};

/** BOM 保存回调：缓存并同步工单的部分发料/备料明细 */
const onBomMaterialIssuesSave = (payload: { workOrderNo: string; materialIssues: WorkOrderMaterialIssueLine[] }) => {
  orderMaterialIssues.value[payload.workOrderNo] = payload.materialIssues;
  if (pickedOrders.value.some((o) => o.workOrderNo === payload.workOrderNo)) {
    pickedOrders.value = pickedOrders.value.map((o) => (o.workOrderNo === payload.workOrderNo ? { ...o, materialIssues: payload.materialIssues } : o));
  }
};

/** 确认选择：合并发料明细并提交给父组件 */
const handleConfirm = () => {
  const orders = pickedOrders.value.map((o) => ({
    ...o,
    materialIssues: orderMaterialIssues.value[o.workOrderNo] ?? o.materialIssues
  }));
  emit('confirm', orders);
  handleClose();
};
</script>

<style scoped>
.order-selection-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.selected-orders {
  border-top: 1px solid #ebeef5;
  padding-top: 16px;
}

.selected-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-weight: bold;
}

.selected-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-height: 120px;
  overflow-y: auto;
  padding: 8px;
  background: #f9f9f9;
  border-radius: 4px;
}

.selected-tag {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.partial-badge {
  margin-left: 4px;
  font-size: 11px;
  color: var(--el-color-warning);
}

.text-warning {
  color: #e6a23c;
}

.text-success {
  color: #67c23a;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
