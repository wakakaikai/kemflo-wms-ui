<template>
  <div class="p-2 line-leader-page">
    <main class="workbench-main">
      <el-card shadow="hover" class="main-panel-card">
        <div class="panel-hero">
          <div class="info-card-grid" :class="{ 'is-empty': !podConfig.shopOrder }">
            <button type="button" class="info-card info-card--action" @click="openResourceDialog">
              <span>{{ $t('common.fields.resource') }}</span>
              <strong>{{ podConfig.resource || $t('mes.lineLeader.select') }}</strong>
              <em>{{ podConfig.resourceDesc || $t('mes.lineLeader.resourceFirst') }}</em>
            </button>
            <button type="button" class="info-card info-card--action" @click="openShopOrderDialog">
              <span>{{ $t('common.fields.workOrder') }}</span>
              <strong>{{ podConfig.shopOrder || $t('mes.lineLeader.select') }}</strong>
            </button>
            <div class="info-card">
              <span>{{ $t('common.fields.materialCode') }}</span>
              <strong>{{ podConfig.plannedItem || '-' }}</strong>
            </div>
            <div class="info-card info-card--wide">
              <span>{{ $t('common.fields.materialDescription') }}</span>
              <strong>{{ podConfig.shopOrderDesc || '-' }}</strong>
            </div>
            <div class="info-card">
              <span>{{ $t('common.fields.plannedQuantity') }}</span>
              <strong>{{ formatIntegerValue(podConfig.qtyToBuild) }}</strong>
            </div>
            <div class="info-card">
              <span>{{ $t('common.fields.releaseQuantity') }}</span>
              <strong>{{ formatIntegerValue(podConfig.qtyReleased) }}</strong>
            </div>
            <div class="info-card">
              <span>{{ $t('common.fields.completedQuantity') }}</span>
              <strong>{{ formatIntegerValue(podConfig.qtyDone) }}</strong>
            </div>
          </div>

          <div class="primary-actions">
            <el-button type="primary" @click="handleReleaseShopOrder">
              <el-icon>
                <DocumentAdd />
              </el-icon>
              {{ $t('mes.orderRelease.title') }}
            </el-button>
            <el-button color="#3b82f6" class="text-white" @click="openWorkStartPage">
              <el-icon>
                <VideoPlay />
              </el-icon>
              {{ $t('mes.lineLeader.startProduction') }}
            </el-button>
            <el-button color="#22c55e" class="text-white" @click="openWorkCompletePage()">
              <el-icon>
                <CircleCheck />
              </el-icon>
              {{ $t('mes.lineLeader.reportCompletion') }}
            </el-button>
            <el-button color="#10b981" class="text-white" @click="handleStaffOnline">
              <el-icon>
                <User />
              </el-icon>
              {{ $t('mes.lineLeader.clockIn.swipeIn') }}
            </el-button>
            <el-button color="#ef4444" class="text-white" @click="handleStaffOffline">
              <el-icon>
                <UserFilled />
              </el-icon>
              {{ $t('mes.lineLeader.clockIn.swipeOut') }}
            </el-button>
            <el-button color="#0f766e" class="text-white" @click="openWorkCenterEmployeeDialog">
              <el-icon>
                <User />
              </el-icon>
              {{ $t('mes.lineLeader.clockIn.centerTitle') }}
            </el-button>
            <el-button plain type="primary" @click="openEmployeeFavoriteDialog">
              <el-icon>
                <Star />
              </el-icon>
              {{ $t('mes.lineLeader.clockIn.favorites') }}
            </el-button>
          </div>
        </div>

        <div class="records-section">
          <div class="detail-header">
            <span>{{ $t('mes.lineLeader.startAndCompletionRecords') }}</span>
            <div class="records-actions">
              <el-button v-if="selectedReport?.status === 0" type="primary" @click="openWorkCompletePage(selectedReport)">{{ $t('mes.lineLeader.recordCompletion') }}</el-button>
              <el-button v-if="selectedReport?.status === 4 || selectedReport?.status === 7" type="warning" @click="openWorkCompletePage(selectedReport)">{{ $t('mes.lineLeader.resubmitReport') }}</el-button>
              <el-button v-if="selectedReport?.status === 8" type="warning" @click="handleRetryCancelReport(selectedReport)">{{ $t('mes.lineLeader.retrySapReportCancellation') }}</el-button>
              <el-button v-if="selectedReport?.status === 0" type="danger" @click="handleReplayReport(selectedReport)">{{ $t('mes.shopOrderReport.sprayReport.deleteStart') }}</el-button>
              <el-button v-if="selectedReport?.status === 1 || selectedReport?.status === 4 || selectedReport?.status === 7" type="danger" @click="handleReplayReport(selectedReport)">{{ $t('mes.lineLeader.undoCompletion') }}</el-button>
              <el-button v-if="selectedReport?.status === 3" type="danger" @click="handleReplayReport(selectedReport)">{{ $t('mes.lineLeader.cancelSapReport') }}</el-button>
              <el-button v-if="selectedReport?.status === 8" type="primary" @click="handleReplayReport(selectedReport)">{{ $t('mes.lineLeader.restoreReport') }}</el-button>
              <el-button link type="primary" icon="Refresh" :disabled="!podConfig.shopOrder" @click="() => loadPanelData()">{{ $t('common.action.refresh') }}</el-button>
            </div>
          </div>
          <div class="records-body" :class="{ 'is-empty': !reportList.length && !loading }">
            <el-empty v-if="!reportList.length && !loading" :description="$t('mes.lineLeader.noStartOrCompletionRecords')" :image-size="72" />
            <el-table v-else ref="reportTableRef" v-loading="loading" :data="reportList" highlight-current-row height="100%" class="records-table" :row-class-name="reportRowClassName" @row-click="handleReportRowClick">
              <el-table-column width="48" align="center">
                <template #default="{ row }">
                  <el-radio :model-value="selectedReport?.id" :value="row.id" :disabled="!isReportSelectable(row.status)" class="report-row-radio" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.label.status')" min-width="100">
                <template #default="{ row }">
                  <div class="status-cell">
                    <small>{{ statusLabel(row.status) }}</small>
                    <small>{{ statusSubLabel(row.status) }}</small>
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.productionStartTime')" prop="startDateTime" min-width="155" align="center" />
              <el-table-column :label="$t('common.fields.completionTime')" prop="endDateTime" min-width="155" align="center" />
              <el-table-column :label="$t('common.fields.shift')" prop="productionShift" min-width="90" align="center" />
              <el-table-column :label="$t('mes.lineLeader.headcount')" prop="personNumber" width="60" align="center" />
              <el-table-column :label="$t('common.fields.goodQuantity')" prop="qtyReport" width="90" align="center">
                <template #default="{ row }">{{ formatIntegerValue(row.qtyReport) }}</template>
              </el-table-column>
              <el-table-column :label="$t('common.label.defectQuantity')" prop="qtyScrapped" width="90" align="center">
                <template #default="{ row }">{{ formatIntegerValue(row.qtyScrapped) }}</template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.reportResult')" min-width="180" show-overflow-tooltip>
                <template #default="{ row }">
                  <span v-if="row.reportResult" :class="reportMessageClass(row.reportResult)">{{ row.reportMessage || '' }}</span>
                  <span v-else class="text-gray">-</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-card>
    </main>

    <el-dialog v-model="employeeDialogVisible" :title="employeeDialogTitle" width="1180px" class="workpanel-action-dialog employee-swipe-dialog" append-to-body destroy-on-close :close-on-click-modal="false" @opened="focusEmployeeCardInput">
      <WorkStartPanel
        ref="workStartPanelRef"
        v-model:active-tab="employeePanelTab"
        v-model:employee-card-input="employeeCardInput"
        v-model:employee-mode="employeeDialog.mode"
        :shop-order="employeeDialogShopOrder"
        :operation-desc="podConfig.operationDesc || podConfig.operation"
        :planned-item="podConfig.plannedItem"
        :product-desc="podConfig.shopOrderDesc"
        :qty-to-build="podConfig.qtyToBuild"
        :qty-done="podConfig.qtyDone"
        :standard-person-number="employeeDialogStandardPerson"
        :actual-person-number="workCenterOnlineEmployeeList.length"
        :production-shift="employeeDialogShift"
        :production-shift-list="productionShiftList"
        :shift-loading="productionShiftLoading"
        :start-date-time="employeeDialogStartTime"
        :action-date-time="employeeForm.dateTime"
        :action-time-label="employeeDialog.mode === 'offline' ? $t('common.fields.clockOutTime') : $t('common.fields.clockInTime')"
        :shop-order-online-employees="shopOrderOnlineEmployeeList"
        :work-center-online-employees="workCenterOnlineEmployeeList"
        :report-employee-list="reportEmployeeList"
        :employee-favorite-list="employeeFavoriteList"
        :selected-employee-id="employeeForm.employeeId"
        show-mode-toggle
        show-history-tab
        editable-action-time
        @update:action-date-time="employeeForm.dateTime = $event"
        @reset-action-time="employeeForm.dateTime = now()"
        @swipe-employee="handleSwipeCardEmployee"
        @favorite-select="applyFavoriteToEmployee"
        @add-favorite="addFavoriteFromInput"
        @select-online-employee="handleSelectOnlineEmployee"
      />
      <el-form ref="employeeFormRef" :model="employeeForm" :rules="employeeRules" class="hidden-employee-form">
        <el-form-item prop="employeeId">
          <el-input v-model="employeeForm.employeeId" />
        </el-form-item>
        <el-form-item prop="dateTime">
          <el-input v-model="employeeForm.dateTime" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="employeeDialogVisible = false">{{ $t('common.action.close') }}</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitEmployee">{{ employeeDialog.mode === 'offline' ? $t('mes.lineLeader.clockIn.out') : $t('mes.lineLeader.clockIn.in') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="favoriteDialogVisible" :title="$t('mes.lineLeader.clockIn.favorites')" width="640px" class="workpanel-action-dialog" append-to-body destroy-on-close>
      <div class="favorite-toolbar">
        <el-input v-model.trim="favoriteForm.employeeId" :placeholder="$t('common.fields.employeeNumberAlt')" clearable />
        <el-input v-model.trim="favoriteForm.employeeName" :placeholder="$t('common.fields.fullName')" clearable />
        <el-button type="primary" @click="addFavoriteFromForm">{{ $t('common.label.add') }}</el-button>
      </div>
      <el-table :data="employeeFavoriteList" max-height="360">
        <el-table-column :label="$t('common.fields.employeeNumberAlt')" prop="employeeId" />
        <el-table-column :label="$t('common.fields.fullName')" prop="employeeName" />
        <el-table-column :label="$t('common.label.operations')" width="90">
          <template #default="{ row }">
            <el-button link type="danger" @click="removeFavorite(row)">{{ $t('common.label.remove') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="employeeConflictDialog.visible" :title="$t('mes.lineLeader.clockIn.conflict')" width="760px" append-to-body :close-on-click-modal="false">
      <el-alert type="warning" :closable="false" show-icon class="mb-[12px]" :title="employeeConflictDialog.status?.message || $t('mes.lineLeader.clockIn.conflictHint')" />
      <el-table ref="employeeConflictTableRef" :data="employeeConflictDialog.status?.onlineBindingList || []" max-height="320" @selection-change="handleConflictSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column :label="$t('mes.lineLeader.clockIn.details')" min-width="420">
          <template #default="{ row }">
            {{ formatOnlineBindingDesc(row) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workCenter')" prop="workCenter" width="120" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" prop="shopOrder" width="140" />
        <el-table-column :label="$t('common.fields.clockInTime')" prop="onLineTime" min-width="170" />
      </el-table>
      <template #footer>
        <el-button @click="employeeConflictDialog.visible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="submitLoading" @click="confirmEmployeeConflictOnline">{{ $t('mes.lineLeader.clockIn.transferOrder') }}</el-button>
      </template>
    </el-dialog>

    <WorkCenterEmployeeDialog v-model="workCenterEmployeeDialogVisible" :work-center="podConfig.workCenter" :resrce="podConfig.resource" />
    <ReleaseShopOrderDialog ref="releaseShopOrderDialogRef" :pod-config="podConfig" @closed="handleReleaseClosed" />
    <ResourceDialog ref="resourceDialogRef" @resource-call-back="resourceCallBack" />
    <ShopOrderDialog ref="shopOrderDialogRef" :podConfig="podConfig" @shop-order-call-back="shopOrderCallBack" />
  </div>
</template>

<script setup lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { CircleCheck, DocumentAdd, Star, User, UserFilled, VideoPlay } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { useRouter } from 'vue-router';
import type { ShopOrderReportVO } from '@/api/mes/shopOrderReport/types';
import type { ShopOrderReportEmployeeVO } from '@/api/mes/shopOrderReportEmployee/types';
import { cancelWorkReport, checkEmployeeOnlineStatus, deleteEmployeeFavorite, employeeOffline, employeeOnline, getProductionShiftList, getShopOrderRouterStep, listEmployeeFavorite, listWorkPanelOnlineBindings, retryCancelWorkReport, saveEmployeeFavorite } from '@/api/mes/workpanel';
import { getWorkPanelReportPanel } from '@/api/mes/shopOrderReport';
import { listWorkPanelReportEmployees } from '@/api/mes/shopOrderReportEmployee';
import type { WorkCenterEmployeeBindingVO, WorkPanelEmployeeFavoriteVO, WorkPanelEmployeeForm, WorkPanelEmployeeOnlineStatusVO, WorkPanelProductionShiftVO, WorkPanelRouterStepVO } from '@/api/mes/workpanel/types';

import ResourceDialog from '@/views/mes/workpanel/components/resourceDialog.vue';
import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ReleaseShopOrderDialog from '@/views/mes/workpanel/components/releaseShopOrderDialog.vue';
import WorkStartPanel from './components/WorkStartPanel.vue';
import WorkCenterEmployeeDialog from './components/WorkCenterEmployeeDialog.vue';
import { findProductionShiftByDateTime } from '@/views/mes/workpanel/utils/workPanelShift';

defineProps({
  id: {
    required: true,
    type: String
  }
});

const router = useRouter();
const { currentRoute } = router;
const resourceDialogRef = ref<InstanceType<typeof ResourceDialog>>();
const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const releaseShopOrderDialogRef = ref<InstanceType<typeof ReleaseShopOrderDialog>>();
const employeeFormRef = ref<FormInstance>();
const workStartPanelRef = ref<{ focusCardInput?: () => void }>();
const employeeConflictTableRef = ref();
const selectedConflictBindingIds = ref<Array<string | number>>([]);

type EmployeeFavorite = {
  id?: string | number;
  employeeId: string;
  employeeName: string;
};

const mapEmployeeFavorite = (item: WorkPanelEmployeeFavoriteVO): EmployeeFavorite => ({
  id: item.id,
  employeeId: item.content,
  employeeName: item.description || ''
});

type WorkOrderSnapshot = {
  shopOrder: string;
  shopOrderDesc?: string;
  plannedItem?: string;
  plannedItemBo?: string;
  qtyToBuild?: number | string;
  qtyDone?: number | string;
  qtyReleased?: number | string;
  operation?: string;
  operationDesc?: string;
};

const podConfig = ref<Record<string, any>>({});
const loading = ref(false);
const routeLoading = ref(false);
const submitLoading = ref(false);
const reportList = ref<ShopOrderReportVO[]>([]);
const productionShiftList = ref<WorkPanelProductionShiftVO[]>([]);
const productionShiftLoading = ref(false);
const employeeDialogVisible = ref(false);
const workCenterEmployeeDialogVisible = ref(false);
const favoriteDialogVisible = ref(false);
const workCenterOnlineEmployeeList = ref<WorkCenterEmployeeBindingVO[]>([]);
const reportEmployeeList = ref<ShopOrderReportEmployeeVO[]>([]);
const routeStepList = ref<WorkPanelRouterStepVO[]>([]);
const selectedReport = ref<ShopOrderReportVO>();
const employeeCardInput = ref('');
const employeePanelTab = ref<'shopOrder' | 'workCenter' | 'history'>('shopOrder');
const employeeFavoriteList = ref<EmployeeFavorite[]>([]);
const employeeDialogTitle = computed(() => (employeeDialog.mode === 'offline' ? translateMessage('mes.lineLeader.clockIn.swipeOut') : translateMessage('mes.lineLeader.clockIn.swipeIn')));

const quickForm = reactive({
  productionShift: '',
  startDateTime: ''
});

const employeeDialog = reactive<{ title: string; mode: 'online' | 'offline' }>({
  title: translateMessage('mes.lineLeader.clockIn.swipeIn'),
  mode: 'online'
});

const employeeConflictDialog = reactive<{
  visible: boolean;
  status?: WorkPanelEmployeeOnlineStatusVO;
  payload?: WorkPanelEmployeeForm;
}>({
  visible: false
});

const employeeForm = reactive<WorkPanelEmployeeForm>({
  reportId: undefined,
  workCenter: '',
  resrce: '',
  shopOrder: '',
  employeeId: '',
  employeeName: '',
  dateTime: ''
});

const favoriteForm = reactive<EmployeeFavorite>({
  employeeId: '',
  employeeName: ''
});

const employeeRules: FormRules = {
  employeeId: [{ required: true, message: requiredFieldMessage('employeeNumberAlt'), trigger: 'blur' }],
  dateTime: [{ required: true, message: requiredFieldMessage('time'), trigger: 'change' }]
};

const now = () => {
  const date = new Date();
  const pad = (value: number) => `${value}`.padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const formatIntegerValue = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '-';
  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? String(value) : numberValue.toFixed(0);
};

const requirePanelSelection = () => {
  if (!podConfig.value.resource) {
    ElMessage.warning(translateMessage('mes.common.selectAResourceFirst'));
    return false;
  }
  if (!podConfig.value.shopOrder) {
    ElMessage.warning(translateMessage('common.message.selectAWorkOrderNumberFirst'));
    return false;
  }
  return true;
};

let panelRequest = 0;
const loadPanelData = async (options?: { keepSelection?: boolean }) => {
  const requestId = ++panelRequest;
  const { resource: resrce, shopOrder } = podConfig.value;
  const keepId = options?.keepSelection ? selectedReport.value?.id : undefined;
  if (!options?.keepSelection || !shopOrder) {
    selectedReport.value = undefined;
    reportList.value = [];
    workCenterOnlineEmployeeList.value = [];
    reportEmployeeList.value = [];
  }
  loading.value = Boolean(shopOrder);
  if (!shopOrder) return;
  try {
    const { data } = await getWorkPanelReportPanel({ resrce, shopOrder, workCenter: podConfig.value.workCenter });
    if (requestId !== panelRequest) return;
    podConfig.value.workCenter = data?.workCenter || '';
    reportList.value = data?.reportList || [];
    if (keepId != null) {
      const matched = reportList.value.find((item) => String(item.id) === String(keepId));
      selectedReport.value = matched && isReportSelectable(matched.status) ? matched : undefined;
      nextTick(() => reportTableRef.value?.setCurrentRow?.(selectedReport.value));
    }
  } finally {
    if (requestId === panelRequest) loading.value = false;
  }
};

const openResourceDialog = () => resourceDialogRef.value?.openDialog();
const openShopOrderDialog = () => {
  if (!podConfig.value.resource) {
    ElMessage.warning(translateMessage('mes.common.selectAResourceFirst'));
    return;
  }
  shopOrderDialogRef.value?.openDialog();
};

const resourceCallBack = (data: any) => {
  podConfig.value.workCenter = '';
  podConfig.value.resource = data.resrce;
  podConfig.value.resourceBo = data.handle;
  podConfig.value.resourceDesc = data.description;
  saveRouteCache('workPanelResource', { resource: data.resrce, resourceBo: data.handle, resourceDesc: data.description });
  selectedReport.value = undefined;
  loadPanelData();
};

/** 从 ItemBO:SITE,ITEM,REV 解析品号，与后端 MesUtils.getRemoveBoAndVersion 一致 */
const resolvePlannedItem = (plannedItem?: string, plannedItemBo?: string, fallbackItem?: string) => {
  if (plannedItem) return plannedItem;
  if (fallbackItem) return fallbackItem;
  if (!plannedItemBo) return '';
  const first = plannedItemBo.indexOf(',');
  if (first < 0) return plannedItemBo;
  const second = plannedItemBo.indexOf(',', first + 1);
  if (second < 0) return plannedItemBo;
  return plannedItemBo.substring(first + 1, second);
};

const shopOrderCallBack = async (data: any) => {
  podConfig.value.shopOrder = data.shopOrder;
  podConfig.value.shopOrderDesc = data.itemDesc;
  podConfig.value.plannedItemBo = data.plannedItemBo;
  podConfig.value.plannedItem = resolvePlannedItem(data.plannedItem, data.plannedItemBo, data.item);
  podConfig.value.qtyToBuild = data.qtyToBuild;
  podConfig.value.qtyDone = data.qtyDone;
  podConfig.value.qtyReleased = data.qtyReleased;
  const workOrder = currentWorkOrderSnapshot();
  saveRouteCache('workPanelShopOrder', workOrder);
  selectedReport.value = undefined;
  await Promise.all([loadPanelData(), handleQueryRoute()]);
};

const currentWorkOrderSnapshot = (): WorkOrderSnapshot => ({
  shopOrder: podConfig.value.shopOrder || '',
  shopOrderDesc: podConfig.value.shopOrderDesc,
  plannedItem: podConfig.value.plannedItem,
  plannedItemBo: podConfig.value.plannedItemBo,
  qtyToBuild: podConfig.value.qtyToBuild,
  qtyDone: podConfig.value.qtyDone,
  qtyReleased: podConfig.value.qtyReleased,
  operation: podConfig.value.operation,
  operationDesc: podConfig.value.operationDesc
});

const handleQueryRoute = async () => {
  if (!podConfig.value.shopOrder) {
    ElMessage.warning(translateMessage('common.message.selectAWorkOrderNumberFirst'));
    return;
  }
  routeLoading.value = true;
  try {
    const res = await getShopOrderRouterStep(podConfig.value.shopOrder);
    routeStepList.value = res.data || [];
    const reportingStep = routeStepList.value.find((item) => item.isReportingStep === 'true') || routeStepList.value[0];
    if (reportingStep) {
      applyRouteStep(reportingStep);
    }
  } finally {
    routeLoading.value = false;
  }
};

const applyRouteStep = (row: WorkPanelRouterStepVO) => {
  podConfig.value.operation = row.operation;
  podConfig.value.operationDesc = row.operationDesc;
  saveRouteCache('workPanelOperation', { operation: row.operation, operationDesc: row.operationDesc });
};

const handleReleaseShopOrder = () => {
  releaseShopOrderDialogRef.value?.openDialog();
};

const handleReleaseClosed = async () => {
  await loadPanelData();
};

const activeEmployeeReport = computed(() => {
  if (selectedReport.value?.status === 0) {
    return selectedReport.value;
  }
  return reportList.value.find((item) => item.status === 0);
});

const shopOrderOnlineEmployeeList = computed(() => {
  const shopOrder = podConfig.value.shopOrder;
  return workCenterOnlineEmployeeList.value.filter((item) => item.shopOrder === shopOrder);
});

const employeeDialogShopOrder = computed(() => employeeForm.shopOrder || podConfig.value.shopOrder);

const employeeDialogShift = computed(() => activeEmployeeReport.value?.productionShift || quickForm.productionShift || '');

const employeeDialogStartTime = computed(() => activeEmployeeReport.value?.startDateTime || quickForm.startDateTime || now());

const employeeDialogStandardPerson = computed(() => (activeEmployeeReport.value as ShopOrderReportVO & { standardPersonNumber?: number })?.standardPersonNumber ?? podConfig.value.standardPersonNumber);

const normalizeEmployeeId = (value?: string) => (value || '').trim().toUpperCase();

const focusEmployeeCardInput = () => {
  nextTick(() => workStartPanelRef.value?.focusCardInput?.());
};

const resetEmployeeSwipeState = () => {
  employeeForm.employeeId = '';
  employeeForm.employeeName = '';
  employeeForm.bindingIdList = undefined;
  employeeCardInput.value = '';
  focusEmployeeCardInput();
};

const syncEmployeeDialogContext = () => {
  const report = findCurrentShopOrderStartReport();
  Object.assign(employeeForm, {
    reportId: report?.id,
    workCenter: report?.workCenter || podConfig.value.workCenter,
    resrce: podConfig.value.resource,
    shopOrder: podConfig.value.shopOrder,
    dateTime: employeeForm.dateTime || now()
  });
};

const refreshEmployeeDialogData = async () => {
  const { workCenter, resource: resrce, shopOrder } = podConfig.value;
  if (!shopOrder) return;
  const center = { workCenter, resrce };
  const order = { ...center, shopOrder };
  const [workCenterRes, reportEmployeeRes] = await Promise.all([
    listWorkPanelOnlineBindings(center),
    listWorkPanelReportEmployees(order)
  ]);
  if (shopOrder !== podConfig.value.shopOrder || resrce !== podConfig.value.resource) return;
  workCenterOnlineEmployeeList.value = workCenterRes.data || [];
  reportEmployeeList.value = reportEmployeeRes.data || [];
  syncEmployeeDialogContext();
};

const applyDefaultProductionShift = (referenceDateTime?: string) => {
  if (quickForm.productionShift) {
    return;
  }
  const cachedShift = localStorage.getItem(productionShiftCacheKey.value);
  if (cachedShift && productionShiftList.value.some((item) => item.shiftId === cachedShift)) {
    quickForm.productionShift = cachedShift;
    return;
  }
  const referenceTime = referenceDateTime || quickForm.startDateTime || now();
  const matched = findProductionShiftByDateTime(productionShiftList.value, referenceTime);
  if (matched?.shiftId) {
    quickForm.productionShift = matched.shiftId;
  }
};

const loadProductionShiftList = async (referenceDateTime?: string) => {
  productionShiftLoading.value = true;
  try {
    const res = await getProductionShiftList();
    productionShiftList.value = res.data || [];
    applyDefaultProductionShift(referenceDateTime);
  } finally {
    productionShiftLoading.value = false;
  }
};

const openWorkStartPage = () => {
  if (!requirePanelSelection()) return;
  // 进入开工页前刷新缓存，确保产品品号(plannedItem)等字段写入 workPanelShopOrder
  saveRouteCache('workPanelShopOrder', currentWorkOrderSnapshot());
  router.push({
    path: '/mes/workpanel/work-start',
    query: { from: currentRoute.value.fullPath }
  });
};

const canCompleteOrRetryReport = (status?: number) => status === 0 || status === 4 || status === 7;

const findCurrentShopOrderStartReport = () => reportList.value.find((item) => item.shopOrder === podConfig.value.shopOrder && item.status === 0);

const openWorkCompletePage = async (targetReport?: ShopOrderReportVO) => {
  if (targetReport) {
    if (!canCompleteOrRetryReport(targetReport.status)) {
      ElMessage.warning(translateMessage('mes.lineLeader.currentStatusPreventsCompletionOrResubmission'));
      return;
    }
    saveRouteCache('workPanelShopOrder', currentWorkOrderSnapshot());
    router.push({
      path: '/mes/workpanel/work-complete',
      query: {
        reportId: String(targetReport.id),
        from: currentRoute.value.fullPath
      }
    });
    return;
  }
  if (!requirePanelSelection()) return;
  saveRouteCache('workPanelShopOrder', currentWorkOrderSnapshot());
  await loadPanelData({ keepSelection: true });
  const report = findCurrentShopOrderStartReport();
  if (!report) {
    ElMessage.warning(translateMessage('mes.lineLeader.noEligibleStartRecordsOnThisWorkOrder'));
    return;
  }
  router.push({
    path: '/mes/workpanel/work-complete',
    query: {
      reportId: String(report.id),
      from: currentRoute.value.fullPath
    }
  });
};

const handleStaffOnline = () => openEmployeeDialog('online');
const handleStaffOffline = () => openEmployeeDialog('offline');

const requireResourceSelection = () => {
  if (!podConfig.value.resource) {
    ElMessage.warning(translateMessage('mes.common.selectAResourceFirst'));
    return false;
  }
  return true;
};

const openWorkCenterEmployeeDialog = () => {
  if (!requireResourceSelection()) return;
  workCenterEmployeeDialogVisible.value = true;
};

const openEmployeeDialog = async (mode: 'online' | 'offline') => {
  if (!requirePanelSelection()) return;
  await loadPanelData({ keepSelection: true });
  employeeDialog.mode = mode;
  employeePanelTab.value = 'shopOrder';
  // 保留用户已选择的上下线时间，仅在尚未设置时使用当前时间作为默认值。
  if (!employeeForm.dateTime) employeeForm.dateTime = now();
  resetEmployeeSwipeState();
  syncEmployeeDialogContext();
  await Promise.all([loadProductionShiftList(), loadEmployeeFavorites(), refreshEmployeeDialogData()]);
  employeeDialogVisible.value = true;
};

watch(
  () => employeeDialog.mode,
  () => {
    if (!employeeDialogVisible.value) return;
    employeeForm.bindingIdList = undefined;
    focusEmployeeCardInput();
  }
);

const handleSelectOnlineEmployee = async (row: WorkCenterEmployeeBindingVO) => {
  employeeForm.employeeId = normalizeEmployeeId(row.employeeId);
  employeeForm.employeeName = row.employeeName || '';
  employeeCardInput.value = employeeForm.employeeId;
  if (employeeDialog.mode === 'offline') {
    employeeForm.bindingIdList = [row.id];
    submitEmployee();
    return;
  }
  focusEmployeeCardInput();
};

const buildEmployeePayload = (): WorkPanelEmployeeForm => ({
  ...employeeForm,
  employeeId: normalizeEmployeeId(employeeForm.employeeId),
  reportId: employeeDialog.mode === 'online' ? employeeForm.reportId : undefined,
  shopOrder: employeeDialog.mode === 'offline' && employeePanelTab.value === 'workCenter' ? undefined : employeeForm.shopOrder,
  bindingIdList: employeeForm.bindingIdList?.length ? [...employeeForm.bindingIdList] : undefined
});

const formatOnlineBindingDesc = (binding: WorkCenterEmployeeBindingVO) => {
  const employeeId = binding.employeeId || employeeForm.employeeId;
  const params = { id: employeeId, time: binding.onLineTime || '-', center: binding.workCenter || '-' };
  return binding.shopOrder
    ? translateMessage('mes.lineLeader.clockIn.onOrder', { ...params, order: binding.shopOrder })
    : translateMessage('mes.lineLeader.clockIn.onCenter', params);
};

const handleConflictSelectionChange = (rows: WorkCenterEmployeeBindingVO[]) => {
  selectedConflictBindingIds.value = rows.map((item) => item.id);
};

const openEmployeeConflictDialog = (status: WorkPanelEmployeeOnlineStatusVO, payload: WorkPanelEmployeeForm) => {
  employeeConflictDialog.status = status;
  employeeConflictDialog.payload = payload;
  selectedConflictBindingIds.value = [];
  employeeConflictDialog.visible = true;
  nextTick(() => {
    employeeConflictTableRef.value?.clearSelection?.();
  });
};

const finishEmployeeAction = async (successMessage: string) => {
  ElMessage.success(successMessage);
  employeeConflictDialog.visible = false;
  await Promise.all([refreshEmployeeDialogData(), loadEmployeeFavorites()]);
  resetEmployeeSwipeState();
};

const performEmployeeOnline = async (payload: WorkPanelEmployeeForm) => {
  await employeeOnline(payload);
  try {
    await addFavorite({
      employeeId: payload.employeeId,
      employeeName: payload.employeeName || ''
    });
  } catch {
    /* 收藏失败不阻断上线 */
  }
  await finishEmployeeAction(translateMessage('mes.lineLeader.clockIn.success', { id: payload.employeeId }));
};

const submitEmployeeOnline = async () => {
  const payload = buildEmployeePayload();
  const checkRes = await checkEmployeeOnlineStatus(payload);
  const status = checkRes.data;
  payload.employeeName = status.employeeName || payload.employeeName;

  if (status.onlineStatus === 1 || status.onlineStatus === 2) {
    ElMessage.warning(status.message || translateMessage('mes.lineLeader.clockIn.already', { id: payload.employeeId }));
    resetEmployeeSwipeState();
    return;
  }

  if (status.onlineStatus === 3 || status.onlineStatus === 4) {
    openEmployeeConflictDialog(status, payload);
    return;
  }

  await performEmployeeOnline(payload);
};

const confirmEmployeeConflictOnline = async () => {
  if (!employeeConflictDialog.payload) return;
  if (!selectedConflictBindingIds.value.length) {
    ElMessage.warning(translateMessage('mes.lineLeader.selectRecordsToClockOut'));
    return;
  }
  submitLoading.value = true;
  try {
    await performEmployeeOnline({
      ...employeeConflictDialog.payload,
      bindingIdList: [...selectedConflictBindingIds.value]
    });
  } finally {
    submitLoading.value = false;
  }
};

const submitEmployee = () => {
  if (submitLoading.value) return;
  employeeForm.employeeId = normalizeEmployeeId(employeeCardInput.value || employeeForm.employeeId);
  if (!employeeForm.dateTime) {
    employeeForm.dateTime = now();
  }
  employeeFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    submitLoading.value = true;
    try {
      if (employeeDialog.mode === 'online') {
        await submitEmployeeOnline();
      } else {
        const payload = buildEmployeePayload();
        await employeeOffline(payload);
        await finishEmployeeAction(translateMessage('mes.lineLeader.clockIn.outSuccess', { id: payload.employeeId }));
      }
    } finally {
      submitLoading.value = false;
    }
  });
};

const handleSwipeCardEmployee = async () => {
  const employeeId = normalizeEmployeeId(employeeCardInput.value);
  if (!employeeId) return;
  employeeCardInput.value = employeeId;
  employeeForm.employeeId = employeeId;
  employeeForm.bindingIdList = undefined;
  const favorite = employeeFavoriteList.value.find((item) => normalizeEmployeeId(item.employeeId) === employeeId);
  employeeForm.employeeName = favorite?.employeeName || '';
  submitEmployee();
};

const openEmployeeFavoriteDialog = async () => {
  favoriteForm.employeeId = '';
  favoriteForm.employeeName = '';
  await loadEmployeeFavorites();
  favoriteDialogVisible.value = true;
};

const productionShiftCacheKey = computed(() => `lineLeaderProductionShift:${currentRoute.value.fullPath}`);

const loadEmployeeFavorites = async () => {
  const res = await listEmployeeFavorite(1);
  employeeFavoriteList.value = (res.data || []).map(mapEmployeeFavorite);
};

const addFavorite = async (employee: EmployeeFavorite) => {
  const employeeId = employee.employeeId?.trim();
  if (!employeeId) return;
  await saveEmployeeFavorite({
    type: 1,
    content: employeeId,
    description: employee.employeeName || ''
  });
  await loadEmployeeFavorites();
};

const addFavoriteFromInput = async () => {
  const employeeId = employeeCardInput.value || employeeForm.employeeId;
  if (!employeeId) {
    ElMessage.warning(translateMessage('mes.lineLeader.enterEmployeeNumberFirst'));
    return;
  }
  try {
    await addFavorite({
      employeeId,
      employeeName: employeeForm.employeeName || ''
    });
    ElMessage.success(translateMessage('mes.lineLeader.addedToFavorites'));
  } catch {
    /* request 拦截器已提示 */
  }
};

const addFavoriteFromForm = async () => {
  if (!favoriteForm.employeeId) {
    ElMessage.warning(translateMessage('mes.lineLeader.enterEmployeeNumberFirst'));
    return;
  }
  try {
    await addFavorite({ ...favoriteForm });
    favoriteForm.employeeId = '';
    favoriteForm.employeeName = '';
    ElMessage.success(translateMessage('common.message.addSuccess'));
  } catch {
    /* request 拦截器已提示 */
  }
};

const removeFavorite = async (row: EmployeeFavorite) => {
  if (!row.id) return;
  await deleteEmployeeFavorite(row.id);
  await loadEmployeeFavorites();
  ElMessage.success(translateMessage('mes.lineLeader.removedFromFavorites'));
};

const applyFavoriteToEmployee = (row?: EmployeeFavorite) => {
  if (!row) return;
  employeeCardInput.value = normalizeEmployeeId(row.employeeId);
  employeeForm.employeeId = employeeCardInput.value;
  employeeForm.employeeName = row.employeeName;
  employeeForm.bindingIdList = undefined;
  submitEmployee();
};

/** 对齐 Android：已删除/上传锁定/撤销锁定不可选 */
const isReportSelectable = (status?: number) => status !== -1 && status !== 2 && status !== 5 && status !== 6;

const reportTableRef = ref();

const selectReport = (row?: ShopOrderReportVO) => {
  if (row && !isReportSelectable(row.status)) {
    ElMessage.warning(translateMessage('mes.lineLeader.cannotSelectInCurrentStatus'));
    return;
  }
  selectedReport.value = row;
  reportTableRef.value?.setCurrentRow?.(row);
};

/** 整行点击选中（单选仅展示状态） */
const handleReportRowClick = (row: ShopOrderReportVO) => {
  if (!isReportSelectable(row.status)) return;
  selectReport(row);
};

const reportRowClassName = ({ row }: { row: ShopOrderReportVO }) => (isReportSelectable(row.status) ? '' : 'is-disabled-row');

/** 按状态回退 */
const handleReplayReport = async (row?: ShopOrderReportVO) => {
  if (!row) {
    ElMessage.warning(translateMessage('mes.lineLeader.selectOneCompletionRecordToCancel'));
    return;
  }
  const tipMap: Record<number, string> = {
    0: translateMessage('mes.lineLeader.deleteStart'),
    1: translateMessage('mes.lineLeader.undo'),
    3: translateMessage('mes.lineLeader.cancel'),
    4: translateMessage('mes.lineLeader.undo'),
    7: translateMessage('mes.lineLeader.undo'),
    8: translateMessage('mes.lineLeader.restore')
  };
  const tip = tipMap[row.status] || translateMessage('mes.lineLeader.confirm');
  await ElMessageBox.confirm(tip, translateMessage('common.message.prompt'), { type: 'warning' });
  await cancelWorkReport(row.id);
  ElMessage.success(translateMessage('common.message.success'));
  selectedReport.value = undefined;
  await loadPanelData();
};

/** SAP撤销失败(8)：重新取消 SAP 报工 */
const handleRetryCancelReport = async (row?: ShopOrderReportVO) => {
  if (!row) {
    ElMessage.warning(translateMessage('mes.lineLeader.selectAtLeastOnePendingReport'));
    return;
  }
  await ElMessageBox.confirm(translateMessage('mes.lineLeader.retryCancellingSapProductionReport'), translateMessage('common.message.prompt'), { type: 'warning' });
  await retryCancelWorkReport(row.id);
  ElMessage.success(translateMessage('mes.lineLeader.sapCancellationRetrySubmitted'));
  selectedReport.value = undefined;
  await loadPanelData();
};

/** 主状态文案 */
const statusLabel = (status: number) => {
  const map: Record<number, string> = {
    [-1]: translateMessage('mes.lineLeader.deleted'),
    0: translateMessage('mes.lineLeader.started'),
    1: translateMessage('mes.lineLeader.reported'),
    2: translateMessage('mes.lineLeader.locked'),
    3: translateMessage('mes.lineLeader.finished'),
    4: translateMessage('mes.lineLeader.failed'),
    5: translateMessage('mes.lineLeader.revoked'),
    6: translateMessage('mes.lineLeader.reverseLock'),
    7: translateMessage('mes.lineLeader.sapReversed'),
    8: translateMessage('mes.lineLeader.reverseFailed')
  };
  return map[status] || `${status}`;
};

/** 副状态文案 */
const statusSubLabel = (status: number) => {
  const map: Record<number, string> = {
    [-1]: translateMessage('mes.lineLeader.unavailable'),
    0: translateMessage('mes.lineLeader.pendingMes'),
    1: translateMessage('mes.lineLeader.pendingUpload'),
    2: translateMessage('mes.lineLeader.pendingResponse'),
    3: translateMessage('mes.lineLeader.closed'),
    4: translateMessage('mes.lineLeader.waitMes'),
    5: translateMessage('mes.lineLeader.waitSap'),
    6: translateMessage('mes.lineLeader.pendingResponse'),
    7: translateMessage('mes.lineLeader.waitMes'),
    8: translateMessage('mes.lineLeader.waitMes')
  };
  return map[status] || '';
};

/** S 绿 / F 红 / 其它灰 */
const reportMessageClass = (reportResult?: string) => {
  if (reportResult === 'S') return 'report-msg report-msg--success';
  if (reportResult === 'F') return 'report-msg report-msg--fail';
  return 'report-msg report-msg--muted';
};

const saveRouteCache = (key: string, value: unknown) => {
  if (!key) return;
  const localValue = localStorage.getItem(key);
  const cache = JSON.parse(localValue || '{}');
  cache[currentRoute.value.fullPath] = value;
  localStorage.setItem(key, JSON.stringify(cache));
};

const getRouteCache = <T,>(key: string): T | null => {
  const localValue = localStorage.getItem(key);
  return localValue ? JSON.parse(localValue)[currentRoute.value.fullPath] : null;
};

const findPodConfig = () => {
  Object.assign(podConfig.value, getRouteCache('workPanelResource'));
  Object.assign(podConfig.value, getRouteCache('workPanelOperation'));
  Object.assign(podConfig.value, getRouteCache('workPanelShopOrder'));
};

let firstActivation = true;
onMounted(() => {
  findPodConfig();
  loadPanelData();
  if (podConfig.value.shopOrder) {
    handleQueryRoute();
  }
});

onActivated(() => {
  if (firstActivation) {
    firstActivation = false;
    return;
  }
  loadPanelData();
});
</script>

<style scoped>
.line-leader-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 84px);
  min-height: 640px;
  background: #f3f4f6;
}

:deep(.workpanel-action-dialog .el-dialog__body) {
  padding-top: 8px;
  overflow: visible;
}

:deep(.employee-swipe-dialog) {
  max-width: calc(100vw - 32px);
}

:deep(.workpanel-action-dialog .el-dialog__header) {
  margin-right: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.workpanel-action-dialog .el-dialog__footer) {
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.employee-strip {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  padding: 12px;
}

.workbench-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
}

.main-panel-card {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.main-panel-card :deep(.el-card__body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.panel-hero {
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #f8fafc;
}

.info-card-grid {
  display: grid;
  grid-template-columns: minmax(140px, 1.15fr) minmax(130px, 1.1fr) minmax(120px, 1fr) minmax(180px, 2fr) repeat(3, minmax(80px, 0.75fr));
  gap: 10px;
}

.info-card {
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  text-align: left;
}

.info-card--action {
  cursor: pointer;
}

.info-card--action:hover {
  border-color: #93c5fd;
  background: #eff6ff;
}

.info-card span {
  display: block;
  color: #6b7280;
  font-size: 12px;
}

.info-card strong,
.info-card em {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.info-card strong {
  margin-top: 4px;
  color: #111827;
  font-size: 16px;
  font-weight: 600;
}

.info-card em {
  margin-top: 2px;
  color: #6b7280;
  font-size: 12px;
  font-style: normal;
}

.info-card-grid.is-empty .info-card:not(.info-card--action) strong {
  color: #9ca3af;
}

.primary-actions,
.quick-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.quick-form {
  margin-top: 14px;
}

.quick-form :deep(.el-input),
.quick-form :deep(.el-input-number),
.quick-form :deep(.el-select) {
  width: 180px;
}

.shift-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #64748b;
}

.primary-actions {
  margin-top: 12px;
}

.employee-strip {
  margin-top: 10px;
}

.employee-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.employee-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #dcfce7;
  border-radius: 999px;
  background: #f0fdf4;
  color: #15803d;
  cursor: pointer;
}

.employee-chip small {
  color: #6b7280;
}

.records-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 14px;
}

.records-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 220px;
  margin-top: 10px;
  overflow: hidden;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
  background: #fafafa;
}

.records-body.is-empty {
  align-items: center;
  justify-content: center;
}

.records-table {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.status-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.3;
}

.status-cell small {
  color: #6b7280;
  font-size: 12px;
}

.report-msg--success {
  color: #16a34a;
}

.report-msg--fail {
  color: #dc2626;
}

.report-msg--muted,
.text-gray {
  color: #9ca3af;
}

.records-body:not(.is-empty) {
  background: #fff;
  border-style: solid;
  border-color: #e5e7eb;
}

.selector-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
}

.selector-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.required {
  color: #ef4444;
}

.selector-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 58px;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
}

.action-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
  padding: 14px 10px;
  background: #f9fafb;
  border-radius: 8px;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.records-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.records-table :deep(.el-radio),
.report-row-radio {
  height: auto;
  margin-right: 0;
  pointer-events: none;
}

.records-table :deep(.el-table__row) {
  cursor: pointer;
}

.records-table :deep(.is-disabled-row) {
  color: #9ca3af;
  cursor: not-allowed;
}

.hidden-employee-form {
  display: none;
}

.android-workpanel-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.favorite-toolbar {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 10px;
  margin-bottom: 12px;
}

@media (max-width: 900px) {
  .line-leader-page {
    height: auto;
    min-height: calc(100vh - 84px);
  }

  .info-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .info-card--wide {
    grid-column: 1 / -1;
  }

  .favorite-toolbar {
    grid-template-columns: 1fr;
  }
}

.dashed-blue-btn {
  border: 1px dashed #3b82f6 !important;
  color: #3b82f6 !important;
  background-color: rgba(59, 130, 246, 0.05) !important;
}

.dashed-blue-btn:hover {
  border-color: #2563eb !important;
  color: #2563eb !important;
  background-color: rgba(59, 130, 246, 0.1) !important;
}

.text-white {
  color: white !important;
}
</style>
