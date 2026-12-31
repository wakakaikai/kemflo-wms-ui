<template>
  <div class="android-panel-dialog" :class="{ 'is-page-layout': layout === 'page' }">
    <aside class="android-panel-left">
      <div class="info-row">
        <span class="info-label">{{ $t('mes.lineLeader.workOrderNumber') }}</span>
        <span class="info-value">{{ shopOrder || '-' }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">{{ $t('common.fields.operationDescription') }}</span>
        <span class="info-value">{{ operationDesc || '-' }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">{{ $t('common.label.productNumber') }}</span>
        <span class="info-value">{{ plannedItem || '-' }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">{{ $t('common.fields.productDescription') }}</span>
        <span class="info-value info-value-multiline">{{ productDesc || '-' }}</span>
      </div>
      <div class="info-row info-row-split">
        <div class="info-split-item">
          <span class="info-label">{{ $t('common.fields.plannedQuantity') }}</span>
          <span class="info-value">{{ formatIntegerQty(qtyToBuild) }}</span>
        </div>
        <div class="info-split-item">
          <span class="info-label">{{ $t('mes.lineLeader.reportedQuantity') }}</span>
          <span class="info-value">{{ formatIntegerQty(qtyDone) }}</span>
        </div>
      </div>
      <div class="info-row info-row-split">
        <div class="info-split-item">
          <span class="info-label">{{ $t('common.label.standardHeadcount') }}</span>
          <span class="info-value">{{ formatCount(standardPersonNumber) }}</span>
        </div>
        <div class="info-split-item">
          <span class="info-label">{{ $t('mes.lineLeader.actualHeadcount') }}</span>
          <span class="info-value">{{ formatCount(actualPersonNumber) }}</span>
        </div>
      </div>
      <div class="info-row">
        <span class="info-label">{{ $t('mes.lineLeader.shift') }}</span>
        <div class="info-value info-value-block">
          <el-select v-if="editableShift" :model-value="productionShift" :placeholder="$t('common.message.choose', { field: $t('mes.lineLeader.shift') })" clearable filterable :loading="shiftLoading" class="shift-select-full" @update:model-value="emit('update:productionShift', $event)">
            <el-option v-for="shift in productionShiftList" :key="shift.shiftId" :label="formatShiftDetail(shift)" :value="shift.shiftId" />
          </el-select>
          <span v-else class="shift-display">{{ shiftDisplayText }}</span>
        </div>
      </div>
      <div class="info-row">
        <span class="info-label">{{ $t('common.fields.productionStartTime') }}</span>
        <div class="info-value info-value-inline">
          <el-date-picker v-if="editableStartTime" :model-value="startDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" :disabled-date="disabledStartDate" class="start-time-picker" @update:model-value="emit('update:startDateTime', $event)" />
          <span v-else>{{ startDateTime || '-' }}</span>
        </div>
      </div>
    </aside>

    <section class="android-panel-right">
      <el-tabs v-model="innerTab" class="employee-tabs">
        <el-tab-pane :label="`${$t('mes.lineLeader.byOrder')} (${shopOrderOnlineCount})`" name="shopOrder" />
        <el-tab-pane :label="`${$t('mes.lineLeader.byCenter')} (${workCenterOnlineCount})`" name="workCenter" />
        <el-tab-pane v-if="showHistoryTab" :label="$t('mes.lineLeader.employeeClockInsAndClockOuts')" name="history" />
      </el-tabs>

      <div v-if="innerTab !== 'history'" class="employee-work-area">
        <div class="employee-main">
          <div v-if="editableActionTime" class="employee-time-row">
            <span class="employee-time-label">{{ actionTimeLabel || $t('common.fields.clockInTime') }}</span>
            <el-date-picker :model-value="actionDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" :shortcuts="workPanelDateTimeShortcuts" class="action-time-picker" @update:model-value="emit('update:actionDateTime', $event)" />
            <el-button link type="primary" @click="emit('reset-action-time')">{{ $t('mes.lineLeader.clockIn.now') }}</el-button>
          </div>
          <div class="employee-input-row">
            <el-input ref="cardInputRef" :model-value="employeeCardInput" :placeholder="$t('mes.lineLeader.swipeACardOrEnterAnEmployeeIdAndPressEnter')" clearable @update:model-value="emit('update:employeeCardInput', $event)" @keyup.enter="emit('swipe-employee')">
              <template #prepend>{{ $t('common.fields.employeeNumberAlt') }}</template>
            </el-input>
            <div v-if="showModeToggle" class="mode-toggle">
              <button type="button" class="mode-btn" :class="{ 'is-active': employeeMode === 'online' }" :title="$t('mes.lineLeader.clockInMode')" @click="emit('update:employeeMode', 'online')">
                <el-icon>
                  <CirclePlusFilled />
                </el-icon>
                <span>{{ $t('mes.lineLeader.clockIn.in') }}</span>
              </button>
              <button type="button" class="mode-btn mode-btn-offline" :class="{ 'is-active': employeeMode === 'offline' }" :title="$t('mes.lineLeader.clockOutMode')" @click="emit('update:employeeMode', 'offline')">
                <el-icon>
                  <RemoveFilled />
                </el-icon>
                <span>{{ $t('mes.lineLeader.clockIn.out') }}</span>
              </button>
            </div>
          </div>

          <div class="online-employee-list">
            <el-empty v-if="!displayOnlineEmployees.length" :description="$t('mes.lineLeader.clockIn.empty')" :image-size="48" />
            <button v-for="item in displayOnlineEmployees" :key="item.id" type="button" class="online-employee-card" :class="{ 'is-pending': item.remark === '待开工上线' }" @click="emit('select-online-employee', item)">
              <el-icon>
                <UserFilled />
              </el-icon>
              <div class="online-employee-meta">
                <strong>{{ item.employeeId }}</strong>
                <span>{{ item.employeeName || '-' }}</span>
                <small>{{ item.remark === '待开工上线' ? $t('mes.lineLeader.pending') : formatOnlineTime(item.onLineTime) }}</small>
              </div>
              <span v-if="showPendingEmployeeRemove && item.remark === '待开工上线'" class="pending-employee-remove" :title="$t('mes.lineLeader.remove')" @click.stop="emit('remove-pending-employee', item)">
                <el-icon><CloseBold /></el-icon>
              </span>
            </button>
          </div>
        </div>

        <div class="employee-favorites">
          <div class="panel-title">
            <span>{{ $t('mes.lineLeader.clockIn.favorites') }}</span>
            <div class="favorite-actions">
              <el-button v-if="favoriteMultiple" link type="primary" :loading="favoriteActionLoading" :disabled="!selectedFavoriteRows.length" @click="emit('favorite-add', selectedFavoriteRows)"> {{ $t('mes.lineLeader.clockIn.addSelectedFavorites') }}</el-button>
              <el-button link type="primary" icon="Plus" @click="emit('add-favorite')">{{ $t('mes.lineLeader.clockIn.addFavorite') }}</el-button>
            </div>
          </div>
          <el-table :data="employeeFavoriteList" :height="favoriteTableHeight" :highlight-current-row="!favoriteMultiple" @current-change="handleFavoriteCurrentChange" @selection-change="handleFavoriteSelectionChange">
            <el-table-column v-if="favoriteMultiple" type="selection" width="48" />
            <el-table-column v-else width="48">
              <template #default="{ row }">
                <el-radio :model-value="selectedEmployeeId" :label="row.employeeId" @change="emit('favorite-select', row)">&nbsp;</el-radio>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.employeeNumberAlt')" prop="employeeId" min-width="100" />
            <el-table-column :label="$t('common.fields.fullName')" prop="employeeName" min-width="80" />
          </el-table>
        </div>
      </div>

      <div v-else class="employee-history-panel">
        <el-table :data="reportEmployeeList" height="360">
          <el-table-column :label="$t('common.fields.employeeNumber')" prop="employeeId" width="110" />
          <el-table-column :label="$t('common.fields.fullName')" prop="employeeName" width="100" />
          <el-table-column :label="$t('common.fields.clockInTime')" prop="onLineTime" min-width="150" />
          <el-table-column :label="$t('common.fields.clockOutTime')" prop="offLineTime" min-width="150" />
          <el-table-column :label="$t('mes.lineLeader.operatingTimeMin')" prop="operationDuration" width="130" />
          <el-table-column :label="$t('mes.lineLeader.effectiveTimeMin')" prop="effectiveDuration" width="130" />
        </el-table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { CirclePlusFilled, CloseBold, RemoveFilled, UserFilled } from '@element-plus/icons-vue';
import { computed, ref } from 'vue';
import type { ShopOrderReportEmployeeVO } from '@/api/mes/shopOrderReportEmployee/types';
import type { WorkCenterEmployeeBindingVO, WorkPanelProductionShiftVO } from '@/api/mes/workpanel/types';
import { createStartDateDisabledFn, formatShiftDetail } from '@/views/mes/workpanel/utils/workPanelShift';
import { workPanelDateTimeShortcuts } from '@/views/mes/workpanel/utils/workPanelDateTimeShortcuts';

type EmployeeFavorite = {
  employeeId: string;
  employeeName: string;
};

const props = withDefaults(
  defineProps<{
    shopOrder?: string;
    operationDesc?: string;
    plannedItem?: string;
    productDesc?: string;
    qtyToBuild?: number | string;
    qtyDone?: number | string;
    standardPersonNumber?: number | string;
    actualPersonNumber?: number | string;
    productionShift?: string;
    productionShiftList: WorkPanelProductionShiftVO[];
    startDateTime?: string;
    minStartDateTime?: string;
    maxStartDateTime?: string;
    editableShift?: boolean;
    editableStartTime?: boolean;
    shopOrderOnlineEmployees: WorkCenterEmployeeBindingVO[];
    workCenterOnlineEmployees: WorkCenterEmployeeBindingVO[];
    reportEmployeeList?: ShopOrderReportEmployeeVO[];
    employeeFavoriteList: EmployeeFavorite[];
    employeeCardInput?: string;
    selectedEmployeeId?: string;
    favoriteMultiple?: boolean;
    favoriteActionLoading?: boolean;
    showPendingEmployeeRemove?: boolean;
    employeeMode?: 'online' | 'offline';
    showModeToggle?: boolean;
    showHistoryTab?: boolean;
    editableActionTime?: boolean;
    actionDateTime?: string;
    actionTimeLabel?: string;
    activeTab?: 'shopOrder' | 'workCenter' | 'history';
    shiftLoading?: boolean;
    layout?: 'dialog' | 'page';
  }>(),
  {
    shopOrder: '',
    operationDesc: '',
    plannedItem: '',
    productDesc: '',
    productionShift: '',
    productionShiftList: () => [],
    startDateTime: '',
    minStartDateTime: '',
    maxStartDateTime: '',
    editableShift: false,
    editableStartTime: false,
    shopOrderOnlineEmployees: () => [],
    workCenterOnlineEmployees: () => [],
    reportEmployeeList: () => [],
    employeeFavoriteList: () => [],
    employeeCardInput: '',
    selectedEmployeeId: '',
    favoriteMultiple: false,
    favoriteActionLoading: false,
    showPendingEmployeeRemove: false,
    employeeMode: 'online',
    showModeToggle: true,
    showHistoryTab: true,
    editableActionTime: false,
    actionDateTime: '',
    actionTimeLabel: '',
    activeTab: 'shopOrder',
    shiftLoading: false,
    layout: 'dialog'
  }
);

const favoriteTableHeight = computed(() => (props.layout === 'page' ? 'calc(100vh - 380px)' : 280));

const disabledStartDate = computed(() => createStartDateDisabledFn(props.minStartDateTime, props.maxStartDateTime));

const emit = defineEmits<{
  'update:productionShift': [value: string];
  'update:startDateTime': [value: string];
  'update:employeeCardInput': [value: string];
  'update:employeeMode': [value: 'online' | 'offline'];
  'update:actionDateTime': [value: string];
  'update:activeTab': [value: 'shopOrder' | 'workCenter' | 'history'];
  'reset-action-time': [];
  'swipe-employee': [];
  'favorite-select': [row?: EmployeeFavorite];
  'favorite-add': [rows: EmployeeFavorite[]];
  'add-favorite': [];
  'select-online-employee': [row: WorkCenterEmployeeBindingVO];
  'remove-pending-employee': [row: WorkCenterEmployeeBindingVO];
}>();

const selectedFavoriteRows = ref<EmployeeFavorite[]>([]);
const cardInputRef = ref();

const focusCardInput = () => {
  cardInputRef.value?.focus?.();
};

defineExpose({ focusCardInput });

const handleFavoriteCurrentChange = (row?: EmployeeFavorite) => {
  if (!props.favoriteMultiple) {
    emit('favorite-select', row);
  }
};

const handleFavoriteSelectionChange = (rows: EmployeeFavorite[]) => {
  if (props.favoriteMultiple) {
    selectedFavoriteRows.value = rows;
  }
};

const innerTab = computed({
  get: () => props.activeTab,
  set: (value: 'shopOrder' | 'workCenter' | 'history') => emit('update:activeTab', value)
});

const selectedShift = computed(() => props.productionShiftList.find((item) => item.shiftId === props.productionShift));

const shiftDisplayText = computed(() => {
  if (!selectedShift.value) {
    return props.productionShift || '-';
  }
  return formatShiftDetail(selectedShift.value);
});

const shopOrderOnlineCount = computed(() => `${props.shopOrderOnlineEmployees.length}`);

const workCenterOnlineCount = computed(() => `${props.workCenterOnlineEmployees.length}`);

const displayOnlineEmployees = computed(() => (innerTab.value === 'workCenter' ? props.workCenterOnlineEmployees : props.shopOrderOnlineEmployees));

const formatCount = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '-';
  const num = Number(value);
  return Number.isNaN(num) ? String(value) : num.toFixed(2);
};

const formatIntegerQty = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '-';
  const num = Number(value);
  return Number.isNaN(num) ? String(value) : num.toFixed(0);
};

const formatOnlineTime = (value?: string) => {
  if (!value) return '-';
  return value.length >= 19 ? value.slice(0, 19) : value;
};
</script>

<style scoped>
.android-panel-dialog {
  display: grid;
  grid-template-columns: minmax(280px, 32%) minmax(0, 68%);
  gap: 0;
  min-height: 420px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  overflow: hidden;
}

.android-panel-left {
  padding: 14px 16px;
  border-right: 1px solid #e5e7eb;
  background: #fff;
}

.android-panel-right {
  min-width: 0;
  padding: 8px 12px 12px;
  background: #fafafa;
}

.info-row {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  padding: 10px 0;
  border-bottom: 1px solid #eef2f7;
}

.info-row-split {
  grid-template-columns: 1fr;
  gap: 8px;
}

.info-split-item {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 10px;
}

.info-label {
  color: #64748b;
  font-size: 13px;
  line-height: 22px;
}

.info-value {
  color: #111827;
  font-size: 14px;
  line-height: 22px;
  word-break: break-word;
}

.info-value-multiline {
  max-height: 66px;
  overflow: auto;
}

.info-value-block,
.info-value-inline {
  min-width: 0;
}

.shift-select-full,
.start-time-picker {
  width: 100%;
}

.shift-display {
  display: block;
  padding: 6px 0;
  color: #111827;
  font-size: 13px;
  line-height: 20px;
}

.employee-tabs :deep(.el-tabs__header) {
  margin-bottom: 10px;
}

.employee-work-area {
  display: grid;
  grid-template-columns: minmax(320px, 1fr) minmax(220px, 250px);
  gap: 12px;
  min-height: 320px;
  align-items: stretch;
}

.employee-favorites {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.employee-main {
  min-width: 0;
  padding: 10px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: #fff;
}

.employee-time-row {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.employee-time-label {
  flex-shrink: 0;
  color: #64748b;
  font-size: 13px;
}

.action-time-picker {
  width: 220px;
}

.employee-input-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.employee-input-row :deep(.el-input) {
  flex: 1 1 220px;
  min-width: 220px;
}

.mode-toggle {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.mode-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 54px;
  height: 54px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f9fafb;
  color: #6b7280;
  cursor: pointer;
}

.mode-btn .el-icon {
  font-size: 22px;
}

.mode-btn span {
  font-size: 12px;
}

.mode-btn.is-active {
  border-color: #22c55e;
  background: #f0fdf4;
  color: #15803d;
}

.mode-btn-offline.is-active {
  border-color: #ef4444;
  background: #fef2f2;
  color: #dc2626;
}

.online-employee-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 10px;
  margin-top: 12px;
  min-height: 220px;
  align-content: start;
}

.online-employee-card {
  position: relative;
  display: flex;
  gap: 8px;
  min-width: 0;
  padding: 10px 8px;
  border: 1px solid #dcfce7;
  border-radius: 8px;
  background: #f0fdf4;
  color: #15803d;
  text-align: left;
  cursor: pointer;
}

.online-employee-card.is-pending {
  border-color: #bfdbfe;
  background: #eff6ff;
  color: #1d4ed8;
}

.pending-employee-remove {
  position: absolute;
  top: 5px;
  right: 5px;
  display: inline-flex;
  padding: 3px;
  border-radius: 50%;
  color: #94a3b8;
}

.pending-employee-remove:hover {
  background: #fee2e2;
  color: #dc2626;
}

.online-employee-card .el-icon {
  margin-top: 2px;
  font-size: 24px;
}

.online-employee-meta {
  min-width: 0;
}

.online-employee-meta strong,
.online-employee-meta span,
.online-employee-meta small {
  display: block;
  overflow: visible;
  white-space: nowrap;
}

.online-employee-meta span,
.online-employee-meta small {
  color: #6b7280;
  font-size: 12px;
}

.employee-favorites,
.employee-history-panel {
  min-width: 0;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: #fff;
  padding: 8px;
}

.panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #1d4ed8;
  font-size: 14px;
  font-weight: 600;
}

.favorite-actions {
  display: flex;
  align-items: center;
}

.android-panel-dialog.is-page-layout {
  height: 100%;
  min-height: 0;
  grid-template-columns: minmax(320px, 38%) minmax(0, 62%);
  border: none;
  border-radius: 0;
  overflow: visible;
}

.is-page-layout .android-panel-right {
  display: flex;
  flex-direction: column;
  padding: 12px 16px 16px;
  overflow: hidden;
}

.is-page-layout .employee-work-area {
  flex: 1;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 32%);
  overflow: hidden;
}

.is-page-layout .online-employee-list {
  min-height: 0;
  max-height: calc(100vh - 440px);
  overflow-y: auto;
}

.is-page-layout .employee-favorites :deep(.el-table) {
  flex: 1;
}

.is-page-layout .employee-main,
.is-page-layout .employee-favorites {
  min-height: 0;
  overflow: hidden;
}

@media (max-width: 960px) {
  .android-panel-dialog {
    grid-template-columns: 1fr;
  }

  .android-panel-left {
    border-right: 0;
    border-bottom: 1px solid #e5e7eb;
  }

  .employee-work-area {
    grid-template-columns: 1fr;
  }

  .is-page-layout .employee-work-area {
    min-height: auto;
  }
}
</style>
