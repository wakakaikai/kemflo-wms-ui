<!-- views/allocation/components/WorkOrderBomDialog.vue -->
<template>
  <el-dialog v-model="visible" :title="`${dialogCopy.title} - ${dialogTitleSuffix}`" width="100%" destroy-on-close>
    <div class="order-bom-dialog">
      <el-alert v-if="isPrepMode" type="warning" :closable="false" show-icon class="prep-tip">
        <template #title>{{ $t('wms.auto.materialPreparationRequirementDescriptio_fbf889') }}</template> {{ $t('wms.auto.theQuantityOfMaterials_de8ce9') }} </el-alert>
      <el-alert v-else-if="isAutoWarehouseIssueMode" type="success" :closable="false" show-icon class="prep-tip">
        <template #title>{{ $t('wms.auto.automatedWarehouseMaterialIssue_4760b4') }}</template> {{ $t('wms.auto.onlyMaterialsFromThe_86d26c') }} <strong>{{ effectiveAutoWarehouseCodes.join('、') }}</strong> {{ $t('wms.auto.andMaterialsWithAvailable_1e18e4') }} </el-alert>
      <!-- 工单基本信息 -->
      <div v-if="isMultiWorkOrderMode" class="order-summary">
        <el-table :data="effectiveWorkOrders" border size="small" max-height="160">
          <el-table-column type="index" :label="$t('common.fields.sequenceNumber')" width="56" />
          <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="120" />
          <el-table-column prop="item" :label="$t('common.fields.productItemNumber')" min-width="140" show-overflow-tooltip />
          <el-table-column prop="itemDesc" :label="$t('common.fields.productDescription')" min-width="160" show-overflow-tooltip />
          <el-table-column :label="$t('common.fields.plannedQuantity')" width="120">
            <template #default="{ row }">{{ row.plannedQty }} {{ row.unit }}</template>
          </el-table-column>
          <el-table-column prop="plannedStartDate" :label="$t('wms.auto.plannedStart_d70af8')" width="110" />
          <el-table-column :label="$t('common.fields.priority')" width="80" align="center">
            <template #default="{ row }"><priority-badge :priority="row.priority || 0" /></template>
          </el-table-column>
        </el-table>
        <p class="merged-prep-hint">{{ $t('wms.auto.theSharedMaterialsAre_bac03d') }}</p>
      </div>
      <div v-else class="order-summary">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item :label="$t('common.fields.productItemNumber')">
            {{ workOrder?.item }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.productDescription')">
            {{ workOrder?.itemDesc }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.plannedQuantity')"> {{ workOrder?.plannedQty }} {{ workOrder?.unit }} </el-descriptions-item>
          <el-descriptions-item :label="dialogCopy.setCountLabel">
            <el-input-number v-model="issueSetCount" :min="0" :max="workOrder?.plannedQty || 0" :precision="0" :step="1" controls-position="right" size="small" class="issue-set-input" />
            <span class="issue-set-hint">/ {{ workOrder?.plannedQty }} {{ workOrder?.unit }}</span>
          </el-descriptions-item>
          <el-descriptions-item :label="$t('wms.auto.plannedStart_d70af8')">
            {{ workOrder?.plannedStartDate }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('wms.auto.plannedCompletion_ea4031')">
            {{ workOrder?.plannedEndDate }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.deliveryDate')">
            {{ workOrder?.soDeliveryDate }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.priority')">
            <priority-badge :priority="workOrder?.priority || 0" />
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- BOM物料列表 -->
      <div class="bom-list">
        <div class="bom-header">
          <div>
            <span class="header-title">{{ $t('wms.auto.bomBillOfMaterials_8611bb') }}</span>
            <span class="header-hint">{{ dialogCopy.listHint }}</span>
          </div>
          <div class="header-toolbar">
            <el-input v-model="materialCodeKeyword" :placeholder="$t('common.fields.materialCode')" clearable size="small" class="material-code-filter" />
            <span class="filter-label">{{ $t('wms.auto.itemType_0816ac') }}</span>
            <el-radio-group v-model="partSizeFilter" size="small" @change="onPartSizeFilterChange">
              <el-radio-button label="">{{ $t('common.fields.all') }}</el-radio-button>
              <el-radio-button label="LARGE">{{ $t('wms.auto.largeItem_ae7b83') }}</el-radio-button>
              <el-radio-button label="SMALL">{{ $t('wms.auto.smallItem_9a830f') }}</el-radio-button>
            </el-radio-group>
            <span class="filter-label">{{ $t('wms.auto.filterItemsAlreadyDispatched_d2c53f') }}</span>
            <el-switch v-model="hideFullyIssued" size="small" @change="onHideFullyIssuedChange" />
            <span class="selection-hint">{{ $t('common.label.selected') }} {{ selectedBomRows.length }} {{ $t('wms.auto.show_97a75a') }} {{ displayBomList.length }} {{ $t('wms.auto.type_f09a89') }}</span>
          </div>
          <div class="header-actions">
            <el-button v-if="!isMultiWorkOrderMode" size="small" @click="applyIssueSetCount">{{ $t('wms.allocation.fillBySets') }}</el-button>
            <el-button size="small" @click="clearAllIssue">{{ $t('wms.allocation.resetCurrentQuantities') }}</el-button>
            <el-button size="small" @click="checkInventory">
              <el-icon><Search /></el-icon>{{ $t('wms.common.checkStock') }}
            </el-button>
          </div>
        </div>

        <el-table ref="bomTableRef" v-loading="bomLoading" :element-loading-text="$t('wms.auto.loading_514c33')" :data="displayBomList" border stripe :max-height="400" size="small" :row-key="resolveBomTableRowKey" @selection-change="onBomSelectionChange">
          <el-table-column type="selection" width="48" reserve-selection :selectable="isRowSelectable" />
          <el-table-column :label="$t('wms.common.inventory')" width="52" align="center" fixed="left">
            <template #default="{ row }">
              <inventory-status :material="row" />
            </template>
          </el-table-column>
          <el-table-column type="index" :label="$t('common.fields.sequenceNumber')" width="60" />
          <el-table-column v-if="isMultiWorkOrderMode" prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="118" fixed="left" />
          <el-table-column prop="componentMaterial" :label="$t('common.fields.materialCode')" min-width="120" sortable />
          <el-table-column prop="componentDesc" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
          <el-table-column :label="$t('common.fields.requiredQuantity')" min-width="110" align="right">
            <template #default="{ row }">
              {{ formatQtyWithUnit(row.componentQty, row.inventoryUnit) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('wms.common.materialsIssued')" min-width="110" align="right">
            <template #default="{ row }">
              {{ formatQtyWithUnit(row.issuedQty, row.inventoryUnit) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('wms.auto.appointmentMade_7eb895')" min-width="110" align="right">
            <template #default="{ row }">
              {{ formatQtyWithUnit(row.reservedQty, row.inventoryUnit) }}
            </template>
          </el-table-column>
          <el-table-column :label="dialogCopy.qtyColumnLabel" min-width="150" align="right">
            <template #default="{ row }">
              <issue-qty-dual-input v-if="isPrepMode || isIssueQtyEditing(row)" :row="row" :disabled="!canEditIssueQty(row)" :max-issue-qty="resolveIssueQtyMax(row)" :autofocus="!isPrepMode" @change="(val: number) => onIssueQtyChange(row, val)" @unit-change="(altUnit: string) => onIssueUnitChange(row, altUnit)" @blur="stopIssueQtyEditing" />
              <span v-else class="issue-qty-display" :class="{ 'is-editable': canEditIssueQty(row) }" :title="canEditIssueQty(row) ? $t('wms.auto.doubleClickToEdit_2b3099') : undefined" @dblclick="startIssueQtyEditing(row)">
                {{ formatQtyWithUnit(row.issueQty, row.inventoryUnit) }}
              </span>
            </template>
          </el-table-column>
          <!--          <el-table-column label="库存单位数量" width="120" align="right">
            <template #default="{ row }">
              {{ formatQty(calcIssueInventoryQty(row)) }}
              <span v-if="getRowBaseUnit(row)" class="unit">{{ getRowBaseUnit(row) }}</span>
            </template>
          </el-table-column>-->
          <el-table-column v-if="isAutoWarehouseIssueMode" :label="$t('wms.auto.automatedWarehouseAvailable_78af24')" width="110" align="right">
            <template #default="{ row }">
              <span :class="{ 'text-muted': !(row.autoWarehouseAvailableQty > 0) }">
                {{ formatQty(row.autoWarehouseAvailableQty) }}
              </span>
              <el-tag v-if="!(row.autoWarehouseAvailableQty > 0)" type="info" size="small">{{ $t('wms.auto.cannotBeShipped_fbc532') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('wms.common.kitCompletionRate')" width="100">
            <template #default="{ row }">
              <kit-rate-indicator :material="row" />
            </template>
          </el-table-column>
          <el-table-column :label="$t('wms.common.recommendationDetails')" min-width="300">
            <template #default="{ row, $index }">
              <template v-if="getRecommendItems(row, $index).length">
                <div v-for="(pick, lineIndex) in getRecommendItems(row, $index)" :key="lineIndex" class="recommend-pick-row" :class="{ 'is-other-line': pick.isOtherLine }" :title="pick.isOtherLine ? $t('wms.auto.otherLineSideWarehouses_fe9740') : undefined">
                  <span class="pick-loc" :title="pick.location">{{ pick.location }}</span>
                  <!--                  <span class="pick-batch" :title="pick.batch">{{ pick.batch }}</span>-->
                  <dict-tag class="pick-inventory-type" :options="wms_inventory_special_flag" :value="pick.specialInventoryFlag" />
                  <span class="pick-qty">{{ formatQtyWithUnit(pick.qty, pick.unit) }}</span>
                </div>
              </template>
              <span v-else class="text-muted">{{ $t('wms.common.noRecommendations') }}</span>
            </template>
          </el-table-column>
          <!--          <el-table-column v-if="showSpecialInventoryColumn" label="特殊库存" width="120" align="center">
            <template #default="{ row }">
              <el-popover v-if="bomRequiresSalesOrderInventory(row)" trigger="click" width="260" placement="top">
                <template #reference>
                  <el-tag type="warning" size="small" class="so-inventory-tag">E 销售订单库存</el-tag>
                </template>
                <div class="so-inventory-popover">
                  <div>销售订单：{{ row.salesOrderNo || '-' }}</div>
                  <div>项次：{{ row.salesOrderItem || '-' }}</div>
                </div>
              </el-popover>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>-->
          <el-table-column :label="$t('common.fields.inventoryInformation')" width="160">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="openLocationRecommend(row)">{{ $t('wms.common.systemRecommendation') }}</el-button>
              <el-button type="primary" link size="small" @click="openLocationQuery(row)">{{ $t('wms.common.checkInventory') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 库存分析 -->
      <div v-if="inventoryAnalysis" class="inventory-analysis">
        <div class="analysis-header">
          <span class="header-title">{{ $t('wms.auto.inventoryAnalysis_efef1f') }}</span>
          <el-tag :type="getAnalysisTagType(inventoryAnalysis.kitRate)"> {{ $t('wms.auto.completenessRate_e2e13c') }} {{ (inventoryAnalysis.kitRate * 100).toFixed(1) }}% </el-tag>
        </div>

        <el-row :gutter="20" class="analysis-stats">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-label">{{ $t('wms.auto.totalNumberOfMaterials_bae10b') }}</div>
              <div class="stat-value">{{ inventoryAnalysis.totalMaterials }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-label">{{ $t('wms.auto.completeSetOfMaterials_1022f6') }}</div>
              <div class="stat-value text-success">
                {{ inventoryAnalysis.kittedMaterials }}
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-label">{{ $t('wms.auto.partiallyMissingMaterials_870da0') }}</div>
              <div class="stat-value text-warning">
                {{ inventoryAnalysis.partialMaterials }}
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-label">{{ $t('wms.auto.completeShortageOfMaterials_e8013c') }}</div>
              <div class="stat-value text-danger">
                {{ inventoryAnalysis.shortageMaterials }}
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- 缺料明细 -->
        <div v-if="shortageMaterials.length > 0" class="shortage-detail">
          <div class="detail-title">{{ $t('wms.auto.materialShortageDetails_ada3b3') }}</div>
          <el-table :data="shortageMaterials" border size="small">
            <el-table-column v-if="isMultiWorkOrderMode" prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" width="118" />
            <el-table-column prop="componentMaterial" :label="$t('common.fields.materialCode')" min-width="110" />
            <el-table-column prop="componentDesc" :label="$t('common.fields.materialDescription')" min-width="140" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.stockType')" width="100" align="center">
              <template #default="{ row }">
                <dict-tag :options="wms_inventory_special_flag" :value="row.specialInventoryFlag" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.requiredQuantity')" min-width="110" align="right">
              <template #default="{ row }">{{ formatQtyWithUnit(row.requiredQty, row.inventoryUnit) }}</template>
            </el-table-column>
            <el-table-column :label="$t('common.label.availableStock')" min-width="110" align="right">
              <template #default="{ row }">{{ formatQtyWithUnit(row.availableQty, row.inventoryUnit) }}</template>
            </el-table-column>
            <el-table-column :label="$t('wms.common.shortageQuantity')" min-width="110" align="right">
              <template #default="{ row }">
                <span class="text-danger">{{ formatQtyWithUnit(row.issueShortageQty, row.issueUnit) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="bom-dialog-footer">
        <span v-if="totalIssueQty >= 0" class="footer-summary">{{ dialogCopy.footerSummary }} {{ totalIssueQty }} {{ $t('wms.auto.typesOfMaterials_b95a7e') }}</span>
        <div class="dialog-footer">
          <el-button v-if="!isPrepMode" @click="handleClose">{{ $t('common.action.close') }}</el-button>
          <el-button type="success" :disabled="!workOrder?.workOrderNo" @click="saveMaterialIssues">{{ dialogCopy.saveBtn }}</el-button>
        </div>
      </div>
    </template>
  </el-dialog>

  <!-- 库位详情对话框 -->
  <location-detail-dialog v-model="showLocationDialog" :material="selectedMaterial" :work-order-no="workOrder?.workOrderNo" :mode="locationDialogMode" :peer-reserved-inventory-qty="locationPeerReservedQty" :peer-location-picks="locationPeerPicks" :base-location-rows="locationDialogMode === 'recommend' ? locationBaseRows : undefined" :allow-shortage-confirm="isPrepMode" @confirm="onLocationConfirm" />
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, computed, watch, nextTick, getCurrentInstance, toRefs } from 'vue';
import type { TableInstance } from 'element-plus';
import { ElMessage } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import { formatQtyWithUnit } from '@/utils/ruoyi';

import type { WorkOrderVO, WorkOrderBomVO, WorkOrderMaterialIssueLine, MaterialLocationRow } from '@/api/wms/allocation/types';
import WorkOrderApi from '@/api/wms/allocation/index';
import InventoryApi from '@/api/wms/allocation/index';
import {
  applyIssueUnitSelection,
  bomRowsToIssueLines,
  bomRowsToIssueLinesByWorkOrder,
  buildSavedIssueLineMatcher,
  calcIssueQtyBySet,
  calcDefaultIssueQty,
  calcDefaultPrepIssueQty,
  calcMaxIssueQty,
  calcPrepMaxIssueQty,
  clampIssueQty,
  buildInventoryCheckLineResultIndex,
  refreshBomRowRecommendations,
  resolveInventoryCheckLineResultForBom,
  collectPeerLocationPicks,
  getBomRecommendInfoItems,
  getBomRowKey,
  getOrderRequiredQty,
  getPeerReservedInventoryQty,
  initBomIssueRow,
  initBomPrepIssueRow,
  needsIssue,
  issueQtyToInventoryQty,
  inventoryQtyToIssueQty,
  normalizePartSizeType,
  buildInventoryAnalysisFromRows,
  refreshBomMaterialPoolMetrics,
  resolveBomBaseUnit,
  resolveBomIssueConversionRatio,
  resolveLocationPickKey,
  resolveRowAvailableQty,
  parseAutoWarehousesFromCheckData,
  parseInventoryCheckPayload,
  normalizeCheckInventoryLocationRows,
  bomRequiresSalesOrderInventory,
  orderRequiresSalesOrderInventory,
  resolveBomSalesOrderConstraint,
  resolveBomRowPoolQtyFromCheck,
  resolveDemandRowInventoryFlag,
  resolveShortageInventoryType,
  enrichLocationRowsWithSalesOrderDefaults
} from '@/api/wms/allocation/index';
import PriorityBadge from './PriorityBadge.vue';
import InventoryStatus from './InventoryStatus.vue';
import IssueQtyDualInput from './IssueQtyDualInput.vue';
import KitRateIndicator from './KitRateIndicator.vue';
import LocationDetailDialog, { type LocationDialogMode } from './LocationDetailDialog.vue';

export type BomDialogMode = 'issue' | 'prep';

interface Props {
  modelValue: boolean;
  workOrder: WorkOrderVO | null;
  /** 合并备料：按序号排列的多个工单 */
  workOrders?: WorkOrderVO[];
  /** 已保存的部分发料/备料数量 */
  materialIssues?: WorkOrderMaterialIssueLine[];
  /** 合并备料：各工单已保存的备料行 */
  materialIssuesByWorkOrder?: Record<string, WorkOrderMaterialIssueLine[]>;
  /** issue=261领料扣料；prep=平面仓备料需求计划 */
  mode?: BomDialogMode;
  /** 自动仓发料：限定可发料的仓别编码（如 A001） */
  restrictWarehouseCodes?: string[];
  /** 需求人工号（库存检查 /inventoryDetail/checkInventory） */
  demandUserNo?: string;
  /** 打开时按物料编码预过滤 BOM 列表（单行调整） */
  initialMaterialCode?: string;
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'issue',
  workOrders: undefined,
  materialIssuesByWorkOrder: undefined,
  restrictWarehouseCodes: undefined,
  demandUserNo: undefined,
  initialMaterialCode: undefined
});

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag'));

const isMultiWorkOrderMode = computed(() => (props.workOrders?.length ?? 0) > 1);

const effectiveWorkOrders = computed(() => {
  if (props.workOrders?.length) return props.workOrders;
  return props.workOrder ? [props.workOrder] : [];
});

const dialogTitleSuffix = computed(() => {
  const orders = effectiveWorkOrders.value;
  if (!orders.length) return '-';
  if (orders.length === 1) return orders[0].workOrderNo;
  return `${orders.length}个工单（${orders.map((o) => o.workOrderNo).join('、')}）`;
});

const resolveSavedIssuesForOrder = (workOrderNo: string) => {
  const fromMap = props.materialIssuesByWorkOrder?.[workOrderNo];
  if (fromMap?.length) return fromMap;
  if (props.workOrder?.workOrderNo === workOrderNo) return props.materialIssues;
  return undefined;
};

/** 是否为备料模式（prep），否则为领料模式（issue） */
const isPrepMode = computed(() => props.mode === 'prep');
const apiAutoWarehouseCodes = ref<string[]>([]);
/** 生效的自动仓编码列表（优先取库存接口返回，否则用 props 限制） */
const effectiveAutoWarehouseCodes = computed(() => (apiAutoWarehouseCodes.value.length ? apiAutoWarehouseCodes.value : props.restrictWarehouseCodes || []));
/** 是否为自动仓 261 领料模式 */
const isAutoWarehouseIssueMode = computed(() => !isPrepMode.value && effectiveAutoWarehouseCodes.value.length > 0);
/** 自动仓编码集合（大写），用于库位仓别判断 */
const autoWarehouseCodeSet = computed(() => new Set(effectiveAutoWarehouseCodes.value.map((c) => String(c).trim().toUpperCase()).filter(Boolean)));

/** 弹框文案：备料与领料模式下的标题、列名、提示语 */
const dialogCopy = computed(() =>
  isPrepMode.value
    ? {
        title: translateMessage('wms.auto.workOrderMaterialPreparation_ccd3f7'),
        setCountLabel: translateMessage('wms.auto.numberOfMaterialPreparation_612a43'),
        listHint: translateMessage('wms.auto.pleaseSelectTheMaterials_bbf74c'),
        qtyColumnLabel: translateMessage('wms.auto.materialPreparationForThis_abda87'),
        footerSummary: '本次备料',
        saveBtn: '保存备料需求',
        selectWarning: '请勾选需要备料的物料',
        qtyWarning: '请为已勾选物料填写本次备料数量',
        setCountWarning: '暂无可备料物料（待发数量为 0）',
        saveSuccess: '备料需求已保存'
      }
    : {
        title: translateMessage('wms.auto.workOrderMaterialRequisition_6782ac'),
        setCountLabel: translateMessage('wms.auto.numberOfSetsIssued_701a41'),
        listHint: translateMessage('wms.auto.theDefaultNumberOf_bce53f'),
        qtyColumnLabel: translateMessage('wms.auto.currentMaterialIssue_1452e0'),
        footerSummary: '本次发料',
        saveBtn: '保存发料数量',
        selectWarning: '请勾选需要发料的物料',
        qtyWarning: '请为已勾选物料填写本次发料数量',
        setCountWarning: '暂无可发料物料（待发数量为 0）',
        saveSuccess: '发料数量已保存'
      }
);

const emit = defineEmits<{
  'update:modelValue': [boolean];
  save: [
    {
      workOrderNo?: string;
      materialIssues?: WorkOrderMaterialIssueLine[];
      batch?: Array<{ workOrderNo: string; materialIssues: WorkOrderMaterialIssueLine[] }>;
    }
  ];
}>();

const visible = ref(false);
const showLocationDialog = ref(false);
const locationDialogMode = ref<LocationDialogMode>('recommend');
const showMaterialDialog = ref(false);
const bomTableRef = ref<TableInstance>();
const selectedBomRows = ref<WorkOrderBomVO[]>([]);
/** 同步表格勾选时跳过 selection-change 副作用（避免 clearSelection 把本次备料清零） */
const syncingBomSelection = ref(false);
/** 发料套数，默认等于工单计划数量 */
const issueSetCount = ref(0);
/** 打开弹窗初始化套数时跳过 watch 副作用 */
const skipIssueSetCountWatch = ref(false);
/** 件型筛选：空=全部 */
const partSizeFilter = ref<'' | 'LARGE' | 'SMALL'>('');
/** 物料编码关键字筛选 */
const materialCodeKeyword = ref('');
/** 开启时隐藏本次发料/备料数量为 0 的物料 */
const hideFullyIssued = ref(true);

// BOM列表
const bomList = ref<WorkOrderBomVO[]>([]);
const bomLoading = ref(false);
/** 双击进入编辑的本次备料/发料行键（同时仅一行） */
const editingIssueQtyRowKey = ref<string | null>(null);
const checkInventoryLocationCache = ref(new Map<string, MaterialLocationRow[]>());
// 库存分析
const inventoryAnalysis = ref<any>(null);
// 选中的物料
const selectedMaterial = ref<WorkOrderBomVO | null>(null);

/** 当前已勾选 BOM 行的行键集合 */
const selectedBomRowKeys = computed(() => new Set(selectedBomRows.value.map((r) => resolveBomTableRowKey(r))));

/** 解析 BOM 表格行唯一键（优先预留单号+项次，BOM 同步后 bomLineId 会变） */
const resolveBomTableRowKey = (row: WorkOrderBomVO) => {
  const index = bomList.value.findIndex((r, i) => r === row || getBomRowKey(r, i) === getBomRowKey(row));
  return getBomRowKey(row, index >= 0 ? index : undefined);
};

/** 按行键在 BOM 列表中查找对应物料行 */
const findBomRowByKey = (rowKey: string) => {
  return bomList.value.find((row, index) => getBomRowKey(row, index) === rowKey);
};

/** 刷新物料池可用量、齐套率等派生指标（刷新后按 rowKey 恢复勾选） */
const applyMaterialPoolMetrics = (options?: { ensureKeys?: string[]; dropKeys?: string[] }) => {
  const preserveKeys = new Set(selectedBomRowKeys.value);
  options?.ensureKeys?.forEach((k) => preserveKeys.add(k));
  options?.dropKeys?.forEach((k) => preserveKeys.delete(k));
  bomList.value = refreshBomMaterialPoolMetrics(bomList.value);
  void refreshAllFifoRecommendations().then(() => {
    inventoryAnalysis.value = buildInventoryAnalysisFromRows(bomList.value);
    if (preserveKeys.size > 0) {
      void resyncTableSelectionByKeys(preserveKeys);
    }
  });
};

const refreshAllFifoRecommendations = async () => {
  bomList.value = refreshBomRowRecommendations(bomList.value);
};

/** 同工单同物料备料数量变更时，清除已失效的手工库位 */
const clearSameMaterialManualLocations = (materialCode: string, workOrderNo?: string) => {
  bomList.value.forEach((row) => {
    if (row.componentMaterial !== materialCode) return;
    if (workOrderNo && row.workOrderNo !== workOrderNo) return;
    row.manualLocationSelections = undefined;
    row.locationOverrideReason = undefined;
  });
};

/** 按 rowKey 恢复表格勾选（metrics 刷新后行对象会替换） */
const resyncTableSelectionByKeys = async (keys: Set<string>) => {
  await nextTick();
  const table = bomTableRef.value;
  if (!table) return;
  syncingBomSelection.value = true;
  try {
    table.clearSelection();
    const rows: WorkOrderBomVO[] = [];
    keys.forEach((key) => {
      const row = findBomRowByKey(key);
      if (row && Number(row.issueQty ?? 0) > 0) {
        table.toggleRowSelection(row, true);
        rows.push(row);
      }
    });
    selectedBomRows.value = rows;
  } finally {
    await nextTick();
    syncingBomSelection.value = false;
  }
};

/** 当前库位弹窗对应行在 bomList 中的索引 */
const selectedMaterialIndex = () => {
  const row = selectedMaterial.value;
  if (!row) return -1;
  const key = resolveBomTableRowKey(row);
  return bomList.value.findIndex((r, i) => resolveBomTableRowKey(r) === key);
};

/** 同物料前序 BOM 行已预留的库存量（用于库位推荐扣减） */
const locationPeerReservedQty = computed(() => {
  const index = selectedMaterialIndex();
  return index >= 0 ? getPeerReservedInventoryQty(bomList.value, index) : 0;
});

/** 同物料前序 BOM 行已占用的库位明细（与列表 FIFO 共用按库位扣减） */
const locationPeerPicks = computed(() => {
  const index = selectedMaterialIndex();
  return index >= 0 ? collectPeerLocationPicks(bomList.value, index) : [];
});

/** 与 BOM 列表共用的本行 checkInventory 推荐库位（按 BOM 行，非物料级） */
const locationBaseRows = computed(() => {
  const row = selectedMaterial.value;
  if (!row) return undefined;
  if (row.checkInventoryRecommendedLocations?.length) {
    return row.checkInventoryRecommendedLocations;
  }
  const index = selectedMaterialIndex();
  const rowKey = getBomRowKey(row, index >= 0 ? index : undefined);
  return checkInventoryLocationCache.value.get(rowKey);
});

/** 按件型、是否过滤已发料与已预约筛选后的 BOM 展示列表 */
const displayBomList = computed(() => {
  let list = bomList.value;
  const keyword = String(materialCodeKeyword.value || '')
    .trim()
    .toLowerCase();
  if (keyword) {
    list = list.filter((row) =>
      String(row.componentMaterial || '')
        .toLowerCase()
        .includes(keyword)
    );
  }
  if (partSizeFilter.value) {
    list = list.filter((row) => {
      const category = normalizePartSizeType({
        sizeCategory: row.sizeCategory,
        partSizeType: row.partSizeType
      } as Record<string, unknown>);
      return category === partSizeFilter.value;
    });
  }
  if (hideFullyIssued.value) {
    list = list.filter((row) => Number(row.issueQty ?? 0) > 0);
  }
  return list;
});

/** 存在销售订单库存行时才展示特殊库存列 */
const showSpecialInventoryColumn = computed(() => displayBomList.value.some((row) => bomRequiresSalesOrderInventory(row)));

/** 当前表格展示行中，指定工单的去重物料编码（库存检查仅查这些） */
const getDisplayedMaterialCodesForOrder = (workOrderNo: string) => [...new Set(displayBomList.value.filter((bom) => bom.workOrderNo === workOrderNo).map((bom) => bom.componentMaterial))];

/** 备料模式：本次可备料数量（需求-已发料-已预约，负数取 0）> 0 */
const hasPrepQty = (row: WorkOrderBomVO) => calcDefaultPrepIssueQty(row) > 0;

/** 备料：可备料且本次数量 > 0 才可勾选；领料：按可发料行判断 */
const isRowSelectable = (row: WorkOrderBomVO) => {
  if (isPrepMode.value) {
    return hasPrepQty(row) && Number(row.issueQty ?? 0) > 0;
  }
  return isIssueRowEligible(row);
};

/** 领料模式：待发>0 且（自动仓时须有可用库存） */
const isIssueRowEligible = (row: WorkOrderBomVO) => {
  if (!needsIssue(row)) return false;
  if (isAutoWarehouseIssueMode.value) {
    return Number(row.autoWarehouseAvailableQty ?? 0) > 0;
  }
  return true;
};

/** 件型筛选变更后清理无效勾选 */
const onPartSizeFilterChange = () => {
  nextTick(() => purgeInvalidSelection());
};

/** 过滤已发料与已预约开关变更后清理无效勾选 */
const onHideFullyIssuedChange = () => {
  nextTick(() => purgeInvalidSelection());
};

/** 判断 BOM 行是否已勾选 */
const isRowSelected = (row: WorkOrderBomVO) => selectedBomRowKeys.value.has(resolveBomTableRowKey(row));

/** 备料：本次备料 > 0 才可编辑；领料：须先勾选且满足发料条件 */
const canEditIssueQty = (row: WorkOrderBomVO) => {
  if (isPrepMode.value) {
    return hasPrepQty(row);
  }
  return isRowSelected(row) && isIssueRowEligible(row);
};

/** 解析 BOM 行所属工单的计划数量 */
const resolvePlannedQtyForRow = (row: WorkOrderBomVO) => {
  const order = effectiveWorkOrders.value.find((item) => item.workOrderNo === row.workOrderNo);
  return Number(order?.plannedQty ?? props.workOrder?.plannedQty ?? 0);
};

/** 备料模式下单行本次备料上限（不受库存限制） */
const calcPrepMaxForRow = (row: WorkOrderBomVO) => calcPrepMaxIssueQty(row, issueSetCount.value, resolvePlannedQtyForRow(row));

/** 发料/备料数量钳制上限 */
const resolveIssueQtyMax = (row: WorkOrderBomVO) => (isPrepMode.value ? calcPrepMaxForRow(row) : calcMaxIssueQty(row));

/** 按当前发料/备料套数计算单行应发数量 */
const getLineIssueQtyBySet = (row: WorkOrderBomVO) => {
  const plannedQty = resolvePlannedQtyForRow(row);
  if (plannedQty <= 0) return 0;
  const setCount = Number(issueSetCount.value) > 0 ? Number(issueSetCount.value) : plannedQty;
  return calcIssueQtyBySet(row, setCount, plannedQty);
};

/** 将套数换算结果写入单行本次发料/备料数量 */
const applyIssueQtyBySet = (row: WorkOrderBomVO) => {
  if (!isPrepMode.value && !needsIssue(row)) {
    row.issueQty = 0;
    return;
  }
  row.issueQty = clampIssueQty(getLineIssueQtyBySet(row), resolveIssueQtyMax(row));
};

/** 备料模式：按待发数量预填本次备料（库存单位，需求数量-已发料数量） */
const applyPrepDefaultIssueQtyAll = () => {
  if (!isPrepMode.value) return;
  effectiveWorkOrders.value.forEach((order) => {
    const matchSaved = buildSavedIssueLineMatcher(resolveSavedIssuesForOrder(order.workOrderNo));
    bomList.value.forEach((row) => {
      if (row.workOrderNo !== order.workOrderNo) return;
      const saved = matchSaved(row);
      const hasSavedQty = saved?.issueQty != null && saved.issueQty > 0;
      if (!hasSavedQty && hasPrepQty(row)) {
        row.issueQty = clampIssueQty(calcDefaultPrepIssueQty(row), resolveIssueQtyMax(row));
      }
    });
  });
};

/** 发料/备料套数变更时批量重算已选或可发行数量 */
const onIssueSetCountChange = () => {
  if (!effectiveWorkOrders.value.length) return;
  const targets = resolveSetCountTargets();
  if (!targets.length) return;
  targets.forEach((row) => applyIssueQtyBySet(row));
  applyMaterialPoolMetrics();
};

/** 按套数填充的作用范围：备料模式作用于本次备料 > 0 的物料；领料模式有勾选时仅已勾选行 */
const resolveSetCountTargets = () => {
  if (isPrepMode.value) {
    return bomList.value.filter((row) => hasPrepQty(row));
  }
  if (selectedBomRows.value.length > 0) return [...selectedBomRows.value];
  return [...bomList.value];
};

/** 已勾选且数量大于 0 的物料行数 */
const totalIssueQty = computed(() => bomList.value.filter((row) => isRowSelected(row) && Number(row.issueQty) > 0).length);

/** 汇总当前范围内需求大于可用库存的缺料明细 */
const shortageMaterials = computed(() => {
  const scope = isPrepMode.value ? selectedBomRows.value : selectedBomRows.value.length > 0 ? selectedBomRows.value : bomList.value;
  return scope
    .filter((material) => {
      const req = getOrderRequiredQty(material);
      return req > 0 && material.availableQty !== undefined;
    })
    .map((material) => {
      const requiredQty = Number(material.componentQty ?? 0);
      const availableQty = resolveRowAvailableQty(material) ?? 0;
      const checkRequiredQty = getOrderRequiredQty(material);
      const shortageQty = Math.max(0, checkRequiredQty - availableQty);
      const inventoryUnit = getRowBaseUnit(material);
      const issueUnit = String(material.unit ?? '').trim();
      const ratio = resolveBomIssueConversionRatio(material, issueUnit);
      const issueShortageQty = inventoryQtyToIssueQty(shortageQty, ratio);
      return {
        workOrderNo: material.workOrderNo,
        componentMaterial: material.componentMaterial,
        componentDesc: material.componentDesc,
        requiredQty,
        availableQty,
        shortageQty,
        issueShortageQty,
        inventoryUnit,
        issueUnit,
        specialInventoryFlag: resolveDemandRowInventoryFlag({
          specialInventoryFlag: material.specialInventoryFlag,
          shortageInventoryType: resolveShortageInventoryType({
            salesOrderNo: material.salesOrderNo,
            salesOrderItem: material.salesOrderItem,
            specialInventoryFlag: material.specialInventoryFlag
          })
        })
      };
    })
    .filter((m) => m.shortageQty > 0);
});

/** 格式化数量显示（无效值归零） */
const formatQty = (val?: number) => {
  const n = Number(val ?? 0);
  return Number.isNaN(n) ? '0' : n;
};

/** 本次备料/发料列默认文本展示 */
const formatIssueQtyDisplay = (row: WorkOrderBomVO) => formatQtyWithUnit(row.issueQty, row.unit || row.inventoryUnit);

/** 列表内推荐明细（与系统推荐弹窗同源，含同物料前序占用扣减） */
const getRecommendItems = (row: WorkOrderBomVO, index: number) => getBomRecommendInfoItems(row, displayBomList.value, index);

const isIssueQtyEditing = (row: WorkOrderBomVO) => editingIssueQtyRowKey.value === resolveBomTableRowKey(row);

const startIssueQtyEditing = (row: WorkOrderBomVO) => {
  if (!canEditIssueQty(row)) return;
  editingIssueQtyRowKey.value = resolveBomTableRowKey(row);
};

const stopIssueQtyEditing = () => {
  editingIssueQtyRowKey.value = null;
};

/** 解析 BOM 行库存计量单位 */
const getRowBaseUnit = (row: WorkOrderBomVO) => resolveBomBaseUnit(row) || row.inventoryUnit || row.unit || '';

/** 将本次发料/备料数量换算为库存单位数量 */
const calcIssueInventoryQty = (row: WorkOrderBomVO) => issueQtyToInventoryQty(Number(row.issueQty ?? 0), row.conversionRatio);

/** 本次发料/备料数量变更：=0 时取消无效勾选 */
const onIssueQtyChange = (row: WorkOrderBomVO, val?: number) => {
  if (!canEditIssueQty(row)) {
    row.issueQty = 0;
    return;
  }
  const rowKey = resolveBomTableRowKey(row);
  const qty = clampIssueQty(val ?? 0, resolveIssueQtyMax(row));
  row.issueQty = qty;
  clearSameMaterialManualLocations(row.componentMaterial, row.workOrderNo);
  applyMaterialPoolMetrics({
    dropKeys: qty <= 0 ? [rowKey] : undefined
  });
};

/** 切换发料/备料计量单位并回写换算比例 */
const onIssueUnitChange = (row: WorkOrderBomVO, altUnit: string) => {
  if (!altUnit || !canEditIssueQty(row)) return;
  const updated = applyIssueUnitSelection(row, altUnit);
  row.unit = updated.unit;
  row.inventoryUnit = updated.inventoryUnit;
  row.conversionRatio = updated.conversionRatio;
  row.issueUnitConversionId = updated.issueUnitConversionId;
  row.issueQty = updated.issueQty;
  clearSameMaterialManualLocations(row.componentMaterial, row.workOrderNo);
  if (Number(updated.issueQty) > 0) {
    applyMaterialPoolMetrics();
  } else {
    applyMaterialPoolMetrics({ dropKeys: [resolveBomTableRowKey(row)] });
  }
};

/** 表格勾选变化：同步已选行；数量=0 不允许保持勾选 */
const onBomSelectionChange = (rows: WorkOrderBomVO[]) => {
  if (syncingBomSelection.value) return;

  const invalid = rows.filter((row) => !isRowSelectable(row));
  if (invalid.length) {
    nextTick(() => {
      invalid.forEach((row) => bomTableRef.value?.toggleRowSelection(row, false));
    });
  }

  const selected = rows.filter(isRowSelectable);
  selectedBomRows.value = selected;

  if (!isPrepMode.value) {
    const selectedKeys = new Set(selected.map((r) => resolveBomTableRowKey(r)));
    bomList.value.forEach((row) => {
      if (!selectedKeys.has(resolveBomTableRowKey(row))) {
        row.issueQty = 0;
      } else if (Number(row.issueQty ?? 0) === 0) {
        applyIssueQtyBySet(row);
      }
    });
    applyMaterialPoolMetrics();
  }
};

/** 清除本次数量为 0 的无效表格勾选 */
const purgeInvalidSelection = () => {
  const table = bomTableRef.value;
  bomList.value.forEach((row) => {
    if (!isRowSelectable(row)) {
      table?.toggleRowSelection(row, false);
    }
  });
  selectedBomRows.value = selectedBomRows.value.filter(isRowSelectable);
};

/** 从已保存备料/发料行收集表格 rowKey（用于恢复勾选） */
const buildSavedSelectionKeys = (): Set<string> => {
  const keys = new Set<string>();
  let hasSaved = false;
  effectiveWorkOrders.value.forEach((order) => {
    const issues = resolveSavedIssuesForOrder(order.workOrderNo);
    if (!issues?.length) return;
    hasSaved = true;
    const matchSaved = buildSavedIssueLineMatcher(issues);
    bomList.value.forEach((row) => {
      if (row.workOrderNo !== order.workOrderNo) return;
      const saved = matchSaved(row);
      if (saved && saved.issueQty > 0) {
        keys.add(resolveBomTableRowKey(row));
      }
    });
  });
  if (!hasSaved && props.materialIssues?.length) {
    const matchSaved = buildSavedIssueLineMatcher([...props.materialIssues]);
    bomList.value.forEach((row) => {
      const saved = matchSaved(row);
      if (saved && saved.issueQty > 0) {
        keys.add(resolveBomTableRowKey(row));
      }
    });
  }
  return keys;
};

/** 根据已保存发料/备料记录恢复表格勾选与数量 */
const syncBomTableSelection = async () => {
  await nextTick();
  const table = bomTableRef.value;
  if (!table) return;

  let toSelect: WorkOrderBomVO[] = [];
  let restoredFromSaved = false;
  effectiveWorkOrders.value.forEach((order) => {
    const issues = resolveSavedIssuesForOrder(order.workOrderNo);
    if (!issues?.length) return;
    restoredFromSaved = true;
    const matchSaved = buildSavedIssueLineMatcher(issues);
    bomList.value.forEach((row) => {
      if (row.workOrderNo !== order.workOrderNo) return;
      const saved = matchSaved(row);
      if (saved && saved.issueQty > 0) {
        row.issueQty = clampIssueQty(saved.issueQty, resolveIssueQtyMax(row));
        row.manualLocationSelections = saved.manualLocationSelections;
        row.fifoRecommendedLocations = saved.fifoRecommendedLocations;
        row.otherLineWarehouseLocations = saved.otherLineWarehouseLocations;
        row.locationOverrideReason = saved.locationOverrideReason;
        if (saved.issueUnit) {
          const updated = applyIssueUnitSelection(row, saved.issueUnit);
          row.unit = updated.unit;
          row.inventoryUnit = updated.inventoryUnit;
          row.conversionRatio = updated.conversionRatio;
          row.issueUnitConversionId = updated.issueUnitConversionId;
          row.issueQty = clampIssueQty(saved.issueQty, resolveIssueQtyMax(row));
        }
        toSelect.push(row);
      }
    });
  });
  if (!restoredFromSaved && props.materialIssues?.length) {
    const matchSaved = buildSavedIssueLineMatcher([...props.materialIssues]);
    bomList.value.forEach((row) => {
      const saved = matchSaved(row);
      if (saved && saved.issueQty > 0) {
        row.issueQty = clampIssueQty(saved.issueQty, resolveIssueQtyMax(row));
        row.manualLocationSelections = saved.manualLocationSelections;
        row.fifoRecommendedLocations = saved.fifoRecommendedLocations;
        row.otherLineWarehouseLocations = saved.otherLineWarehouseLocations;
        row.locationOverrideReason = saved.locationOverrideReason;
        toSelect.push(row);
      }
    });
    restoredFromSaved = toSelect.length > 0;
  }
  if (!restoredFromSaved) {
    toSelect = [];
  }

  const selectKeys = new Set(toSelect.map((r) => resolveBomTableRowKey(r)));
  await resyncTableSelectionByKeys(selectKeys);
};

/** 按当前套数批量填充已选或可发行发料/备料数量 */
const applyIssueSetCount = () => {
  const plannedQty = Number(props.workOrder?.plannedQty ?? effectiveWorkOrders.value[0]?.plannedQty ?? 0);
  if (!plannedQty) {
    ElMessage.warning(translateMessage('wms.allocation.invalidPlannedWorkOrderQuantity'));
    return;
  }
  const targets = resolveSetCountTargets();
  if (targets.length === 0) {
    ElMessage.warning(isPrepMode.value ? dialogCopy.value.selectWarning : dialogCopy.value.setCountWarning);
    return;
  }
  targets.forEach((row) => applyIssueQtyBySet(row));
  applyMaterialPoolMetrics();
};

/** 将已选或全部行的本次发料/备料数量清零 */
const clearAllIssue = () => {
  const targets = resolveClearIssueTargets();
  targets.forEach((row) => {
    row.issueQty = 0;
    row.manualLocationSelections = undefined;
    row.locationOverrideReason = undefined;
  });
  applyMaterialPoolMetrics();
  nextTick(() => purgeInvalidSelection());
};

/** 本次清零作用范围：有勾选时仅已勾选行，否则全部 BOM 行 */
const resolveClearIssueTargets = () => {
  if (selectedBomRows.value.length > 0) return [...selectedBomRows.value];
  return [...bomList.value];
};

/** 校验并保存本次发料/备料明细到父组件 */
const saveMaterialIssues = () => {
  if (!effectiveWorkOrders.value.length) return;
  if (selectedBomRows.value.length === 0) {
    ElMessage.warning(dialogCopy.value.selectWarning);
    return;
  }
  if (isMultiWorkOrderMode.value) {
    const byWo = bomRowsToIssueLinesByWorkOrder(bomList.value, selectedBomRowKeys.value);
    const batch = Object.entries(byWo).map(([workOrderNo, materialIssues]) => ({ workOrderNo, materialIssues }));
    if (!batch.length) {
      ElMessage.warning(dialogCopy.value.qtyWarning);
      return;
    }
    emit('save', { batch });
    ElMessage.success(dialogCopy.value.saveSuccess);
    if (isPrepMode.value) visible.value = false;
    return;
  }
  const workOrderNo = effectiveWorkOrders.value[0].workOrderNo;
  const materialIssues = bomRowsToIssueLines(bomList.value, selectedBomRowKeys.value);
  if (materialIssues.length === 0) {
    ElMessage.warning(dialogCopy.value.qtyWarning);
    return;
  }
  emit('save', { workOrderNo, materialIssues });
  ElMessage.success(dialogCopy.value.saveSuccess);
  if (isPrepMode.value) visible.value = false;
};

// 监听props变化
watch(
  () => props.modelValue,
  async (val) => {
    visible.value = val;
    if (val && effectiveWorkOrders.value.length) {
      editingIssueQtyRowKey.value = null;
      checkInventoryLocationCache.value.clear();
      apiAutoWarehouseCodes.value = [];
      skipIssueSetCountWatch.value = true;
      issueSetCount.value = props.workOrder?.plannedQty || effectiveWorkOrders.value[0]?.plannedQty || 0;
      partSizeFilter.value = '';
      materialCodeKeyword.value = String(props.initialMaterialCode || '').trim();
      hideFullyIssued.value = true;
      selectedBomRows.value = [];
      await loadBomData();
      skipIssueSetCountWatch.value = false;
    }
  },
  { immediate: true }
);

// 监听visible变化
watch(visible, (val) => {
  if (val !== props.modelValue) {
    emit('update:modelValue', val);
  }
  if (!val) editingIssueQtyRowKey.value = null;
});

watch(issueSetCount, () => {
  if (skipIssueSetCountWatch.value || !visible.value) return;
  onIssueSetCountChange();
});

const mapBomApiRow = (bom: WorkOrderBomVO, workOrderNo: string, order: WorkOrderVO, matchSaved: ReturnType<typeof buildSavedIssueLineMatcher>): WorkOrderBomVO => {
  const saved = matchSaved(bom);
  const hasSavedQty = saved?.issueQty != null && saved.issueQty > 0;
  const row = isPrepMode.value ? initBomPrepIssueRow(bom, hasSavedQty ? saved!.issueQty : undefined, saved?.issueUnit) : initBomIssueRow(bom, hasSavedQty ? saved!.issueQty : undefined, saved?.issueUnit);
  const withUnit = saved?.issueUnit ? applyIssueUnitSelection(row, saved.issueUnit) : row;
  if (hasSavedQty) {
    withUnit.issueQty = clampIssueQty(saved!.issueQty, resolveIssueQtyMax(withUnit));
  }
  const salesOrderNo = String(bom.salesOrderNo ?? '').trim() || undefined;
  const salesOrderItem = String(bom.salesOrderItem ?? '').trim() || undefined;
  const soConstraint = resolveBomSalesOrderConstraint({ salesOrderNo, salesOrderItem, specialInventoryFlag: bom.specialInventoryFlag });
  return {
    ...withUnit,
    workOrderNo,
    reserveNo: bom.reserveNo,
    reserveItemNo: bom.reserveItemNo,
    salesOrderNo: soConstraint.salesOrderNo,
    salesOrderItem: soConstraint.salesOrderItem,
    specialInventoryFlag: bom.specialInventoryFlag ?? (bomRequiresSalesOrderInventory(soConstraint) ? 'E' : undefined),
    sizeCategory: bom.sizeCategory,
    partSizeType: normalizePartSizeType(bom as unknown as Record<string, unknown>),
    manualLocationSelections: saved?.manualLocationSelections,
    fifoRecommendedLocations: saved?.fifoRecommendedLocations,
    otherLineWarehouseLocations: saved?.otherLineWarehouseLocations,
    locationOverrideReason: saved?.locationOverrideReason
  };
};

/** 加载工单 BOM 清单、恢复已保存数量并执行库存检查 */
const loadBomData = async () => {
  const orders = effectiveWorkOrders.value;
  if (!orders.length) return;

  bomLoading.value = true;
  try {
    const allRows: WorkOrderBomVO[] = [];
    for (const order of orders) {
      const matchSaved = buildSavedIssueLineMatcher(resolveSavedIssuesForOrder(order.workOrderNo));
      const bomResponse = await WorkOrderApi.getWorkOrderBom(order.workOrderNo);
      if (bomResponse.code === 200) {
        allRows.push(...bomResponse.data.map((bom: WorkOrderBomVO) => mapBomApiRow(bom, order.workOrderNo, order, matchSaved)));
      }
    }
    bomList.value = allRows;

    const savedSelectKeys = buildSavedSelectionKeys();
    await checkInventory(savedSelectKeys, { manageLoading: false });

    if (isPrepMode.value) {
      applyPrepDefaultIssueQtyAll();
    }
    await syncBomTableSelection();
  } catch (error) {
    ElMessage.error(translateMessage('wms.allocation.cannotLoadBomData'));
    console.error(error);
  } finally {
    bomLoading.value = false;
  }
};

/** 汇总指定库位列表中自动仓别可用数量 */
const sumAutoWarehouseQty = (locations?: Array<{ warehouseCode?: string; availableQty?: number; recommendedQty?: number }>) => {
  if (!locations?.length) return 0;
  const codes = autoWarehouseCodeSet.value;
  return locations
    .filter((loc) =>
      codes.has(
        String(loc.warehouseCode || '')
          .trim()
          .toUpperCase()
      )
    )
    .reduce((sum, loc) => sum + Number(loc.availableQty ?? loc.recommendedQty ?? 0), 0);
};

const applyCheckPayloadToRows = (checkPayload: ReturnType<typeof parseInventoryCheckPayload>, targetWorkOrderNo: string, nextCheckCache: Map<string, MaterialLocationRow[]>, checkedMaterialCodes?: Set<string>) => {
  const inventoryMap = new Map<string, Record<string, unknown>>();
  checkPayload?.materials?.forEach((mat: Record<string, unknown>) => {
    const code = String(mat.materialCode || '').trim();
    if (code) inventoryMap.set(code, mat);
  });

  const lineResultIndex = buildInventoryCheckLineResultIndex(checkPayload?.lineResults);
  const materialLineUseIndex = new Map<string, number>();

  bomList.value = bomList.value.map((bom, bomIndex) => {
    if (bom.workOrderNo !== targetWorkOrderNo) return bom;
    if (checkedMaterialCodes && !checkedMaterialCodes.has(bom.componentMaterial)) return bom;

    const lineResult = resolveInventoryCheckLineResultForBom(bom, bomIndex, lineResultIndex, materialLineUseIndex, checkPayload?.lineResults);
    const soConstraint = resolveBomSalesOrderConstraint(bom, lineResult);
    const inventory = inventoryMap.get(bom.componentMaterial);
    const sizeCategory = String(bom.sizeCategory ?? inventory?.sizeCategory ?? '').trim() || undefined;
    const partSizeType = normalizePartSizeType({
      sizeCategory,
      partSizeType: bom.partSizeType,
      ...inventory
    } as Record<string, unknown>);

    let checkInventoryRecommendedLocations: MaterialLocationRow[] | undefined;
    if (lineResult?.recommendedLocations?.length) {
      let rows = normalizeCheckInventoryLocationRows(lineResult.recommendedLocations);
      if (bomRequiresSalesOrderInventory(soConstraint)) {
        rows = enrichLocationRowsWithSalesOrderDefaults(rows, soConstraint);
      }
      checkInventoryRecommendedLocations = rows;
      nextCheckCache.set(getBomRowKey(bom, bomIndex), rows);
    } else {
      checkInventoryRecommendedLocations = undefined;
    }

    const checkRows = checkInventoryRecommendedLocations;
    const poolQty = isAutoWarehouseIssueMode.value ? sumAutoWarehouseQty(lineResult?.recommendedLocations as Array<{ warehouseCode?: string; availableQty?: number; recommendedQty?: number }>) : resolveBomRowPoolQtyFromCheck(soConstraint, checkRows, lineResult, inventory);
    const autoWarehouseAvailableQty = isAutoWarehouseIssueMode.value ? poolQty : undefined;
    return {
      ...bom,
      reserveNo: bom.reserveNo ?? lineResult?.reserveNo,
      reserveItemNo: bom.reserveItemNo ?? lineResult?.reserveItemNo,
      salesOrderNo: soConstraint.salesOrderNo,
      salesOrderItem: soConstraint.salesOrderItem,
      specialInventoryFlag: bom.specialInventoryFlag ?? (bomRequiresSalesOrderInventory(soConstraint) ? 'E' : undefined),
      checkInventoryRecommendedLocations,
      fifoRecommendedLocations: undefined,
      materialPoolQty: poolQty,
      availableQty: poolQty,
      autoWarehouseAvailableQty,
      batchCount: Number(inventory?.batchCount ?? 0),
      locationCount: Number(inventory?.locationCount ?? 0),
      inventoryStatus: String(inventory?.status || lineResult?.status || 'UNKNOWN'),
      sizeCategory,
      partSizeType
    };
  });
};

/** 调用库存检查接口并回写 BOM 行可用量与件型 */
const checkInventory = async (preserveSelectKeys?: Set<string>, options?: { silentIfEmpty?: boolean; manageLoading?: boolean }) => {
  const orders = effectiveWorkOrders.value;
  if (!orders.length || bomList.value.length === 0) return;

  const demandUserNo = String(props.demandUserNo || '').trim();
  if (isPrepMode.value && !demandUserNo) {
    ElMessage.warning(translateMessage('wms.common.selectRequesterFirst'));
    return;
  }

  const manageLoading = options?.manageLoading !== false;
  if (manageLoading) {
    bomLoading.value = true;
  }
  try {
    const displayedMaterialCount = displayBomList.value.length;
    if (displayedMaterialCount === 0) {
      if (!options?.silentIfEmpty) {
        ElMessage.info(translateMessage('wms.allocation.noVisibleMaterialsToCheck'));
      }
      return;
    }

    const nextCheckCache = new Map<string, MaterialLocationRow[]>(checkInventoryLocationCache.value);
    for (const order of orders) {
      const materialCodes = getDisplayedMaterialCodesForOrder(order.workOrderNo);
      if (!materialCodes.length) continue;

      const checkedMaterialCodes = new Set(materialCodes);
      const orderBoms = displayBomList.value.filter((bom) => bom.workOrderNo === order.workOrderNo);
      const salesOrderNo = String(order.salesOrderNo ?? '').trim();
      const salesOrderItem = String(order.salesOrderItem ?? '').trim();
      const needsSalesOrderInventory = orderRequiresSalesOrderInventory(order, orderBoms);
      const response = await InventoryApi.checkMaterialInventory({
        workOrderNo: order.workOrderNo,
        materialCodes,
        ...(demandUserNo ? { demandUserNo } : {}),
        ...(needsSalesOrderInventory && salesOrderNo
          ? {
              salesOrderNo,
              ...(salesOrderItem ? { salesOrderItem } : {}),
              specialInventoryFlag: 'E'
            }
          : {})
      });

      if (response.code !== 200) continue;
      const checkPayload = parseInventoryCheckPayload(response.data);
      const apiAuto = parseAutoWarehousesFromCheckData(response.data);
      if (!isPrepMode.value && apiAuto.length) {
        apiAutoWarehouseCodes.value = apiAuto;
      }
      applyCheckPayloadToRows(checkPayload, order.workOrderNo, nextCheckCache, checkedMaterialCodes);
    }

    checkInventoryLocationCache.value = nextCheckCache;
    applyMaterialPoolMetrics({
      ensureKeys: preserveSelectKeys ? [...preserveSelectKeys] : undefined
    });
  } catch (error) {
    console.error(error);
  } finally {
    if (manageLoading) {
      bomLoading.value = false;
    }
  }
};

/** 按齐套率返回库存分析标签颜色类型 */
const getAnalysisTagType = (kitRate: number) => {
  if (kitRate >= 0.9) return 'success';
  if (kitRate >= 0.7) return 'warning';
  return 'danger';
};

/** 打开系统推荐库位弹窗（须先填写本次备料数量） */
const openLocationRecommend = (material: WorkOrderBomVO) => {
  if (Number(material.issueQty ?? 0) <= 0) {
    ElMessage.warning(translateMessage('wms.common.enterCurrentPreparationQuantity'));
    return;
  }
  if (isPrepMode.value && Number(material.effectiveAvailableQty ?? material.availableQty ?? 0) <= 0) {
    ElMessage.info(translateMessage('wms.allocation.noStockConfirmShortagePreparationInTheDialog'));
  }
  selectedMaterial.value = findBomRowByKey(resolveBomTableRowKey(material)) ?? material;
  locationDialogMode.value = 'recommend';
  showLocationDialog.value = true;
};

/** 打开物料实时库存查询弹窗（只读，弹窗内实时拉取接口） */
const openLocationQuery = (material: WorkOrderBomVO) => {
  selectedMaterial.value = findBomRowByKey(resolveBomTableRowKey(material)) ?? material;
  locationDialogMode.value = 'query';
  showLocationDialog.value = true;
};

/** 库位选择确认：回写弹框内已选库位与系统推荐明细到 BOM 行 */
const onLocationConfirm = (payload: { material: WorkOrderBomVO | null; locations: Array<Record<string, unknown>>; recommendedLocations?: Array<Record<string, unknown>>; overrideReason?: string }) => {
  if (!payload.material) return;
  const rowKey = resolveBomTableRowKey(payload.material);
  const idx = bomList.value.findIndex((r) => resolveBomTableRowKey(r) === rowKey);
  if (idx < 0) return;

  const normalizedLocations = payload.locations
    .filter((loc) => Number(loc.recommendedQty ?? 0) > 0)
    .map((loc, index) => ({
      ...loc,
      rowKey: String(loc.rowKey || resolveLocationPickKey(loc, index)),
      recommendedQty: Number(loc.recommendedQty ?? 0)
    }));
  const normalizedRecommended = payload.recommendedLocations
    ?.filter((loc) => Number(loc.recommendedQty ?? 0) > 0)
    .map((loc, index) => ({
      ...loc,
      rowKey: String(loc.rowKey || resolveLocationPickKey(loc, index)),
      recommendedQty: Number(loc.recommendedQty ?? 0)
    }));

  bomList.value[idx] = {
    ...bomList.value[idx],
    manualLocationSelections: normalizedLocations.length ? normalizedLocations : undefined,
    fifoRecommendedLocations: normalizedLocations.length ? (normalizedRecommended?.length ? normalizedRecommended : bomList.value[idx].fifoRecommendedLocations) : undefined,
    locationOverrideReason: payload.overrideReason || (normalizedLocations.length ? bomList.value[idx].locationOverrideReason : undefined)
  };
  selectedMaterial.value = bomList.value[idx];
  applyMaterialPoolMetrics({ ensureKeys: [rowKey] });

  if (!normalizedLocations.length) {
    ElMessage.success(translateMessage('wms.allocation.shortageRecordedConfirmClassificationToGenerateDemandLines'));
  } else {
    ElMessage.success(payload.overrideReason ? translateMessage('wms.auto.storageLocationSelectionHas_db8bf5') : translateMessage('wms.workOrderSpecialIssue.locationSelectionSaved'));
  }
};

/** 打开物料详情弹窗 */
const showMaterialDetail = (material: WorkOrderBomVO) => {
  selectedMaterial.value = material;
  showMaterialDialog.value = true;
};

/** 关闭 BOM 对话框 */
const handleClose = () => {
  visible.value = false;
};
</script>

<style scoped>
.order-bom-dialog {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.prep-tip {
  margin-bottom: 4px;
}

.merged-prep-hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.order-summary {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
}

.bom-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bom-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.bom-header > div:first-child {
  width: 100%;
}
.header-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.material-code-filter {
  width: 140px;
}
.filter-label {
  font-size: 13px;
  color: var(--el-text-color-regular);
}
.selection-hint {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.selection-hint.muted {
  color: var(--el-text-color-placeholder);
}
.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.header-title {
  font-size: 16px;
  font-weight: bold;
}

.header-hint {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  font-weight: normal;
  color: var(--el-text-color-secondary);
}
.issue-set-input {
  width: 120px;
}
.issue-set-hint {
  margin-left: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.bom-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 12px;
}
.footer-summary {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.inventory-analysis {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #f9f9f9;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.analysis-stats {
  margin-bottom: 16px;
}

.stat-card {
  padding: 16px;
  background: white;
  border-radius: 4px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.text-muted {
  color: #c0c4cc;
  font-style: italic;
}

.so-inventory-tag {
  cursor: pointer;
}

.so-inventory-popover {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  line-height: 1.5;
}

.recommend-pick-row {
  display: grid;
  /* 库位占满剩余空间，库存类型标签与数量按内容自适应 */
  grid-template-columns: minmax(0, 1fr) auto minmax(72px, auto);
  gap: 8px;
  align-items: center;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-regular);
}
/* 其他线边仓：整行黄色标识 */
.recommend-pick-row.is-other-line {
  color: var(--el-color-warning);
}
.pick-loc,
.pick-batch {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pick-qty {
  text-align: right;
  white-space: nowrap;
}
.pick-inventory-type {
  white-space: nowrap;
}
.pick-unit {
  margin-left: 2px;
}
.issue-qty-display {
  display: inline-block;
  min-width: 120px;
  padding: 2px 6px;
  font-size: 13px;
  line-height: 22px;
  color: var(--el-text-color-regular);
  border-radius: 4px;
  user-select: none;
}

.issue-qty-display.is-editable {
  cursor: pointer;
}

.issue-qty-display.is-editable:hover {
  background: var(--el-fill-color-light);
}

.shortage-detail {
  margin-top: 16px;
  border-top: 1px solid #ebeef5;
  padding-top: 16px;
}

.detail-title {
  font-weight: bold;
  margin-bottom: 12px;
  color: #f56c6c;
}

:deep(.el-descriptions__label) {
  font-weight: bold;
  background: #fafafa;
}

:deep(.el-descriptions__content) {
  background: white;
}
</style>
