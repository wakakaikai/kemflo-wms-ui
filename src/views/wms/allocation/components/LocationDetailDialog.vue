<template>
  <el-drawer v-if="isDrawer" v-model="visible" :title="dialogTitle" size="85%" append-to-body class="location-detail-drawer">
    <div v-loading="loading" class="location-detail-dialog">
      <div class="material-info">
        <el-descriptions :column="isRecommendMode ? 4 : 3" border size="small">
          <el-descriptions-item :label="$t('common.fields.materialCode')">{{ material?.componentMaterial }}</el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.materialDescription')">{{ material?.componentDesc }}</el-descriptions-item>
          <el-descriptions-item v-if="isRecommendMode" :label="issueQtyLabel">{{ formatQty(material?.issueQty) }} {{ issueUnit }}</el-descriptions-item>
          <el-descriptions-item v-if="isRecommendMode" :label="$t('wms.auto.demandQuantityStockKeeping_3c5b46')">
            <span class="demand-qty">{{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}</span>
          </el-descriptions-item>
          <el-descriptions-item v-if="!isRecommendMode" :label="$t('common.fields.stockUnit')">{{ inventoryUnit || '-' }}</el-descriptions-item>
          <el-descriptions-item v-if="!isRecommendMode" :label="$t('wms.auto.totalAvailable_e64445')">
            <span class="demand-qty">{{ formatQty(totalUnrestrictedQty) }} {{ inventoryUnit }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <template v-if="isRecommendMode">
        <el-alert v-if="readonly" type="info" :closable="false" show-icon class="tip-alert">{{ $t('wms.auto.viewMaterialShortageAnalysis_7a803f') }}</el-alert>
        <el-alert v-else-if="demandInventoryQty <= 0" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.pleaseEnterTheQuantity_f1b7e7') }} </el-alert>
        <el-alert v-else-if="materialRequiresSalesOrderInventory" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.thisMaterialRequiresThe_35472f') }}{{ formatSalesOrderInventoryLabel(materialSoConstraint) }} </el-alert>
        <el-alert v-else type="info" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.theSystemAutomaticallyRecommends_491f8b') }} </el-alert>
        <el-alert v-if="isRecommendMode && allowShortageConfirm && demandInventoryQty > 0 && totalUnrestrictedQty <= 0" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.thereIsCurrentlyNo_fa7d3c') }} </el-alert>
      </template>
      <el-alert v-else type="info" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.queryRealTimeInventory_92c7b3') }} </el-alert>

      <div class="distribution-header">
        <span class="header-title">{{ $t('wms.common.stockDetails') }}</span>
        <div class="header-actions">
          <el-button v-if="!isRecommendMode" size="small" :loading="loading" @click="loadLocationData">{{ $t('common.action.refresh') }}</el-button>
          <template v-if="isRecommendMode">
            <el-button v-if="!readonly" size="small" :disabled="!demandInventoryQty" @click="applyRecommendation">{{ $t('wms.allocation.restoreRecommendations') }}</el-button>
            <el-tag v-if="recommendedRows.length" type="success" size="small">{{ $t('wms.allocation.recommended') }} {{ recommendedRows.length }} {{ $t('wms.common.items') }}</el-tag>
            <el-tag v-if="shortageQty > 0" type="warning" size="small">{{ $t('wms.auto.shortage_55f3ec') }} {{ formatQty(shortageQty) }} {{ inventoryUnit }}</el-tag>
            <el-tag v-if="selectedLocations.length" type="primary" size="small">{{ $t('common.label.selected') }} {{ selectedLocations.length }} {{ $t('wms.common.items') }}</el-tag>
            <el-tag type="info" size="small">{{ $t('wms.common.allocated') }} {{ formatQty(selectedPickQty) }} / {{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}</el-tag>
          </template>
          <el-tag v-else type="success" size="small">{{ $t('wms.auto.details_a4d2f7') }} {{ flatRows.length }} {{ $t('common.label.records') }}</el-tag>
        </div>
      </div>

      <el-table ref="tableRef" :data="flatRows" row-key="rowKey" border stripe size="small" :max-height="420" @selection-change="onSelectionChange">
        <el-table-column v-if="isRecommendMode && !readonly" type="selection" width="46" :selectable="isRowSelectable" />
        <el-table-column prop="warehouseCode" :label="$t('common.fields.warehouse')" min-width="110" show-overflow-tooltip />
        <el-table-column prop="locationCode" :label="$t('common.fields.location')" min-width="140" show-overflow-tooltip />
        <el-table-column :label="$t('wms.auto.unrestrictedUse_5cce06')" width="110" align="right">
          <template #default="{ row }">{{ formatQty(rowPickAvailableQty(row)) }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.qualityInspection_555692')" width="100" align="right">
          <template #default="{ row }">{{ formatQty(row.inspectionQty) }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.frozen_f30750')" width="90" align="right">
          <template #default="{ row }">{{ formatQty(row.blockedQty) }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.batchNumber')" width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.batchCode || '-' }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.timeReceived_407c94')" min-width="120">
          <template #default="{ row }">{{ row.receivedDate || '' }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag" width="96">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="showBusinessCodeColumn" :label="$t('common.label.businessCode')" width="130" show-overflow-tooltip>
          <template #default="scope">
            <span v-if="scope.row.specialInventoryFlag && scope.row.specialInventoryFlag !== 'N'">
              {{ scope.row.businessCode }}
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="isRecommendMode" :label="$t('wms.common.allocatedQuantity')" width="130" align="right">
          <template #default="{ row }">
            <el-input-number v-if="!readonly && isPickableLeaf(row)" :model-value="row.recommendedQty ?? 0" :min="0" :max="rowPickAvailableQty(row)" :precision="3" :step="1" controls-position="right" size="small" class="pick-qty-input" @click.stop @change="(val: number | undefined) => onPickQtyChange(row, val)" />
            <span v-else-if="row.recommendedQty">{{ formatQty(row.recommendedQty) }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column v-if="isRecommendMode" :label="$t('common.fields.flag')" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="isNonUserLineWarehouse(row)" type="danger" size="small">{{ $t('wms.common.otherLineSideLocations') }}</el-tag>
            <el-tag v-else-if="materialRequiresSalesOrderInventory && !isOperatableLocationForBom(materialSoConstraint, row)" type="info" size="small"> {{ $t('wms.auto.unassignable_6d6c67') }} </el-tag>
            <el-tag v-else-if="row.isRecommended && !isQtyOverridden(row)" type="success" size="small">{{ $t('wms.allocation.recommended') }}</el-tag>
            <el-tag v-else-if="isQtyOverridden(row)" type="warning" size="small">{{ $t('wms.auto.adjusted_b73fcc') }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="isRecommendMode" class="recommend-summary">
        <div class="recommend-summary-head">
          <span class="header-title">{{ $t('wms.auto.recommendationInformation_85d8ed') }}</span>
          <span v-if="!recommendInfoItems.length && demandInventoryQty > 0" class="text-muted">{{ $t('wms.common.noRecommendations') }}</span>
        </div>
        <div v-if="recommendInfoItems.length" class="recommend-picks">
          <div class="recommend-pick-head">
            <span class="pick-col pick-loc">{{ $t('common.fields.location') }}</span>
            <span class="pick-col pick-batch">{{ $t('common.entity.batch') }}</span>
            <span class="pick-col pick-qty">{{ $t('common.fields.quantity') }}</span>
          </div>
          <div v-for="(pick, idx) in recommendInfoItems" :key="idx" class="recommend-pick-row" :class="{ 'is-other-line': pick.isOtherLine }">
            <span class="pick-col pick-loc" :title="pick.location">{{ pick.location }}</span>
            <span class="pick-col pick-batch" :title="pick.batch">{{ pick.batch }}</span>
            <span class="pick-col pick-qty">
              <span v-if="pick.isOtherLine" class="qty-tag qty-tag-hint">{{ $t('wms.common.otherLineSideLocations') }}</span>
              {{ pick.qty }}<span v-if="pick.unit" class="pick-unit">{{ pick.unit }}</span>
            </span>
          </div>
        </div>
        <div v-if="material?.locationOverrideReason" class="recommend-reason">{{ $t('wms.auto.reasonForQuantityAdjustment_fc0f8d') }}{{ material.locationOverrideReason }}</div>
      </div>

      <div v-if="isRecommendMode && isOverride && !readonly" class="override-reason">
        <div class="reason-label">{{ $t('wms.auto.reasonForQuantityAdjustment_741341') }} <span class="required">*</span></div>
        <el-input v-model="overrideReason" type="textarea" :rows="2" maxlength="200" show-word-limit :placeholder="$t('wms.auto.whenManuallyAdjustingThe_4c39dc')" />
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <span v-if="isRecommendMode" class="selection-summary">
          {{ $t('common.label.selected') }} {{ selectedLocations.length }} {{ $t('wms.auto.itemsAllocated_860f2f') }} {{ formatQty(selectedPickQty) }} {{ $t('wms.auto.demand_5f6c84') }} {{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}
          <span v-if="pickShortageQty > 0" class="shortage-hint">{{ $t('wms.auto.shortfall_86ac97') }} {{ formatQty(pickShortageQty) }}）</span>
        </span>
        <span v-else class="selection-summary">{{ $t('wms.auto.realTimeInventoryQuery_46536d') }} {{ flatRows.length }} {{ $t('wms.auto.details_651a20') }}</span>
        <el-button @click="handleClose">{{ $t('common.action.close') }}</el-button>
        <el-button v-if="canConfirmShortage" type="warning" @click="confirmShortagePrep">{{ $t('wms.allocation.confirmShortagePreparation') }}</el-button>
        <el-button v-if="isRecommendMode && !readonly" type="primary" :disabled="!canConfirm" @click="confirmSelection">{{ $t('wms.common.confirmSelection') }}</el-button>
      </div>
    </template>
  </el-drawer>
  <el-dialog v-else v-model="visible" :title="dialogTitle" width="1280px" append-to-body>
    <div v-loading="loading" class="location-detail-dialog">
      <div class="material-info">
        <el-descriptions :column="isRecommendMode ? 4 : 3" border size="small">
          <el-descriptions-item :label="$t('common.fields.materialCode')">{{ material?.componentMaterial }}</el-descriptions-item>
          <el-descriptions-item :label="$t('common.fields.materialDescription')">{{ material?.componentDesc }}</el-descriptions-item>
          <el-descriptions-item v-if="isRecommendMode" :label="issueQtyLabel">{{ formatQty(material?.issueQty) }} {{ issueUnit }}</el-descriptions-item>
          <el-descriptions-item v-if="isRecommendMode" :label="$t('wms.auto.demandQuantityStockKeeping_3c5b46')">
            <span class="demand-qty">{{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}</span>
          </el-descriptions-item>
          <el-descriptions-item v-if="!isRecommendMode" :label="$t('common.fields.stockUnit')">{{ inventoryUnit || '-' }}</el-descriptions-item>
          <el-descriptions-item v-if="!isRecommendMode" :label="$t('wms.auto.totalAvailable_e64445')">
            <span class="demand-qty">{{ formatQty(totalUnrestrictedQty) }} {{ inventoryUnit }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <template v-if="isRecommendMode">
        <el-alert v-if="readonly" type="info" :closable="false" show-icon class="tip-alert">{{ $t('wms.auto.viewMaterialShortageAnalysis_7a803f') }}</el-alert>
        <el-alert v-else-if="demandInventoryQty <= 0" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.pleaseEnterTheQuantity_f1b7e7') }} </el-alert>
        <el-alert v-else-if="materialRequiresSalesOrderInventory" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.thisMaterialRequiresThe_35472f') }}{{ formatSalesOrderInventoryLabel(materialSoConstraint) }} </el-alert>
        <el-alert v-else type="info" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.theSystemAutomaticallyRecommends_491f8b') }} </el-alert>
        <el-alert v-if="isRecommendMode && allowShortageConfirm && demandInventoryQty > 0 && totalUnrestrictedQty <= 0" type="warning" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.thereIsCurrentlyNo_fa7d3c') }} </el-alert>
      </template>
      <el-alert v-else type="info" :closable="false" show-icon class="tip-alert"> {{ $t('wms.auto.queryRealTimeInventory_92c7b3') }} </el-alert>

      <div class="distribution-header">
        <span class="header-title">{{ $t('wms.common.stockDetails') }}</span>
        <div class="header-actions">
          <el-button v-if="!isRecommendMode" size="small" :loading="loading" @click="loadLocationData">{{ $t('common.action.refresh') }}</el-button>
          <template v-if="isRecommendMode">
            <el-button v-if="!readonly" size="small" :disabled="!demandInventoryQty" @click="applyRecommendation">{{ $t('wms.allocation.restoreRecommendations') }}</el-button>
            <el-tag v-if="recommendedRows.length" type="success" size="small">{{ $t('wms.allocation.recommended') }} {{ recommendedRows.length }} {{ $t('wms.common.items') }}</el-tag>
            <el-tag v-if="shortageQty > 0" type="warning" size="small">{{ $t('wms.auto.shortage_55f3ec') }} {{ formatQty(shortageQty) }} {{ inventoryUnit }}</el-tag>
            <el-tag v-if="selectedLocations.length" type="primary" size="small">{{ $t('common.label.selected') }} {{ selectedLocations.length }} {{ $t('wms.common.items') }}</el-tag>
            <el-tag type="info" size="small">{{ $t('wms.common.allocated') }} {{ formatQty(selectedPickQty) }} / {{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}</el-tag>
          </template>
          <el-tag v-else type="success" size="small">{{ $t('wms.auto.details_a4d2f7') }} {{ flatRows.length }} {{ $t('common.label.records') }}</el-tag>
        </div>
      </div>

      <el-table ref="tableRef" :data="flatRows" row-key="rowKey" border stripe size="small" :max-height="420" @selection-change="onSelectionChange">
        <el-table-column v-if="isRecommendMode && !readonly" type="selection" width="46" :selectable="isRowSelectable" />
        <el-table-column prop="warehouseCode" :label="$t('common.fields.warehouse')" min-width="110" show-overflow-tooltip />
        <el-table-column prop="locationCode" :label="$t('common.fields.location')" min-width="110" show-overflow-tooltip />
        <el-table-column :label="$t('wms.auto.unrestrictedUse_5cce06')" min-width="110" align="right">
          <template #default="{ row }">{{ formatQty(rowPickAvailableQty(row)) }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.qualityInspection_555692')" min-width="100" align="right">
          <template #default="{ row }">{{ formatQty(row.inspectionQty) }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.frozen_f30750')" min-width="90" align="right">
          <template #default="{ row }">{{ formatQty(row.blockedQty) }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.batchNumber')" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.batchCode || '-' }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.timeReceived_407c94')" min-width="160">
          <template #default="{ row }">{{ row.receivedDate || '' }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag" min-width="96">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="showBusinessCodeColumn" :label="$t('common.label.businessCode')" min-width="130" show-overflow-tooltip>
          <template #default="scope">
            <span v-if="scope.row.specialInventoryFlag && scope.row.specialInventoryFlag !== 'N'">
              {{ scope.row.businessCode }}
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="isRecommendMode" :label="$t('wms.common.allocatedQuantity')" width="130" align="right">
          <template #default="{ row }">
            <el-input-number v-if="!readonly && isPickableLeaf(row)" :model-value="row.recommendedQty ?? 0" :min="0" :max="rowPickAvailableQty(row)" :precision="3" :step="1" controls-position="right" size="small" class="pick-qty-input" @click.stop @change="(val: number | undefined) => onPickQtyChange(row, val)" />
            <span v-else-if="row.recommendedQty">{{ formatQty(row.recommendedQty) }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column v-if="isRecommendMode" :label="$t('common.fields.flag')" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="isNonUserLineWarehouse(row)" type="danger" size="small">{{ $t('wms.common.otherLineSideLocations') }}</el-tag>
            <el-tag v-else-if="materialRequiresSalesOrderInventory && !isOperatableLocationForBom(materialSoConstraint, row)" type="info" size="small"> {{ $t('wms.auto.unassignable_6d6c67') }} </el-tag>
            <el-tag v-else-if="row.isRecommended && !isQtyOverridden(row)" type="success" size="small">{{ $t('wms.allocation.recommended') }}</el-tag>
            <el-tag v-else-if="isQtyOverridden(row)" type="warning" size="small">{{ $t('wms.auto.adjusted_b73fcc') }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="isRecommendMode" class="recommend-summary">
        <div class="recommend-summary-head">
          <span class="header-title">{{ $t('wms.auto.recommendationInformation_85d8ed') }}</span>
          <span v-if="!recommendInfoItems.length && demandInventoryQty > 0" class="text-muted">{{ $t('wms.common.noRecommendations') }}</span>
        </div>
        <div v-if="recommendInfoItems.length" class="recommend-picks">
          <div class="recommend-pick-head">
            <span class="pick-col pick-loc">{{ $t('common.fields.location') }}</span>
            <span class="pick-col pick-batch">{{ $t('common.entity.batch') }}</span>
            <span class="pick-col pick-qty">{{ $t('common.fields.quantity') }}</span>
          </div>
          <div v-for="(pick, idx) in recommendInfoItems" :key="idx" class="recommend-pick-row" :class="{ 'is-other-line': pick.isOtherLine }">
            <span class="pick-col pick-loc" :title="pick.location">{{ pick.location }}</span>
            <span class="pick-col pick-batch" :title="pick.batch">{{ pick.batch }}</span>
            <span class="pick-col pick-qty">
              <span v-if="pick.isOtherLine" class="qty-tag qty-tag-hint">{{ $t('wms.common.otherLineSideLocations') }}</span>
              {{ pick.qty }}<span v-if="pick.unit" class="pick-unit">{{ pick.unit }}</span>
            </span>
          </div>
        </div>
        <div v-if="material?.locationOverrideReason" class="recommend-reason">{{ $t('wms.auto.reasonForQuantityAdjustment_fc0f8d') }}{{ material.locationOverrideReason }}</div>
      </div>

      <div v-if="isRecommendMode && isOverride && !readonly" class="override-reason">
        <div class="reason-label">{{ $t('wms.auto.reasonForQuantityAdjustment_741341') }} <span class="required">*</span></div>
        <el-input v-model="overrideReason" type="textarea" :rows="2" maxlength="200" show-word-limit :placeholder="$t('wms.auto.whenManuallyAdjustingThe_4c39dc')" />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <span v-if="isRecommendMode" class="selection-summary">
          {{ $t('common.label.selected') }} {{ selectedLocations.length }} {{ $t('wms.auto.itemsAllocated_860f2f') }} {{ formatQty(selectedPickQty) }} {{ $t('wms.auto.demand_5f6c84') }} {{ formatQty(demandInventoryQty) }} {{ inventoryUnit }}
          <span v-if="pickShortageQty > 0" class="shortage-hint">{{ $t('wms.auto.shortfall_86ac97') }} {{ formatQty(pickShortageQty) }}）</span>
        </span>
        <span v-else class="selection-summary">{{ $t('wms.auto.realTimeInventoryQuery_46536d') }} {{ flatRows.length }} {{ $t('wms.auto.details_651a20') }}</span>
        <el-button @click="handleClose">{{ $t('common.action.close') }}</el-button>
        <el-button v-if="canConfirmShortage" type="warning" @click="confirmShortagePrep">{{ $t('wms.allocation.confirmShortagePreparation') }}</el-button>
        <el-button v-if="isRecommendMode && !readonly" type="primary" :disabled="!canConfirm" @click="confirmSelection">{{ $t('wms.common.confirmSelection') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, computed, watch, nextTick, getCurrentInstance, toRefs, type ComponentInternalInstance } from 'vue';
import type { TableInstance } from 'element-plus';
import { ElMessage } from 'element-plus';
import type { WorkOrderBomVO, MaterialLocationRow } from '@/api/wms/allocation/types';
import InventoryApi from '@/api/wms/allocation/index';
import { formatQty,formatQtyWithUnit } from '@/utils/ruoyi';
import { computeRecommendCapInventoryQty, issueQtyToInventoryQty, resolveBomBaseUnit } from '@/api/wms/allocation/index';
import { clampPickQty, cloneMaterialLocationRows, deductLocationPicksFromStock, normalizeMaterialInventoryResponse, isNonUserLineWarehouse, recommendLocationsByFifo, recommendLocationsFromCheckApi, resolveLocationPickAvailableQty, shouldUseCheckInventoryRecommend, sumPickQty } from '@/api/wms/allocation/index';
import { bomRequiresSalesOrderInventory, enrichLocationRowsWithSalesOrderDefaults, formatSalesOrderInventoryLabel, isOperatableLocationForBom, resolveBomSalesOrderConstraint } from '@/api/wms/allocation/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag'));

export type LocationDialogMode = 'recommend' | 'query';

interface Props {
  modelValue: boolean;
  material: WorkOrderBomVO | null;
  workOrderNo?: string;
  /** recommend=按需求FIFO推荐并确认；query=仅查询实时库存 */
  mode?: LocationDialogMode;
  /** 同物料前序 BOM 行已占用库存（库存单位） */
  peerReservedInventoryQty?: number;
  /** 同物料前序 BOM 行已占用的库位明细（用于按库位扣减库存池） */
  peerLocationPicks?: Array<Record<string, unknown>>;
  /** 与 BOM 列表 FIFO 共用的库存明细（优先于接口实时查询） */
  baseLocationRows?: MaterialLocationRow[];
  /** 备料模式：无库存时允许缺料备料确认（不分配库位） */
  allowShortageConfirm?: boolean;
  /** 只读查看推荐结果，隐藏确认与编辑 */
  readonly?: boolean;
  /** 推荐模式需求数量标签 */
  issueQtyLabel?: string;
  /** 展示容器：弹窗或抽屉 */
  presentation?: 'dialog' | 'drawer';
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'recommend',
  peerReservedInventoryQty: 0,
  peerLocationPicks: () => [],
  allowShortageConfirm: false,
  readonly: false,
  issueQtyLabel: translateMessage('wms.auto.materialPreparationForThis_abda87'),
  presentation: 'dialog'
});

const emit = defineEmits<{
  'update:modelValue': [boolean];
  confirm: [
    {
      material: WorkOrderBomVO | null;
      locations: MaterialLocationRow[];
      recommendedLocations: MaterialLocationRow[];
      demandInventoryQty: number;
      overrideReason?: string;
    }
  ];
}>();

const visible = ref(false);
const loading = ref(false);
const tableRef = ref<TableInstance>();
const flatRows = ref<MaterialLocationRow[]>([]);
const selectedLocations = ref<MaterialLocationRow[]>([]);
const recommendedRows = ref<MaterialLocationRow[]>([]);
const recommendedKeys = ref<Set<string>>(new Set());
const systemRecommendedMap = ref<Map<string, number>>(new Map());
const shortageQty = ref(0);
const overrideReason = ref('');
const applyingSelection = ref(false);
const selectedLeafKeys = ref<Set<string>>(new Set());

/** 是否为库位推荐模式（否则为只读查库存） */
const isRecommendMode = computed(() => props.mode === 'recommend');
const isDrawer = computed(() => props.presentation === 'drawer');

/** 由已选库位聚合的推荐信息（与其他库位同一逻辑，仅标记其他线边） */
const recommendInfoItems = computed(() => {
  if (!isRecommendMode.value) return [];
  const unit = inventoryUnit.value;

  return selectedLocations.value
    .filter((row) => Number(row.recommendedQty ?? 0) > 0)
    .map((row) => ({
      location: String(row.locationCode || '-').trim() || '-',
      batch: String(row.batchCode || '-').trim() || '-',
      qty: String(formatQty(Number(row.recommendedQty ?? 0))),
      unit,
      isOtherLine: isNonUserLineWarehouse(row),
      isAllocated: true
    }));
});

/** 弹窗标题：推荐模式与查询模式文案不同 */
const dialogTitle = computed(() => {
  const code = props.material?.componentMaterial || '';
  return isRecommendMode.value ? `库位推荐 - ${code}` : `实时库存 - ${code}`;
});

/** 发料/备料单位 */
const issueUnit = computed(() => props.material?.unit || '');
/** 库存计量单位（基本单位） */
const inventoryUnit = computed(() => resolveBomBaseUnit(props.material || {}) || props.material?.inventoryUnit || props.material?.unit || '');

/** 本行需求对应的库存单位数量 */
const rowDemandInventoryQty = computed(() => issueQtyToInventoryQty(Number(props.material?.issueQty ?? 0), props.material?.conversionRatio));

/** 当前分配需求量（库存单位） */
const demandInventoryQty = computed(() => rowDemandInventoryQty.value);

/** 本行销售订单库存约束（合并 BOM 行字段） */
const materialSoConstraint = computed(() => resolveBomSalesOrderConstraint(props.material));
const materialRequiresSalesOrderInventory = computed(() => bomRequiresSalesOrderInventory(materialSoConstraint.value));

/** 推荐分配上限：与 BOM 列表推荐信息栏位共用同一 FIFO 上限算法 */
const recommendCapInventoryQty = computed(() => {
  if (!props.material) return 0;
  return computeRecommendCapInventoryQty(props.material, props.peerReservedInventoryQty);
});

/** 已选库位分配数量合计（库存单位） */
const selectedPickQty = computed(() => sumPickQty(selectedLocations.value));

/** 分配后仍缺的数量 */
const pickShortageQty = computed(() => Math.max(0, demandInventoryQty.value - selectedPickQty.value));

/** 是否存在需展示业务编码的特殊库存行 */
const showBusinessCodeColumn = computed(() => flatRows.value.some((row) => row.specialInventoryFlag && row.specialInventoryFlag !== 'N'));

/** 全部库位非限制可用量合计（销售订单绑定时仅统计可分配库存） */
const totalUnrestrictedQty = computed(() =>
  flatRows.value.reduce((sum, row) => {
    if (isRecommendMode.value && props.material && !isOperatableLocationForBom(materialSoConstraint.value, row)) return sum;
    return sum + resolveLocationPickAvailableQty(row);
  }, 0)
);

/** 判断当前库位分配是否与系统 FIFO 推荐不一致 */
const isOverride = computed(() => {
  const selected = selectedLocations.value;
  if (!systemRecommendedMap.value.size) {
    return selected.some((row) => Number(row.recommendedQty ?? 0) > 0);
  }
  const selectedKeySet = new Set(selected.map((r) => r.rowKey));
  if (selectedKeySet.size !== recommendedKeys.value.size) return true;
  for (const key of recommendedKeys.value) {
    if (!selectedKeySet.has(key)) return true;
  }
  for (const row of selected) {
    const systemQty = systemRecommendedMap.value.get(row.rowKey) ?? 0;
    if (Number(row.recommendedQty ?? 0) !== systemQty) return true;
  }
  return false;
});

/** 是否允许确认库位选择（须已分配且覆盖时填写原因） */
const canConfirm = computed(() => {
  if (!selectedLocations.value.length) return false;
  if (selectedPickQty.value <= 0) return false;
  if (isOverride.value && !overrideReason.value.trim()) return false;
  return true;
});

/** 备料模式无库存时，允许缺料备料确认 */
const canConfirmShortage = computed(() => !props.readonly && props.allowShortageConfirm && isRecommendMode.value && demandInventoryQty.value > 0 && totalUnrestrictedQty.value <= 0);

const rowPickAvailableQty = (row: MaterialLocationRow) => resolveLocationPickAvailableQty(row);

/** 判断库位行是否可勾选/编辑（须有非限制可用量，且满足销售订单库存约束） */
const isRowSelectable = (row: MaterialLocationRow) => {
  if (rowPickAvailableQty(row) <= 0) return false;
  if (props.material && !isOperatableLocationForBom(materialSoConstraint.value, row)) return false;
  return true;
};

const isPickableLeaf = isRowSelectable;

/** 判断单行分配数量是否偏离系统推荐值 */
const isQtyOverridden = (row: MaterialLocationRow) => {
  const systemQty = row.systemRecommendedQty ?? systemRecommendedMap.value.get(row.rowKey);
  if (systemQty == null) return Number(row.recommendedQty ?? 0) > 0;
  return Number(row.recommendedQty ?? 0) !== systemQty;
};

/** 从勾选状态重建已选库位列表并更新缺口 */
function syncSelectedFromTable() {
  selectedLocations.value = flatRows.value.filter((row) => selectedLeafKeys.value.has(row.rowKey)).map((row) => ({ ...row, recommendedQty: Number(row.recommendedQty ?? 0) }));
  shortageQty.value = pickShortageQty.value;
}

/** 按 FIFO 推荐结果勾选表格对应库位行并回写分配数量 */
function applyRecommendationSelection() {
  applyingSelection.value = true;
  tableRef.value?.clearSelection();
  selectedLeafKeys.value = new Set();
  const rowsToSelect: MaterialLocationRow[] = [];
  flatRows.value.forEach((row) => {
    const key = row.rowKey;
    if (!recommendedKeys.value.has(key)) return;
    const qty = systemRecommendedMap.value.get(key) ?? Number(row.recommendedQty ?? 0);
    if (qty <= 0) return;
    row.recommendedQty = qty;
    row.isRecommended = true;
    rowsToSelect.push(row);
    selectedLeafKeys.value.add(key);
  });
  rowsToSelect.forEach((row) => tableRef.value?.toggleRowSelection(row, true));
  applyingSelection.value = false;
  syncSelectedFromTable();
}

/** 恢复已保存的手工库位选择（与 BOM 表推荐信息栏一致） */
function applyManualSelection(manual: Array<Record<string, unknown>>) {
  applyingSelection.value = true;
  tableRef.value?.clearSelection();
  selectedLeafKeys.value = new Set();
  const pickMap = new Map<string, number>();
  manual.forEach((loc) => {
    const key = String(loc.rowKey ?? '').trim();
    if (!key) return;
    pickMap.set(key, Number(loc.recommendedQty ?? 0));
  });
  const rowsToSelect: MaterialLocationRow[] = [];
  flatRows.value.forEach((row) => {
    const qty = pickMap.get(row.rowKey);
    if (qty == null || qty <= 0) return;
    row.recommendedQty = qty;
    rowsToSelect.push(row);
    selectedLeafKeys.value.add(row.rowKey);
  });
  rowsToSelect.forEach((row) => tableRef.value?.toggleRowSelection(row, true));
  overrideReason.value = String(props.material?.locationOverrideReason ?? '').trim();
  applyingSelection.value = false;
  syncSelectedFromTable();
}

/** 构建扣减前序占用后的库位明细（与 BOM 列表 FIFO 同一套库存池） */
function buildWorkingLocationRows(source: MaterialLocationRow[]): MaterialLocationRow[] {
  const rows = cloneMaterialLocationRows(source);
  if (isRecommendMode.value && props.peerLocationPicks?.length) {
    deductLocationPicksFromStock(rows, props.peerLocationPicks);
  }
  return rows;
}

/** 执行 FIFO 库位推荐并计算分配缺口 */
function runRecommendation() {
  const cap = recommendCapInventoryQty.value;
  const useCheckOrder = shouldUseCheckInventoryRecommend(flatRows.value);
  const allocateOptions = props.material ? { canAllocate: (loc: MaterialLocationRow) => isOperatableLocationForBom(materialSoConstraint.value, loc) } : undefined;
  const result = useCheckOrder ? recommendLocationsFromCheckApi(flatRows.value, cap, allocateOptions) : recommendLocationsByFifo(flatRows.value, cap, allocateOptions);
  recommendedRows.value = result.recommendedRows.map((row) => ({ ...row, systemRecommendedQty: row.recommendedQty }));
  recommendedKeys.value = result.recommendedKeys;
  systemRecommendedMap.value = new Map(result.recommendedRows.map((row) => [row.rowKey, Number(row.recommendedQty ?? 0)]));
  flatRows.value.forEach((row) => {
    const qty = systemRecommendedMap.value.get(row.rowKey) ?? 0;
    row.systemRecommendedQty = qty;
    if (qty > 0) {
      row.recommendedQty = qty;
      row.isRecommended = true;
    } else {
      row.recommendedQty = undefined;
      row.isRecommended = false;
    }
  });
  const allocated = result.recommendedRows.reduce((sum, row) => sum + Number(row.recommendedQty ?? 0), 0);
  shortageQty.value = Math.max(0, rowDemandInventoryQty.value - allocated);
}

/** 恢复系统 FIFO 推荐分配并重新勾选库位 */
async function applyRecommendation() {
  runRecommendation();
  overrideReason.value = '';
  await nextTick();
  applyRecommendationSelection();
}

watch(
  () => props.modelValue,
  async (val) => {
    visible.value = val;
    if (val && props.material) {
      overrideReason.value = '';
      selectedLocations.value = [];
      recommendedRows.value = [];
      recommendedKeys.value = new Set();
      systemRecommendedMap.value = new Map();
      selectedLeafKeys.value = new Set();
      shortageQty.value = 0;
      flatRows.value = [];
      await loadLocationData();
    }
  }
);

watch(visible, (val) => {
  emit('update:modelValue', val);
  if (!val) {
    flatRows.value = [];
    tableRef.value?.clearSelection();
  }
});

const deferTableSelection = (task: () => void) => {
  requestAnimationFrame(() => {
    requestAnimationFrame(task);
  });
};

/** 加载物料库存明细并在推荐模式下执行 FIFO 分配 */
const loadLocationData = async () => {
  if (!props.material) return;
  loading.value = true;
  try {
    let sourceRows: MaterialLocationRow[];
    const useCachedRows = isRecommendMode.value && props.baseLocationRows?.length;
    if (useCachedRows) {
      sourceRows = props.baseLocationRows!;
    } else {
      const response = await InventoryApi.getMaterialLocations(props.material.componentMaterial);
      if (response.code !== 200) return;
      sourceRows = normalizeMaterialInventoryResponse(response.data);
    }
    if (useCachedRows && props.material && bomRequiresSalesOrderInventory(materialSoConstraint.value)) {
      sourceRows = enrichLocationRowsWithSalesOrderDefaults(sourceRows, materialSoConstraint.value);
    }
    const rows = buildWorkingLocationRows(sourceRows);
    flatRows.value = rows;
    if (isRecommendMode.value && demandInventoryQty.value > 0) {
      runRecommendation();
      await nextTick();
      const manual = props.material.manualLocationSelections?.filter((loc) => Number(loc.recommendedQty ?? 0) > 0);
      deferTableSelection(() => {
        if (manual?.length) applyManualSelection(manual);
        else applyRecommendationSelection();
      });
    }
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

/** 取消勾选时清空该行分配数量，避免推荐信息与表格残留旧值 */
function clearDeselectedLeafPicks(selectedKeys: Set<string>) {
  flatRows.value.forEach((row) => {
    if (selectedKeys.has(row.rowKey)) return;
    if (Number(row.recommendedQty ?? 0) <= 0) return;
    row.recommendedQty = undefined;
  });
}

/** 库位勾选变化：为新选行填充推荐或剩余需求量 */
const onSelectionChange = (rows: MaterialLocationRow[]) => {
  if (applyingSelection.value) return;
  selectedLeafKeys.value = new Set(rows.map((row) => row.rowKey));
  clearDeselectedLeafPicks(selectedLeafKeys.value);
  let allocated = sumPickQty(rows.filter((row) => Number(row.recommendedQty) > 0));
  rows.forEach((row) => {
    if (Number(row.recommendedQty) > 0) return;
    const systemQty = systemRecommendedMap.value.get(row.rowKey);
    const remaining = Math.max(0, recommendCapInventoryQty.value - allocated);
    const unrestricted = rowPickAvailableQty(row);
    const qty = systemQty != null && systemQty > 0 ? clampPickQty(unrestricted, systemQty) : clampPickQty(unrestricted, remaining);
    row.recommendedQty = qty;
    allocated += qty;
  });
  syncSelectedFromTable();
};

/** 手动修改单行库位分配数量并同步勾选状态 */
const onPickQtyChange = (row: MaterialLocationRow, val: number | undefined) => {
  const unrestricted = rowPickAvailableQty(row);
  const qty = clampPickQty(unrestricted, val);
  row.recommendedQty = qty;
  if (qty > 0 && !selectedLeafKeys.value.has(row.rowKey)) {
    applyingSelection.value = true;
    tableRef.value?.toggleRowSelection(row, true);
    applyingSelection.value = false;
    selectedLeafKeys.value.add(row.rowKey);
  }
  if (qty <= 0 && selectedLeafKeys.value.has(row.rowKey)) {
    applyingSelection.value = true;
    tableRef.value?.toggleRowSelection(row, false);
    applyingSelection.value = false;
    selectedLeafKeys.value.delete(row.rowKey);
  }
  syncSelectedFromTable();
};

/** 无库存缺料备料：不分配库位，由分类阶段生成缺料需求行 */
const confirmShortagePrep = () => {
  emit('confirm', {
    material: props.material,
    locations: [],
    recommendedLocations: [],
    demandInventoryQty: demandInventoryQty.value
  });
  handleClose();
};

/** 校验并提交库位选择结果给父组件 */
const confirmSelection = () => {
  if (!selectedLocations.value.length) {
    ElMessage.warning(translateMessage('wms.allocation.selectAtLeastOneStockLine'));
    return;
  }
  if (selectedPickQty.value <= 0) {
    ElMessage.warning(translateMessage('wms.allocation.totalAllocationMustBePositive'));
    return;
  }
  if (isOverride.value && !overrideReason.value.trim()) {
    ElMessage.warning(translateMessage('wms.allocation.enterAReasonForManualWarehouseOrLocation'));
    return;
  }
  if (props.material && bomRequiresSalesOrderInventory(materialSoConstraint.value)) {
    const invalid = selectedLocations.value.filter((loc) => !isOperatableLocationForBom(materialSoConstraint.value, loc));
    if (invalid.length) {
      ElMessage.warning(translateMessage('wms.allocation.selectOnlyEStockMatchingTheSalesOrder'));
      return;
    }
  }
  emit('confirm', {
    material: props.material,
    locations: selectedLocations.value.map((row) => ({ ...row, recommendedQty: Number(row.recommendedQty ?? 0) })),
    recommendedLocations: recommendedRows.value,
    demandInventoryQty: demandInventoryQty.value,
    overrideReason: isOverride.value ? overrideReason.value.trim() : undefined
  });
  handleClose();
};

/** 关闭库位弹窗并重置选择状态 */
const handleClose = () => {
  visible.value = false;
  flatRows.value = [];
  selectedLocations.value = [];
  selectedLeafKeys.value = new Set();
  overrideReason.value = '';
  tableRef.value?.clearSelection();
};
</script>

<style scoped>
.location-detail-dialog {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.material-info {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.demand-qty {
  font-weight: 600;
  color: var(--el-color-primary);
}

.tip-alert {
  margin-bottom: 0;
}

.recommend-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recommend-summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.recommend-picks {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  background: var(--el-fill-color-blank);
  overflow: hidden;
}

.recommend-pick-head,
.recommend-pick-row {
  display: grid;
  grid-template-columns: 96px 120px 1fr;
  column-gap: 8px;
  align-items: center;
  padding: 4px 10px;
}

.recommend-pick-row.is-other-line {
  background: #fdf6ec;
}

.recommend-pick-head {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.recommend-pick-row {
  font-size: 12px;
  color: var(--el-text-color-primary);
  border-bottom: 1px dashed var(--el-border-color-extra-light);

  &:last-child {
    border-bottom: none;
  }
}

.pick-col {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pick-loc {
  font-family: var(--el-font-family-monospace, ui-monospace, monospace);
  color: var(--el-color-primary);
}

.pick-batch {
  color: var(--el-text-color-regular);
}

.pick-qty {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.qty-tag {
  flex-shrink: 0;
  padding: 0 4px;
  border-radius: 2px;
  font-size: 10px;
  font-style: normal;
  font-weight: 500;
  line-height: 16px;
}

.qty-tag-allocated {
  color: #e6a23c;
  background: #faecd8;
}

.qty-tag-hint {
  color: #f56c6c;
  background: #fde2e2;
}

.pick-unit {
  margin-left: 2px;
  font-size: 11px;
  font-weight: 400;
  color: var(--el-text-color-secondary);
}

.recommend-reason {
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-color-warning);
}

.distribution-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.recommended-qty {
  color: var(--el-color-success);
  font-weight: 600;
}

.pick-qty-input {
  width: 110px;
}

.shortage-hint {
  color: var(--el-color-warning);
}

.override-reason {
  margin-top: 4px;
}

.reason-label {
  margin-bottom: 6px;
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.required {
  color: var(--el-color-danger);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  width: 100%;
}

.selection-summary {
  margin-right: auto;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.text-muted {
  color: var(--el-text-color-placeholder);
}
</style>
