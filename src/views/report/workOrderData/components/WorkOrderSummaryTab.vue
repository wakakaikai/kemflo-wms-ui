<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('report.auto.inboundIdentificationCardNumber_fd61e7')" prop="workOrderSn">
              <el-input v-model="queryParams.workOrderSn" :placeholder="$t('report.auto.pleaseEnterTheWarehouse_8c4508')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.productItemNumber')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.productItemNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.salesOrderNumber')" prop="salesOrderNo">
              <el-input v-model="queryParams.salesOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input ref="workOrderInputRef" v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })">
                <template #append>
                  <el-button icon="Search" @click="openWorkCenterDialog" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('report.auto.plannedStartDate_a10e53')" prop="plannedStartDateRange">
              <el-date-picker
                v-model="queryParams.plannedStartDateRange"
                type="datetimerange"
                :shortcuts="shortcuts"
                range-separator="-"
                :start-placeholder="$t('common.label.startDate')"
                :end-placeholder="$t('common.label.endDate')"
                value-format="YYYY-MM-DD HH:mm:ss"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-table v-loading="loading" :data="paginatedList" :height="tableHeight" border stripe fixed-header>
      <el-table-column type="expand">
        <template #default="scope">
          <el-table :data="scope.row.workOrderProcessVoList" style="width: calc(100% - 130px); margin: 10px 0 10px 130px" :empty-text="$t('common.label.noData')" border>
            <el-table-column :label="$t('common.label.status')" align="left" min-width="200">
              <template #default="scope">
                <div class="status-with-detail">
                  <div class="status-indicator-inline">
                    <span v-if="scope.row.finalStatus === 0" class="indicator-dot success"></span>
                    <span v-else-if="scope.row.finalStatus === 1" class="indicator-dot warning"></span>
                    <span v-else-if="scope.row.finalStatus === 2" class="indicator-dot danger"></span>
                    <span v-else class="indicator-dot default"></span>
                    <span class="status-text">{{ scope.row.finalStatusDesc }}</span>
                  </div>
                  <div class="status-detail-content" v-if="scope.row.finalStatusDetail">
                    <div v-for="(item, index) in scope.row.finalStatusDetail.split('|')" :key="index">
                      {{ item.trim() }}
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
            <el-table-column :label="$t('common.fields.operation')" align="center" prop="process" />
            <el-table-column :label="$t('common.fields.operationDescription')" align="center" prop="processShortDesc" />
            <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
            <el-table-column :label="$t('report.workOrderData.reportedQuantityAlt')" align="center" prop="mesReportQty">
              <template #default="scope">
                {{ scope.row.mesReportQty ? parseFloat(scope.row.mesReportQty) : '--' }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.standardHeadcount')" align="center" prop="standardPersonNumber">
              <template #default="scope">
                <span>
                  {{ scope.row.standardPersonNumber ? parseFloat(scope.row.standardPersonNumber) : '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.standardCapacity')" align="center" prop="standardPersonCapacity" />
            <el-table-column :label="$t('common.label.plannedStart')" align="center" prop="plannedStartDate" />
            <el-table-column :label="$t('common.label.plannedFinish')" align="center" prop="plannedEndDate" />
            <el-table-column :label="$t('report.auto.estimatedProductionTime_58c0a7')" align="left" prop="plannedDurationDesc" />
            <el-table-column :label="$t('report.auto.estimatedDtdProductionTime_9c6544')" align="left" prop="plannedD2DDurationDesc" />
            <el-table-column :label="$t('common.label.actualStart')" align="center" prop="actualStartDate" />
            <el-table-column :label="$t('common.label.actualFinish')" align="center" prop="actualEndDate" />
            <el-table-column :label="$t('report.auto.actualProductionTime_037fa0')" align="center" prop="actualDurationDesc" />
            <el-table-column :label="$t('report.auto.actualDtdProductionTime_684a6d')" align="left" prop="actualD2DDurationDesc">
              <template #default="scope">
                <span>{{ parseFloat(scope.row.actualD2DDuration) > 0 ? scope.row.actualD2DDurationDesc : '' }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('report.auto.actualProductionTime_037fa0')" align="left" prop="actualDurationDesc">
              <template #default="scope">
                <span>{{ parseFloat(scope.row.actualDuration) > 0 ? scope.row.actualDurationDesc : '' }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('report.auto.nextProcessWorkOrder_0d1ed7')" align="center" prop="nextWorkOrderNo" />
            <el-table-column :label="$t('report.auto.downstreamProcessOperation_3e4d8d')" align="center" prop="nextProcessNo" />
            <el-table-column :label="$t('report.auto.downstreamProcessWorkCenter_76eaf6')" align="center" prop="nextWorkCenter" />
            <el-table-column :label="$t('report.auto.estimatedStartTimeOf_a67537')" align="center" prop="nextPlannedStartDate" min-width="100" />
            <el-table-column :label="$t('report.auto.actualStartTimeOf_da7fe4')" align="center" prop="nextActualStartDate" min-width="100" />
            <el-table-column :label="$t('report.auto.preProcessWorkOrder_ce314f')" align="center" prop="previousWorkOrderNo" />
            <el-table-column :label="$t('report.auto.preProcessOperation_5c7394')" align="center" prop="previousProcessNo" />
            <el-table-column :label="$t('report.auto.preProcessWorkCenter_e26a5e')" align="center" prop="previousWorkCenter" />
            <el-table-column :label="$t('report.auto.estimatedCompletionTimeFor_2e91e6')" align="center" prop="previousPlannedEndDate" min-width="100" />
            <el-table-column :label="$t('report.auto.actualCompletionTimeOf_0bff94')" align="center" prop="previousActualEndDate" min-width="100" />
            <el-table-column :label="$t('report.auto.preProcessWarehousingCompletion_3bb7a3')" align="center" prop="previousActualDeliveredDate" min-width="100" />
            <el-table-column :label="$t('report.auto.reportedQuantityForPre_e70202')" align="center" prop="previousReportQty">
              <template #default="scope">
                <span>
                  {{ scope.row.previousReportQty ? parseFloat(scope.row.previousReportQty) : '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('report.auto.wmsInboundQuantityFor_23280d')" align="center" prop="previousDeliveredQty">
              <template #default="scope">
                <span>
                  {{ scope.row.previousDeliveredQty ? parseFloat(scope.row.previousDeliveredQty) : '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('report.auto.sapInboundQuantityIn_3c2d50')" align="center" prop="previousSapDeliveredQty">
              <template #default="scope">
                <span>
                  {{ scope.row.previousSapDeliveredQty ? parseFloat(scope.row.previousSapDeliveredQty) : '-' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.label.status')" align="center" prop="finalStatus">
        <template #default="scope">
          <div class="status-indicator">
            <span v-if="scope.row.finalStatus === 0" class="indicator-dot success"></span>
            <span v-else-if="scope.row.finalStatus === 1" class="indicator-dot warning"></span>
            <span v-else-if="scope.row.finalStatus === 2" class="indicator-dot danger"></span>
            <span v-else class="indicator-dot default"></span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.fields.workOrderNumber')" align="left" prop="workOrderNo" min-width="130" />
      <el-table-column :label="$t('common.fields.productItemNumber')" align="left" prop="item" min-width="150" />
      <el-table-column :label="$t('common.fields.productDescription')" align="left" prop="itemDesc" show-overflow-tooltip min-width="300" />
      <el-table-column :label="$t('common.fields.plannedProductionStartDate')" align="center" prop="plannedStartDate" width="180" />
      <el-table-column :label="$t('common.fields.plannedCompletionDate')" align="center" prop="plannedEndDate" width="180" />
      <el-table-column :label="$t('report.auto.actualStartDate_fd7841')" align="center" prop="actualStartTime" width="180" />
      <el-table-column :label="$t('report.auto.actualCompletionDate_87eca8')" align="center" prop="actualEndTime" width="180" />
      <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" prop="plannedQty" />
      <el-table-column :label="$t('report.auto.sapInboundQuantity_2a03c1')" align="center" prop="deliveredQty" />
      <el-table-column :label="$t('report.auto.wmsInboundQuantity_d89fe6')" align="center" prop="wmsDeliveredQty">
        <template #default="scope">
          {{ scope.row.wmsDeliveredQty ? parseFloat(scope.row.wmsDeliveredQty) : '--' }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
      <el-table-column :label="$t('common.fields.salesOrderNumber')" align="center" prop="salesOrderNo" min-width="120" />
      <el-table-column :label="$t('common.fields.salesOrderItem')" align="center" prop="salesOrderItem" min-width="120" />
      <el-table-column :label="$t('report.auto.customerDeliveryDate_723b67')" align="center" prop="soDeliveryDate" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.soDeliveryDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.label.productionMode')" align="center" prop="productionMode" min-width="120">
        <template #default="scope">
          <dict-tag :options="wms_production_mode" :value="scope.row.productionMode" />
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.label.consolidatedProductionFlag')" align="center" prop="intensiveProductionFlag">
        <template #default="scope">
          <el-checkbox v-model="scope.row.intensiveProductionFlag" disabled />
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.label.remainderOrderFlag')" align="center" prop="mantissaOrderFlag">
        <template #default="scope">
          <el-checkbox v-model="scope.row.mantissaOrderFlag" disabled />
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="paginatedList.length > 0" v-model:page="currentPage" v-model:limit="pageSize" :total="workOrderList.length" @pagination="handlePagination" />

    <!-- 弹框 -->
    <WorkCenterDialog ref="workCenterDialogRef" @work-center-call-back="workCenterCallBack" />
  </div>
</template>

<script setup name="WorkOrderSummaryTab" lang="ts">
import { getExportTimestamp } from '@/utils';
import { translateMessage } from '@/utils/i18n';
import { WorkOrderVO, WorkOrderQuery, WorkOrderForm } from '@/api/wms/workOrder/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_production_mode, wms_work_order_check_enable } = toRefs<any>(proxy?.useDict('wms_production_mode', 'wms_work_order_check_enable'));
import WorkCenterDialog from '@/views/report/workOrderData/components/workCenterDialog.vue';
const workCenterDialogRef = ref<InstanceType<typeof WorkCenterDialog>>();
import { nextTick, ref } from 'vue';
import { parseTime } from '@/utils/ruoyi';

import { listWorkOrderSummary } from '@/api/report/workOrder';

const workOrderList = ref<WorkOrderVO[]>([]);
const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref<ElFormInstance>();
const workOrderFormRef = ref<ElFormInstance>();
// 前端分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return workOrderList.value.slice(start, end);
});

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WorkOrderForm = {
  id: undefined,
  workOrderNo: undefined,
  workOrderSn: undefined,
  item: undefined,
  itemDesc: undefined,
  receiptInspectionFlag: false,
  plannedStartDate: undefined,
  plannedEndDate: undefined,
  plannedQty: undefined,
  deliveredQty: undefined,
  waitStockQty: undefined,
  productionMode: undefined,
  intensiveProductionFlag: undefined,
  mantissaOrderFlag: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderForm, WorkOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    workOrderSn: undefined,
    item: undefined,
    itemDesc: undefined,
    receiptInspectionFlag: undefined,
    plannedStartDate: undefined,
    plannedEndDate: undefined,
    plannedQty: undefined,
    deliveredQty: undefined,
    waitStockQty: undefined,
    productionMode: undefined,
    intensiveProductionFlag: undefined,
    mantissaOrderFlag: undefined,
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
  { key: 6, label: translateMessage('report.auto.actualStartDate_fd7841'), visible: true },
  { key: 7, label: translateMessage('report.auto.actualCompletionDate_87eca8'), visible: true },
  { key: 8, label: translateMessage('common.fields.plannedQuantity'), visible: true },
  { key: 9, label: translateMessage('report.auto.sapInboundQuantity_2a03c1'), visible: true },
  { key: 10, label: translateMessage('report.auto.wmsInboundQuantity_d89fe6'), visible: true },
  { key: 11, label: translateMessage('common.fields.unit'), visible: false },
  { key: 12, label: translateMessage('common.fields.salesOrderNumber'), visible: true },
  { key: 13, label: translateMessage('common.fields.salesOrderItem'), visible: true },
  { key: 14, label: translateMessage('report.auto.salesOrderQuantity_3200ef'), visible: false },
  { key: 15, label: translateMessage('report.auto.salesOrderUnit_799fad'), visible: false },
  { key: 16, label: translateMessage('report.auto.traceabilityWorkOrderNumber_024ab1'), visible: false },
  { key: 17, label: translateMessage('report.auto.salesOrderDeliveryDate_b3a036'), visible: true },
  { key: 18, label: translateMessage('common.label.productionMode'), visible: false },
  { key: 19, label: translateMessage('common.label.consolidatedProductionFlag'), visible: false },
  { key: 20, label: translateMessage('common.label.remainderOrderFlag'), visible: false },
  { key: 21, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 22, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 23, label: translateMessage('common.label.updatedAt'), visible: false },
  { key: 24, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 25, label: translateMessage('common.fields.remark'), visible: false }
]);

const shortcuts = [
  {
    text: translateMessage('report.auto.today_17e83c'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate());
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.yesterday_59c4fc'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastTwoDays_25e5ce'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastThreeDays_a21e40'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 2);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.nearlyAWeek_23d551'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.nearlyAMonth_468bc9'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastThreeMonths_19244f'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  }
];

// 动态表格高度
const tableHeight = ref<number>(350);

// 计算表格高度
const calcTableHeight = () => {
  // 窗口高度 - 页面其他占位高度（根据你的页面自行调整）
  const clientHeight = document.documentElement.clientHeight;
  // 减去：搜索表单 + 按钮栏 + 分页 + 间距等（自行调整）
  const subtractHeight = 480;
  let height = clientHeight - subtractHeight;

  // 最小高度限制（避免表格太矮）
  if (height < 300) height = 300;
  tableHeight.value = height;
};

// 监听窗口变化
let resizeTimer: NodeJS.Timeout | null = null;
const handleResize = () => {
  // 防抖
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    calcTableHeight();
  }, 100);
};

/** 查询工单信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await listWorkOrderSummary(queryParams.value);
  workOrderList.value = res.data;
  total.value = res.length;
  currentPage.value = 1; // 重置到第一页
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  nextTick(() => {
    workOrderFormRef.value?.resetFields();
  });
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  // 如果选择工作中心需要限定计划开始时间范围90天内
  if (queryParams.value.workCenter || queryParams.value.plannedStartDateRange) {
    if (queryParams.value.workCenter && !queryParams.value.plannedStartDateRange) {
      proxy.$modal.msgWarning(translateMessage('report.workOrderData.selectPlannedStartPeriod'));
      return;
    }
    if (!queryParams.value.workCenter && queryParams.value.plannedStartDateRange) {
      proxy.$modal.msgWarning(translateMessage('report.workOrderData.selectAWorkCenterPrompt'));
      return;
    }
    const [startDate, endDate] = queryParams.value.plannedStartDateRange;

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      // 计算两个日期之间的天数差
      const timeDiff = end.getTime() - start.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

      // 如果超过31天，提示错误
      if (daysDiff > 90) {
        proxy?.$modal.msgWarning(translateMessage('report.workOrderData.workCenterQueriesRequirePlannedStartDatesWithin'));
        return;
      }
    }
  }

  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/report/workOrder/summary/export',
    {
      ...queryParams.value
    },
    `workOrder_${getExportTimestamp()}.xlsx`
  );
};
/** 分页变化处理 */
const handlePagination = () => {
  // 前端分页无需重新请求，computed 会自动更新
};
// 工作中心对话框
const openWorkCenterDialog = () => {
  workCenterDialogRef.value.openDialog();
};
const workCenterCallBack = (data: any) => {
  queryParams.value.workCenter = data.workCenter;
  // queryParams.value.workCenterDesc = data.description;
};

onMounted(() => {
  calcTableHeight();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (resizeTimer) clearTimeout(resizeTimer);
});
</script>
<style scoped lang="scss">
.status-indicator {
  /* 布局优化 */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 4px 0;

  /* 状态圆点 */
  .indicator-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 0 3px rgba(0, 0, 0, 0.15);
    transition: all 0.2s ease;

    /*  hover 微动效 */
    &:hover {
      transform: scale(1.1);
    }

    /* 成功 - 绿色 */
    &.success {
      background-color: #67c23a;
      box-shadow: 0 0 5px rgba(103, 194, 58, 0.4);
    }

    /* 进行中 - 蓝色 */
    &.primary {
      background-color: #409eff;
      box-shadow: 0 0 5px rgba(64, 158, 255, 0.4);
    }

    /* 待处理 - 橙色 */
    &.warning {
      background-color: #e6a23c;
      box-shadow: 0 0 5px rgba(230, 162, 60, 0.4);
    }

    /* 失败/异常 - 红色 */
    &.danger {
      background-color: #f56c6c;
      box-shadow: 0 0 5px rgba(245, 108, 108, 0.4);
    }

    /* 默认/未知 - 灰色 */
    &.default {
      background-color: #909399;
      box-shadow: 0 0 3px rgba(144, 147, 153, 0.3);
    }
  }

  /* 状态文字 */
  .status-text {
    font-size: 14px;
    color: #303133;
    font-weight: 500;
    line-height: 16px;
  }

  .status-detail-content {
    max-height: 300px;
    overflow-y: auto;
    word-break: break-word;
    line-height: 1.6;
    color: #606266;
    font-size: 14px;
  }
}

/* 展开行内状态与描述合并的样式 */
.status-with-detail {
  /*  padding: 4px 0;*/

  .status-indicator-inline {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 4px;

    .indicator-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 3px;
      box-shadow: 0 0 3px rgba(0, 0, 0, 0.15);

      &.success {
        background-color: #67c23a;
        box-shadow: 0 0 5px rgba(103, 194, 58, 0.4);
      }

      &.warning {
        background-color: #e6a23c;
        box-shadow: 0 0 5px rgba(230, 162, 60, 0.4);
      }

      &.danger {
        background-color: #f56c6c;
        box-shadow: 0 0 5px rgba(245, 108, 108, 0.4);
      }

      &.default {
        background-color: #909399;
        box-shadow: 0 0 3px rgba(144, 147, 153, 0.3);
      }
    }

    .status-info {
      flex: 1;
      min-width: 0;

      .status-text {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
        line-height: 1.6;
        display: block;
        margin-bottom: 6px;
      }
    }
  }

  .status-detail-content {
    padding-left: 24px;
    max-height: 200px;
    overflow-y: auto;
    word-break: break-word;
    line-height: 1.8;
    color: #606266;
    font-size: 13px;

    div {
      padding: 2px 0;
      position: relative;

      &:before {
        content: '•';
        position: absolute;
        left: -12px;
        color: #909399;
      }
    }
  }
}
</style>
