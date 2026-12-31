<template>
  <div class="spray-report-tab">
    <div class="card report-condition-card">
      <div class="report-filters">
        <div class="filter-grid">
          <div class="form-row">
            <label><i>*</i>{{ $t('common.fields.resource') }}</label>
            <div class="batch-picker">
              <el-input :model-value="selectedResource?.resrce || ''" readonly :placeholder="$t('common.message.choose', { field: $t('common.fields.resource') })" @click="openResourceDialog">
                <template #append>
                  <el-button :icon="Search" :aria-label="$t('mes.shopOrderReport.selectResource')" @click="openResourceDialog" />
                </template>
              </el-input>
            </div>
          </div>
          <div class="form-row">
            <label><i>*</i>{{ $t('mes.shopOrderReport.productionPlan') }}</label>
            <div class="batch-picker">
              <el-input :model-value="selectedBatchLabel" readonly :placeholder="$t('mes.common.selectWorkOrderPlan')" @click="openPlanDialog">
                <template #append>
                  <el-button :icon="Search" :aria-label="$t('mes.shopOrderReport.selectProductionPlan')" @click="openPlanDialog" />
                </template>
              </el-input>
            </div>
          </div>
          <div class="form-row">
            <label><i>*</i>{{ $t('mes.common.shift') }}</label>
            <el-select v-model="filterForm.shift" clearable :placeholder="$t('common.message.choose', { field: $t('mes.common.shift') })">
              <el-option v-for="item in shiftOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>
        </div>
        <div class="filter-grid schedule-options">
          <div class="form-row">
            <label><i>*</i>{{ $t('mes.shopOrderReport.firstOrderStart') }}</label>
            <el-date-picker v-model="startTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :shortcuts="workPanelDateTimeShortcuts" :placeholder="$t('mes.shopOrderReport.selectTime')" />
          </div>
          <div class="form-row">
            <label><i>*</i>{{ $t('mes.shopOrderReport.lastOrderEnd') }}</label>
            <el-date-picker v-model="endTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :shortcuts="workPanelDateTimeShortcuts" :placeholder="$t('mes.shopOrderReport.selectTime')" />
          </div>
          <div class="form-row">
            <label>{{ $t('mes.shopOrderReport.includeDefectsInReportedTime') }}</label>
            <el-switch
              v-model="defectIncluded"
              class="defect-switch"
              :aria-label="$t('mes.shopOrderReport.includeDefectsInReportedTime')"
              active-value="1"
              inactive-value="0"
              :active-text="$t('mes.shopOrderReport.defectIncludedText')"
              :inactive-text="$t('mes.shopOrderReport.defectExcludedText')"
              inline-prompt
            />
          </div>
          <div class="form-row">
            <label>{{ $t('mes.shopOrderReport.timeAllocationMethod') }}</label>
            <el-segmented
              v-model="allocMode"
              class="allocation-mode"
              block
              :aria-label="$t('mes.shopOrderReport.timeAllocationMethod')"
              :options="[
                { value: 'weight', label: $t('mes.shopOrderReport.mode2AllocateTotalTimeByWeight') },
                { value: 'standard', label: $t('mes.shopOrderReport.mode1UseStandardTime') }
              ]"
            />
          </div>
        </div>
      </div>
      <div class="card-title title-row" style="margin-top: 18px">
        <span
          >{{ $t('mes.shopOrderReport.reportByWorkOrder') }} <span class="muted">{{ orderCountLabel }}</span></span
        >
        <span class="mini-actions">
          <span class="muted tip">{{ $t('mes.shopOrderReport.onlySelectedOrdersAreReportedDoubleClickTheAvailableQuantityToFillItIn') }}</span>
          <el-button size="small" type="success" plain @click="qtyAllPlan">{{ $t('mes.shopOrderReport.fillAllByPlannedQuantity') }}</el-button>
          <el-button size="small" type="primary" @click="openShopOrderDialog">{{ $t('mes.shopOrderReport.addWorkOrder') }}</el-button>
          <el-button size="small" type="primary" plain @click="addPreparation">{{ $t('mes.shopOrderReport.addPreparation') }}</el-button>
          <el-button size="small" type="warning" @click="addChangeover">{{ $t('mes.shopOrderReport.addPowderChange') }}</el-button>
        </span>
      </div>
      <div class="table-scroll">
        <table class="report-table">
          <thead>
            <tr>
              <th class="select-column" :title="$t('mes.shopOrderReport.selectAllClearSelection')">
                <el-checkbox :model-value="allRowsDone" :indeterminate="someRowsDone && !allRowsDone" :disabled="!selectableRows.length" :aria-label="$t('mes.shopOrderReport.toggleAll')" @change="toggleAllDone(Boolean($event))" />
              </th>
              <th>{{ $t('mes.shopOrderReport.noLabel') }}</th>
              <th>{{ $t('common.fields.workOrderNumber') }}</th>
              <th>{{ $t('common.fields.materialDescription') }}</th>
              <th>{{ $t('mes.shopOrderReport.plannedProductionQuantity') }}</th>
              <th>{{ $t('common.fields.plannedQuantity') }}</th>
              <th>{{ $t('mes.shopOrderReport.reportableQuantity') }}</th>
              <th>{{ $t('common.fields.standardCapacity') }}</th>
              <th>{{ $t('mes.shopOrderReport.actualGoodUnits') }}</th>
              <th>{{ $t('common.label.defects') }}</th>
              <th>{{ $t('mes.shopOrderReport.theoreticalMinutes') }}</th>
              <th>{{ $t('mes.shopOrderReport.theoreticalShare') }}</th>
              <th>{{ $t('common.label.operations') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rowOrder" :key="row.key" :class="rowClasses(row)" draggable="true" @dragstart="onRowDragStart($event, row.key)" @dragover="onRowDragOver($event, row.key)" @drop="onRowDrop($event, row.key)" @dragend="onRowDragEnd">
              <!-- 导入工单行 -->
              <template v-if="row.type === 'import'">
                <td>
                  <el-checkbox :model-value="isDone(row)" :true-value="1" :false-value="0" @change="onDoneChange(row, $event)" />
                </td>
                <td>{{ i + 1 }}</td>
                <td>
                  <b>{{ row.ref.workOrderNo }}</b>
                </td>
                <td class="product-cell" :title="`${row.ref.materialName} | ${row.ref.materialCode}`">{{ row.ref.materialName || row.ref.materialCode }}</td>
                <td class="plan-qty-cell" :title="$t('mes.shopOrderReport.doubleClickToFillPlannedQuantity')" @dblclick.stop="fillGoodFromProduction(row)">{{ productionQtyOf(row) }}</td>
                <td>{{ planQtyOf(row) }}</td>
                <td class="plan-qty-cell" :title="$t('mes.shopOrderReport.doubleClickToFillGoodQuantity')" @dblclick.stop="fillGoodFromPlan(row)">{{ reportableQtyOf(row) }}</td>
                <td>{{ capacityOf(row) }}</td>
                <td>
                  <el-input-number v-model="draftOf(row.ref.id).good_qty" :min="0" :max="reportableQtyOf(row)" :precision="0" :step="1" controls-position="right" size="small" class="good-qty" :class="{ 'user-input': isDone(row) }" />
                </td>
                <td>
                  <el-input-number v-model="draftOf(row.ref.id).defect_qty" :min="0" :precision="0" :step="1" controls-position="right" size="small" class="defect-cell" />
                </td>
                <td>{{ previewOf(row)?.theoryMinutes ?? '—' }}</td>
                <td>{{ previewOf(row)?.weight ?? '—' }}</td>
                <td>
                  <span class="drag-handle" :title="$t('mes.shopOrderReport.dragToReorder')">⠿</span>
                </td>
              </template>

              <!-- 手工工单行 -->
              <template v-else-if="row.type === 'manual'">
                <td>
                  <el-checkbox :model-value="isDone(row)" :true-value="1" :false-value="0" @change="onDoneChange(row, $event)" />
                </td>
                <td>{{ i + 1 }}</td>
                <td>
                  <el-input v-model="manualOf(row.key).order_no" size="small" class="new-order-input" :placeholder="$t('common.fields.workOrderNumber')" />
                </td>
                <td class="product-cell">
                  <el-input v-model="manualOf(row.key).product_name" size="small" class="new-order-input" :placeholder="$t('mes.shopOrderReport.productName')" />
                </td>
                <td class="plan-qty-cell" :title="$t('mes.shopOrderReport.doubleClickToFillPlannedQuantity')" @dblclick.stop="fillGoodFromProduction(row)">{{ productionQtyOf(row) }}</td>
                <td>{{ planQtyOf(row) }}</td>
                <td class="plan-qty-cell" :title="$t('mes.shopOrderReport.doubleClickToFillGoodQuantity')" @dblclick.stop="fillGoodFromPlan(row)">
                  {{ reportableQtyOf(row) }}
                </td>
                <td>
                  {{ capacityOf(row) }}
                </td>
                <td>
                  <el-input-number v-model="manualOf(row.key).good_qty" :min="0" :max="reportableQtyOf(row)" :precision="0" :step="1" controls-position="right" size="small" class="good-qty" :class="{ 'user-input': isDone(row) }" />
                </td>
                <td>
                  <el-input-number v-model="manualOf(row.key).defect_qty" :min="0" :precision="0" :step="1" controls-position="right" size="small" class="defect-cell" />
                </td>
                <td>{{ previewOf(row)?.theoryMinutes ?? '—' }}</td>
                <td>{{ previewOf(row)?.weight ?? '—' }}</td>
                <td>
                  <span class="drag-handle" :title="$t('mes.shopOrderReport.dragToReorder')">⠿</span>
                  <button class="del-order" :title="$t('mes.shopOrderReport.removeWorkOrder')" @click="removeRow(row.key)">×</button>
                </td>
              </template>

              <!-- 换粉行 -->
              <template v-else>
                <td></td>
                <td>{{ i + 1 }}</td>
                <td>
                  <span class="tag tag-change">{{ $t(row.ref.preparation ? 'mes.shopOrderReport.preparation' : 'mes.shopOrderReport.powderChange') }}</span>
                </td>
                <td class="product-cell change-note-cell">
                  <el-input v-model="row.ref.note" size="small" class="new-order-input change-note-input" :placeholder="$t(row.ref.preparation ? 'mes.shopOrderReport.preparationNote' : 'mes.shopOrderReport.powderChangeNoteOptional')" />
                </td>
                <td colspan="4" class="change-time-cell">
                  {{ $t(row.ref.preparation ? 'mes.shopOrderReport.preparationTime' : 'mes.shopOrderReport.powderChangeTime') }}
                  <el-input-number v-model="row.ref.minutes" :min="0" :controls="false" size="small" class="c-minutes" />
                  {{ $t('common.label.minutes') }}
                </td>
                <!-- 补齐至表格总列数 13，保证操作列与普通行对齐。 -->
                <td colspan="4"></td>
                <td>
                  <span class="drag-handle" :title="$t('mes.shopOrderReport.dragToReorder')">⠿</span>
                  <button class="del-order" :title="$t(row.ref.preparation ? 'mes.shopOrderReport.removePreparation' : 'mes.shopOrderReport.removePowderChange')" @click="removeRow(row.key)">×</button>
                </td>
              </template>
            </tr>
            <tr v-if="!rowOrder.length">
              <td colspan="13" class="empty">{{ $t('mes.shopOrderReport.noMatchingOrdersAddAWorkOrderOrPowderChange') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="report-footer">
        <div class="foot-stats" v-html="footStatsHtml"></div>
        <div class="footer-actions">
          <span class="muted draft-status">{{ draftStatus }}</span>
          <el-button v-if="hasLocalDraft" type="warning" plain @click="loadCachedDraft">{{ $t('mes.shopOrderReport.loadDraft') }}</el-button>
          <el-button type="primary" :loading="calculating" @click="calculate">{{ $t('mes.shopOrderReport.calculateSchedule') }}</el-button>
        </div>
      </div>
    </div>
    <div class="card task-record-card">
      <div class="condition-head">
        <div>
          <div class="condition-title">{{ $t('mes.shopOrderReport.productionEntries') }}</div>
        </div>
        <div class="record-head-actions">
          <el-button size="small" :disabled="!reportBatch" :loading="recordsLoading" @click="loadTaskRecords()">{{ $t('common.action.refresh') }}</el-button>
        </div>
      </div>
      <div v-if="submittedReportGroups.length" class="report-status-toolbar report-status-toolbar-main">
        <div class="report-status-filters">
          <el-check-tag :checked="reportStatusFilter === 'all'" @click="selectReportStatusFilter('all')">{{ $t('common.fields.all') }} {{ submittedReports.length }}</el-check-tag>
          <el-check-tag v-for="group in submittedReportGroups" :key="group.status" :checked="reportStatusFilter === group.status" @click="selectReportStatusFilter(group.status)"> {{ formatReportStatus(group.status) }} {{ group.rows.length }}</el-check-tag>
        </div>
        <span class="muted">{{ selectedReportCount ? `${$t('common.label.selected')} ${selectedReportCount} ${$t('common.label.records')}` : $t('mes.auto.actionsAfterSelectingLabor_b60e8f') }}</span>
        <div class="report-status-group-actions">
          <el-button v-if="selectedReportActionRow && playActionLabel(selectedReportActionRow)" size="small" type="primary" :disabled="reportActionLoading || !selectedReportCount" @click="batchPlayShopOrderReport(selectedReportActionStatus)">
            {{ playActionLabel(selectedReportActionRow) }}
          </el-button>
          <el-button v-if="selectedReportActionRow && replayActionLabel(selectedReportActionRow)" size="small" type="danger" plain :disabled="reportActionLoading || !selectedReportCount" @click="batchReplayShopOrderReport(selectedReportActionStatus)">
            {{ replayActionLabel(selectedReportActionRow) }}
          </el-button>
        </div>
      </div>
      <div v-loading="recordsLoading">
        <div v-for="group in visibleReportGroups" :key="group.status" class="report-status-group">
          <div class="report-status-group-head">
            <div class="report-status-group-title">
              <el-checkbox v-if="group.rows.some((row) => canSelectReport(row))" :model-value="isReportGroupAllSelected(group)" :indeterminate="isReportGroupIndeterminate(group)" :disabled="reportActionLoading" @change="toggleReportGroupSelect(group, Boolean($event))" />
              <span>{{ formatReportStatus(group.status) }}</span>
              <span class="muted">{{ group.rows.length }} {{ $t('common.label.records') }}</span>
              <span v-if="selectedReportsOf(group.status).length" class="muted">{{ $t('common.label.selected') }} {{ selectedReportsOf(group.status).length }}</span>
            </div>
          </div>
          <el-table :data="group.rows" border fit>
            <el-table-column width="48" align="center">
              <template #default="scope">
                <el-checkbox :model-value="isReportSelected(scope.row)" :disabled="reportActionLoading || !canSelectReport(scope.row)" @change="toggleReportSelect(scope.row, Boolean($event))" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.status')" min-width="180">
              <template #default="scope">{{ formatReportStatus(scope.row.status) }}</template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.workOrderNumber')" prop="shopOrder" min-width="165" />
            <el-table-column :label="$t('common.fields.workCenter')" prop="workCenter" min-width="100" />
            <el-table-column :label="$t('common.fields.productionStartTime')" prop="startDateTime" min-width="170">
              <template #default="scope">{{ formatRecordTime(scope.row.startDateTime) }}</template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.completionTime')" prop="endDateTime" min-width="170">
              <template #default="scope">{{ formatRecordTime(scope.row.endDateTime) }}</template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.goodQuantity')" prop="qtyReport" width="90" />
            <el-table-column :label="$t('mes.shopOrderReport.defectQuantity')" prop="qtyScrapped" width="90" />
            <el-table-column :label="$t('common.fields.elapsedTime')" prop="totalDuration" min-width="100" />
            <el-table-column :label="$t('common.fields.breakDuration')" prop="restDuration" min-width="100" />
            <el-table-column :label="$t('common.fields.operationDuration')" prop="loadDuration" min-width="100" />
            <el-table-column :label="$t('common.fields.loadTime')" prop="effectiveDuration" min-width="100" />
            <el-table-column :label="$t('common.fields.validityPeriod')" prop="effectiveDuration" min-width="100" />
          </el-table>
        </div>
        <el-empty v-if="!visibleReportGroups.length" :description="$t('mes.shopOrderReport.noProductionEntries')" />
      </div>
    </div>
    <div class="card task-record-card">
      <div class="condition-head">
        <div>
          <div class="condition-title">{{ $t('mes.shopOrderReport.downtimeRecords') }}</div>
        </div>
        <div class="record-head-actions">
          <el-button size="small" type="danger" plain :disabled="abnormalActionLoading || !selectedAbnormalCount" @click="deleteSelectedAbnormalRecords">{{ $t('common.action.delete') }}</el-button>
        </div>
      </div>
      <el-table v-loading="recordsLoading" :data="abnormalRecords" border fit :empty-text="$t('mes.shopOrderReport.noDowntimeRecords')">
        <el-table-column width="48" align="center">
          <template #header>
            <el-checkbox :model-value="isAllAbnormalSelected" :indeterminate="isAbnormalIndeterminate" :disabled="abnormalActionLoading || !abnormalRecords.length" @change="toggleAllAbnormalSelect(Boolean($event))" />
          </template>
          <template #default="scope">
            <el-checkbox :model-value="isAbnormalSelected(scope.row)" :disabled="abnormalActionLoading" @change="toggleAbnormalSelect(scope.row, Boolean($event))" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workCenter')" min-width="140">
          <template #default="scope">{{ displayBoValue(scope.row.workCenterBo) }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workOrderNumber')" min-width="160">
          <template #default="scope">{{ displayBoValue(scope.row.shopOrderBo) }}</template>
        </el-table-column>

        <el-table-column :label="$t('common.label.downtimeStart')" min-width="170">
          <template #default="scope">{{ formatRecordTime(scope.row.shutdownStartTime) }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.label.downtimeEnd')" min-width="170">
          <template #default="scope">{{ formatRecordTime(scope.row.shutdownEndTime) }}</template>
        </el-table-column>
        <el-table-column :label="$t('mes.common.downtimeCategory')" min-width="140">
          <template #default="scope">
            <dict-tag :options="mes_abnormal_class" :value="scope.row.abnormalClass" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('mes.common.downtimeType')" min-width="120">
          <template #default="scope">
            <dict-tag :options="mes_abnormal_type" :value="scope.row.abnormalType" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.downtimeReason')" min-width="140">
          <template #default="scope">
            <dict-tag :options="mes_shutdown_reason" :value="scope.row.shutdownReason" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.remark')" prop="remark" min-width="100" />
      </el-table>
    </div>
    <SprayWorkOrderPlanDialog ref="planDialogRef" @plan-select-call-back="planSelectCallBack" />
    <ShopOrderDialog inline-feedback ref="shopOrderDialogRef" :pod-config="outPodConfig" @shop-order-call-back="shopOrderCallBack" />
    <ResourceDialog inline-feedback ref="resourceDialogRef" @resource-call-back="resourceCallBack" />
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { type ComponentInternalInstance, computed, getCurrentInstance, inject, ref, toRefs } from 'vue';
import { SPRAY_SCHEDULE_CONTEXT } from './sprayScheduleContext';
import SprayWorkOrderPlanDialog from '@/views/mes/sprayWorkOrderPlan/components/sprayWorkOrderPlanDialog.vue';
import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ResourceDialog from '@/views/mes/workpanel/components/resourceDialog.vue';
import { Search } from '@element-plus/icons-vue';
import { workPanelDateTimeShortcuts } from '@/views/mes/workpanel/utils/workPanelDateTimeShortcuts';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_abnormal_class, mes_abnormal_type, mes_shutdown_reason } = toRefs<any>(proxy?.useDict('mes_abnormal_class', 'mes_abnormal_type', 'mes_shutdown_reason'));

const state = inject(SPRAY_SCHEDULE_CONTEXT);
if (!state) throw new Error('spray schedule context is not provided');
const {
  feedback,
  selectedBatchLabel,
  selectedResource,
  filterForm,
  shiftOptions,
  startTime,
  endTime,
  defectIncluded,
  allocMode,
  orderCountLabel,
  footStatsHtml,
  rowOrder,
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
  isDone,
  onDoneChange,
  manualOf,
  previewCalc,
  removeRow,
  addManualOrder,
  addPreparation,
  addChangeover,
  qtyAllPlan,
  draftStatus,
  hasLocalDraft,
  loadCachedDraft,
  calculating,
  calculate,
  chooseBatch,
  scheduleRows,
  reportBatch,
  submittedReports,
  submittedReportGroups,
  visibleReportGroups,
  reportStatusFilter,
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
  batchPlayShopOrderReport,
  batchReplayShopOrderReport
} = state;

/** 将接口时间统一显示为 yyyy-MM-dd HH:mm:ss。 */
const formatRecordTime = (value: any) => {
  const text = String(value || '').replace('T', ' ');
  return text ? (text.length > 19 ? text.slice(0, 19) : text) : '';
};

/** 报工状态两段文案，按 status 映射后用当前语言的标点拼接。 */
const REPORT_STATUS_KEYS: Record<number, [string, string]> = {
  0: ['mes.shopOrderReport.sprayReport.mesStarted', 'mes.lineLeader.pendingMes'],
  1: ['mes.lineLeader.reported', 'mes.lineLeader.pendingUpload'],
  2: ['mes.lineLeader.locked', 'mes.lineLeader.pendingResponse'],
  3: ['mes.lineLeader.finished', 'mes.lineLeader.closed'],
  4: ['mes.lineLeader.failed', 'mes.shopOrderReport.sprayReport.pendingMesProcessing'],
  5: ['mes.lineLeader.revoked', 'mes.shopOrderReport.sprayReport.pendingSapProcessing'],
  6: ['mes.lineLeader.reverseLock', 'mes.lineLeader.pendingResponse'],
  7: ['mes.lineLeader.sapReversed', 'mes.shopOrderReport.sprayReport.pendingMesProcessing'],
  8: ['mes.lineLeader.reverseFailed', 'mes.shopOrderReport.sprayReport.pendingMesProcessing'],
  [-1]: ['mes.lineLeader.deleted', 'mes.shopOrderReport.sprayReport.notOperable']
};

const formatReportStatus = (status: any) => {
  const pair = REPORT_STATUS_KEYS[Number(status)];
  if (!pair) return '';
  return translateMessage('mes.shopOrderReport.sprayReport.statusPair', {
    first: translateMessage(pair[0]),
    second: translateMessage(pair[1])
  });
};

const planDialogRef = ref<InstanceType<typeof SprayWorkOrderPlanDialog>>();
const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const resourceDialogRef = ref<InstanceType<typeof ResourceDialog>>();
const outPodConfig = ref<Record<string, any>>({
  statusList: ['NEW', 'RELEASABLE', 'RELEASED', 'ACTIVE'],
  shopOrderTypeList: ['PRODUCTION', 'PRODUCTION-ZZ', 'REWORK', 'REWORK-CJ']
});
/** 打开工单下达页面使用的工单选择弹框。 */
const openShopOrderDialog = () => {
  shopOrderDialogRef.value?.openDialog();
};

const openResourceDialog = () => {
  resourceDialogRef.value?.openDialog();
};

const resourceCallBack = (data: any) => {
  selectedResource.value = data;
};

/** 选择工单后转换为报工明细中的手工工单行。 */
const shopOrderCallBack = (data: any) => {
  const orderNo = String(data?.shopOrder || '').trim();
  if (!orderNo) {
    feedback.warning(translateMessage('mes.shopOrderReport.selectWorkOrderNumber'));
    return;
  }
  const duplicated = rowOrder.value.some((row: any) => {
    const current = row.type === 'import' ? row.ref?.workOrderNo : manualOf(row.key)?.order_no;
    return String(current || '').trim() === orderNo;
  });
  if (duplicated) {
    feedback.warning(`${translateMessage('common.fields.workOrder')} ${orderNo} ${translateMessage('mes.auto.alreadyInTheLabor_d81871')}`);
    return;
  }
  addManualOrder({
    order_no: orderNo,
    product_name: data?.itemDesc || data?.plannedItem || data?.item || '',
    material_code: data?.plannedItem || data?.item || '',
    plan_qty: Number(data?.qtyToBuild || 0),
    qty_done: Number(data?.qtyDone ?? data?.qty_done ?? 0),
    capacity: Number(data?.standardCapacity || 0),
    standard_person_number: Number(data?.standardPersonNumber || 0),
    good_qty: 0,
    defect_qty: 0,
    user_input: 1,
    note: ''
  });
  feedback.success(`${translateMessage('mes.auto.addedToWorkOrder_7f56fa')} ${orderNo}`);
};

const previewOf = (row: any) => previewCalc.value.get(row.key);

const scheduleOf = (row: any) => {
  const rows = scheduleRows.value || [];
  if (row.type === 'change') return null;
  const detailId = row.type === 'import' ? row.ref.id : null;
  const orderNo = row.type === 'import' ? row.ref.workOrderNo : manualOf(row.key)?.order_no;
  return rows.find((item: any) => item.kind === 'production' && ((detailId != null && String(item.id) === String(detailId)) || (orderNo && String(item.work_order_no) === String(orderNo)))) || null;
};

const selectableRows = computed(() => rowOrder.value.filter((row: any) => row.type === 'import' || row.type === 'manual'));
const allRowsDone = computed(() => selectableRows.value.length > 0 && selectableRows.value.every((row: any) => isDone(row)));
const someRowsDone = computed(() => selectableRows.value.some((row: any) => isDone(row)));

/** 表头复选框：统一切换“取实际/取计划”，换粉行不参与选择。 */
const toggleAllDone = (checkedValue: boolean) => {
  const checked = checkedValue ? 1 : 0;
  selectableRows.value.forEach((row: any) => {
    if (row.type === 'import') draftOf(row.ref.id).user_input = checked;
    else {
      const manual = manualOf(row.key);
      if (manual) manual.user_input = checked;
    }
  });
};

/** 打开工单计划选择弹框 */
const openPlanDialog = () => {
  planDialogRef.value?.openDialog();
  planDialogRef.value?.handleQuery();
};

/** 选择工单计划回调 */
const planSelectCallBack = (record: any) => {
  chooseBatch(record);
};
</script>
