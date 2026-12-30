<template>
  <div class="transfer-page p-2">
    <el-card shadow="never" class="inventory-card">
      <template #header>
        <div class="inventory-card-header">
          <div class="inventory-header-left" @click="inventoryExpanded = !inventoryExpanded">
            <el-icon class="inventory-collapse-icon" :class="{ 'is-expanded': inventoryExpanded }">
              <ArrowRight />
            </el-icon>
            <span class="inventory-header-title">{{ $t('wms.common.stockDetails') }}</span>
          </div>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
        </div>
      </template>

      <div v-show="inventoryExpanded" class="inventory-card-body">
        <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto" class="compact-form">
          <el-form-item :label="$t('common.fields.materialCode')" prop="itemCodeStr">
            <HistoryInput v-model="queryParams.itemCodeStr" :config="itemCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery">
              <template #append>
                <el-button icon="CopyDocument" @click="openBatchInputDialog" :title="$t('wms.common.enterMultipleMaterialCodes')" />
              </template>
            </HistoryInput>
          </el-form-item>
          <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
            <HistoryInput v-model.trim="queryParams.warehouseCode" :config="warehouseCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
            <HistoryInput v-model.trim="queryParams.locationCode" :config="locationCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <div v-show="showAdvancedSearch">
            <el-form-item :label="$t('common.fields.specialStock')" prop="specialInventoryFlag">
              <el-select v-model="queryParams.specialInventoryFlag" :placeholder="$t('common.message.choose', { field: $t('common.fields.specialStockIndicator') })" filterable clearable>
                <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.value + ' - ' + dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
              <HistoryInput v-model="queryParams.businessCode" :config="businessCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
          </div>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery" :loading="loading">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            <el-button link type="primary" @click="toggleAdvancedSearch">
              {{ showAdvancedSearch ? $t('wms.auto.close_5d5815') : $t('wms.auto.advancedSearch_83af44') }}
              <el-icon class="el-icon--right">
                <ArrowDown v-if="!showAdvancedSearch" />
                <ArrowUp v-else />
              </el-icon>
            </el-button>
          </el-form-item>
        </el-form>

        <div class="search-result">
          <el-table ref="inventoryTableRef" :data="inventoryDetailList" height="180" border v-loading="loading" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="40" align="center" />
            <el-table-column v-if="columns[0].visible" align="left" prop="itemCode" min-width="100" show-overflow-tooltip>
              <template #header>
                <InventorySortHeader :label="$t('common.fields.materialCode')" v-bind="getSortState('itemCode')" @toggle="toggleSort('itemCode')" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[1].visible" :label="$t('common.fields.materialName')" align="left" prop="itemName" min-width="120" show-overflow-tooltip />
            <el-table-column v-if="columns[2].visible" align="center" prop="batchCode" min-width="90" show-overflow-tooltip>
              <template #header>
                <InventorySortHeader :label="$t('common.fields.batchNumber')" v-bind="getSortState('batchCode')" @toggle="toggleSort('batchCode')" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[3].visible" :label="$t('common.fields.unrestrictedQuantity')" align="left" min-width="90">
              <template #default="scope">{{ formatQty(scope.row.availableQuantity) }}</template>
            </el-table-column>
            <el-table-column v-if="columns[4].visible" :label="$t('common.fields.inspectionQuantity')" align="left" min-width="80">
              <template #default="scope">{{ formatQty(scope.row.inspectionQuantity) }}</template>
            </el-table-column>
            <el-table-column v-if="columns[5].visible" :label="$t('common.fields.blockedQuantity')" align="left" min-width="80">
              <template #default="scope">{{ formatQty(scope.row.blockedQuantity) }}</template>
            </el-table-column>
            <el-table-column v-if="columns[6].visible" :label="$t('wms.common.inTransit')" align="right" prop="transitQuantity" min-width="70">
              <template #default="scope">{{ formatQty(scope.row.transitQuantity) }}</template>
            </el-table-column>
            <el-table-column v-if="columns[7].visible" :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag" min-width="80">
              <template #default="scope">
                <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[8].visible && showInventoryBusinessPartnerColumn" :label="$t('common.fields.businessPartner')" align="center" min-width="90">
              <template #default="scope">
                <span v-if="scope.row.specialInventoryFlag">{{ scope.row.businessCode }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="columns[9].visible && showInventoryBusinessPartnerColumn" :label="$t('common.fields.partnerName')" align="center" min-width="100" show-overflow-tooltip>
              <template #default="scope">
                <span v-if="scope.row.specialInventoryFlag && scope.row.specialInventoryFlag !== 'N'">{{ scope.row.businessName }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="columns[10].visible" :label="$t('common.fields.unit')" align="center" prop="unit" width="80" />
            <el-table-column v-if="columns[11].visible" align="left" prop="warehouseCode" min-width="70" show-overflow-tooltip>
              <template #header>
                <InventorySortHeader :label="$t('common.fields.warehouse')" v-bind="getSortState('warehouseCode')" @toggle="toggleSort('warehouseCode')" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[12].visible" :label="$t('common.fields.storageArea')" align="left" prop="areaCode" min-width="70" show-overflow-tooltip />
            <el-table-column v-if="columns[13].visible" align="left" prop="locationCode" min-width="90" show-overflow-tooltip>
              <template #header>
                <InventorySortHeader :label="$t('common.fields.location')" v-bind="getSortState('locationCode')" @toggle="toggleSort('locationCode')" />
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" class="compact-pagination" />
        </div>
      </div>
    </el-card>

    <div class="add-transfer-bar">
      <el-button type="primary" @click="addSelectedToIssueList" circle class="rotate-button">
        <el-icon>
          <Switch />
        </el-icon>
      </el-button>
    </div>

    <el-card shadow="never" class="transfer-main-card">
      <template #header>
        <div class="transfer-header">
          <span class="header-title">{{ $t('wms.auto.materialRequisitionList_487c94') }}</span>
          <div class="header-actions">
            <el-form :inline="true" class="move-type-form">
              <el-form-item label="">
                <el-select v-model="moveType" style="width: 280px" @change="handleMoveTypeChange">
                  <el-option v-for="item in moveTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <span class="move-type-desc">{{ moveTypeDesc }}</span>
              </el-form-item>
            </el-form>
            <el-checkbox v-model="skipSap">{{ $t('wms.auto.wmsPostingOnly_7903e8') }}</el-checkbox>
            <el-button type="danger" @click="clearIssueList" :disabled="issueList.length === 0">{{ $t('common.fields.clear') }}</el-button>
            <right-toolbar :search="false" :columns="issueColumns" />
          </div>
        </div>
      </template>

      <div class="transfer-form-bar">
        <el-form :model="issueForm" label-width="auto" :inline="true">
          <el-row :gutter="12">
            <el-col :sm="24" :md="8" :lg="8">
              <el-form-item :label="$t('wms.common.materialDocument')">
                <HistoryInput v-model="issueForm.mtsnr" :config="mtsnrConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.materialDocument') })" />
              </el-form-item>
            </el-col>
            <el-col :sm="24" :md="7" :lg="7">
              <el-form-item :label="$t('wms.common.documentHeaderText')">
                <HistoryInput v-model="issueForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.documentHeaderText') })" />
              </el-form-item>
            </el-col>
            <el-col :sm="24" :md="1" :lg="1" class="transfer-more-toggle-col">
              <el-form-item label-width="0">
                <el-button link type="primary" @click="showIssueMore = !showIssueMore">
                  <el-icon class="el-icon--right">
                    <ArrowDown v-if="!showIssueMore" />
                    <ArrowUp v-else />
                  </el-icon>
                </el-button>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row v-show="showIssueMore" :gutter="12" class="transfer-form-more">
            <el-col :sm="24" :md="8" :lg="8">
              <el-form-item :label="$t('common.fields.postingDate')" prop="postingDate">
                <el-date-picker clearable v-model="issueForm.postingDate" type="date" :disabled-date="disabledFutureDate" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.postingDate') })" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <div v-if="resultMessage" class="result-alert">
        <el-alert show-icon center :title="resultMessage" :type="resultStatus ? 'success' : 'error'" :closable="false">
          <template #icon>
            <Bell />
          </template>
        </el-alert>
      </div>

      <el-table :data="issueList" border class="transfer-table" v-loading="tableLoading" :max-height="issueTableHeight">
        <el-table-column type="index" width="40" align="center" />
        <el-table-column v-if="issueColumns[0].visible" :label="$t('common.fields.materialCode')" prop="itemCode" min-width="100" show-overflow-tooltip />
        <el-table-column v-if="issueColumns[1].visible" :label="$t('common.fields.materialName')" prop="itemName" min-width="120" show-overflow-tooltip />
        <el-table-column v-if="issueColumns[2].visible" :label="$t('common.fields.batchNumber')" prop="batchCode" min-width="90" show-overflow-tooltip />
        <el-table-column v-if="issueColumns[3].visible" :label="$t('common.fields.sourceLocationInformation')" width="180">
          <template #default="scope">
            <div>
              <div>{{ $t('wms.common.warehouse') }} {{ scope.row.sourceWarehouseCode }}</div>
              <div>{{ $t('wms.common.zone') }} {{ scope.row.sourceAreaCode }}</div>
              <div>{{ $t('wms.common.location') }} {{ scope.row.sourceLocationCode }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[4].visible" :label="$t('common.fields.quantity')" min-width="180">
          <template #default="scope">
            <div>
              <div>{{ $t('wms.common.unrestrictedQuantity') }} {{ formatQty(scope.row.availableQuantity) }}</div>
              <div>{{ $t('wms.common.quantityUnderInspection') }} {{ formatQty(scope.row.inspectionQuantity) }}</div>
              <div>{{ $t('wms.common.blockedQuantity') }} {{ formatQty(scope.row.blockedQuantity) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[5].visible" :label="$t('common.fields.unit')" prop="unit" align="center" width="80" />
        <el-table-column v-if="issueColumns[6].visible" :label="$t('wms.common.stockId')" align="center" prop="specialInventoryFlag" min-width="90">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[7].visible && showBusinessPartnerColumn" :label="$t('common.fields.businessPartner')" align="center" min-width="110">
          <template #default="scope">
            <template v-if="scope.row.specialInventoryFlag && scope.row.specialInventoryFlag !== 'N'">
              <el-input v-model="scope.row.supplierCode" :placeholder="$t('wms.common.supplierConsignmentCode')" v-if="scope.row.specialInventoryFlag === 'K'" />
              <el-input v-model="scope.row.customerCode" :placeholder="$t('wms.common.customerConsignmentCode')" v-else-if="scope.row.specialInventoryFlag === 'W'" />
              <span v-else-if="scope.row.specialInventoryFlag === 'E'">{{ scope.row.businessCode }}</span>
              <span v-else>{{ scope.row.businessCode || '-' }}</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[8].visible" :label="$t('common.fields.stockType')" prop="inventoryType" align="center" min-width="110">
          <template #default="scope">
            <el-select v-model="scope.row.inventoryType" :placeholder="$t('common.message.choose', { field: $t('common.fields.stockType') })" style="width: 100%" disabled>
              <el-option :label="$t('wms.common.unrestrictedStock')" value="N"></el-option>
              <el-option :label="$t('wms.common.stockUnderInspection')" value="X"></el-option>
              <el-option :label="$t('wms.common.blockedStock')" value="S"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.costCenter')" min-width="200">
          <template #default="scope">
            <el-select v-model="scope.row.costCenter" :placeholder="$t('common.message.choose', { field: $t('common.fields.costCenter') })" filterable clearable :loading="costCenterLoading" style="width: 100%">
              <el-option v-for="item in costCenterOptions" :key="item.costCenter" :label="item.costCenter + ' - ' + item.costCenterName" :value="item.costCenter" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column v-if="isDeptIssueZ01Move" :label="$t('common.fields.orderNumber')" min-width="140">
          <template #default="scope">
            <el-input v-model.trim="scope.row.orderNo" :placeholder="$t('common.label.optional')" clearable />
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[9].visible" :label="$t('wms.auto.materialPickUpQuantity_5509d6')" min-width="120">
          <template #default="scope">
            <el-input-number v-model="scope.row.transferQuantity" :min="0" :max="scope.row.currentQuantity ? parseFloat(scope.row.currentQuantity) : scope.row.currentQuantity" :precision="3" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column v-if="issueColumns[10].visible && showMoveReasonColumn" :label="$t('common.fields.movementReason')" min-width="180">
          <template #default="scope">
            <el-select v-model="scope.row.moveReasonCode" :placeholder="$t('common.message.choose', { field: $t('common.fields.movementReason') })" clearable filterable :loading="moveTypeReasonLoading" style="width: 100%" @change="(code: string) => handleRowMoveReasonChange(scope.row, code)">
              <el-option v-for="item in moveTypeReasonOptions" :key="item.id" :label="item.moveReasonCode + ' - ' + item.moveReasonDesc" :value="item.moveReasonCode" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" width="80" align="center" fixed="right">
          <template #default="scope">
            <el-button type="danger" link icon="Delete" @click="removeFromIssueList(scope.$index)"></el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="submit-bar">
        <el-button :loading="buttonLoading" type="primary" @click="submitIssue" :disabled="issueList.length === 0">{{ moveType }} {{ moveTypeDesc }}</el-button>
        <span class="transfer-count">{{ $t('common.label.total') }} {{ issueList.length }} {{ $t('common.label.records') }}</span>
      </div>
    </el-card>

    <BatchInputDialog ref="batchInputDialogRef" v-model="batchInputDialogVisible" :title="$t('wms.common.enterMultipleMaterialCodes')" :placeholder="$t('wms.common.enterMaterialCodesOrPasteMultipleLines')" @confirm="handleBatchInputConfirm" />
  </div>
</template>

<script setup name="DeptMaterialIssue" lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { computed, onMounted, reactive, ref } from 'vue';
import { listInventoryDetail, transferInventory } from '@/api/wms/inventoryDetail';
import { InventoryDetailForm, InventoryDetailQuery, InventoryDetailVO } from '@/api/wms/inventoryDetail/types';
import { ArrowDown, ArrowRight, ArrowUp, Bell, Switch } from '@element-plus/icons-vue';
import BatchInputDialog from '@/components/BatchInputDialog/index.vue';
import HistoryInput from '@/components/HistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';
import { HttpStatus } from '@/enums/RespEnum';
import { listMoveTypeReason } from '@/api/wms/moveTypeReason';
import { listCostCenterMoveType } from '@/api/wms/costCenterMoveType';
import type { CostCenterMoveTypeVO } from '@/api/wms/costCenterMoveType/types';
import type { MoveTypeReasonVO } from '@/api/wms/moveTypeReason/types';
import { DEFAULT_DEPT_ISSUE_MOVE_TYPE, DEPT_ISSUE_MOVE_TYPES, getDefaultSourceInventoryType, getIssueMoveTypeDesc, isDeptIssueZ01 } from './utils/issueMoveConfig';
import InventorySortHeader from '@/views/wms/components/InventorySortHeader.vue';
import { applyInventorySortToQuery, createDefaultInventorySortRules, getInventorySortState, type InventorySortKey, type InventorySortRule, toggleInventorySort } from '@/views/wms/components/inventorySort';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag'));

const showSearch = ref(true);
const inventoryExpanded = ref(true);
const sortRules = ref<InventorySortRule[]>(createDefaultInventorySortRules());
const getSortState = (key: InventorySortKey) => getInventorySortState(sortRules.value, key);
const toggleSort = (key: InventorySortKey) => {
  sortRules.value = toggleInventorySort(sortRules.value, key);
};
const issueTableHeight = 'calc(100vh - 320px)';

const loading = ref(false);
const tableLoading = ref(false);
const buttonLoading = ref(false);
const inventoryDetailList = ref<InventoryDetailVO[]>([]);
const showInventoryBusinessPartnerColumn = computed(() => inventoryDetailList.value.some((item) => item.specialInventoryFlag && item.specialInventoryFlag !== 'N'));
const selectedSearchItems = ref<InventoryDetailVO[]>([]);
const issueList = ref<any[]>([]);
const showAdvancedSearch = ref(false);
const showIssueMore = ref(false);
const total = ref(0);
const resultMessage = ref('');
const resultStatus = ref(false);

const batchInputDialogVisible = ref(false);
const batchInputDialogRef = ref<InstanceType<typeof BatchInputDialog>>();

const moveType = ref(DEFAULT_DEPT_ISSUE_MOVE_TYPE);
const moveTypeReasonOptions = ref<MoveTypeReasonVO[]>([]);
const moveTypeReasonLoading = ref(false);
const skipSap = ref(false);
const moveTypeOptions = DEPT_ISSUE_MOVE_TYPES;
const moveTypeDesc = computed(() => getIssueMoveTypeDesc(moveType.value));
const isDeptIssueZ01Move = computed(() => isDeptIssueZ01(moveType.value));
const costCenterOptions = ref<CostCenterMoveTypeVO[]>([]);
const costCenterLoading = ref(false);
const showBusinessPartnerColumn = computed(() => issueList.value.some((item) => item.specialInventoryFlag && item.specialInventoryFlag !== 'N'));
const showMoveReasonColumn = computed(() => moveTypeReasonOptions.value.length > 0);

const issueForm = ref({
  mtsnr: '',
  bktxt: '',
  postingDate: null as string | null
});

const queryFormRef = ref<any>(null);
const inventoryTableRef = ref(null);

const historyPage = 'deptMaterialIssue';
const buildHistoryConfig = (key: string): HistoryConfig => ({
  key,
  storage: 'indexedDB',
  maxSize: 10,
  page: historyPage,
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
});

const itemCodeConfig = buildHistoryConfig('itemCode');
const locationCodeConfig = buildHistoryConfig('locationCode');
const businessCodeConfig = buildHistoryConfig('businessCode');
const warehouseCodeConfig = buildHistoryConfig('warehouseCode');
const mtsnrConfig = buildHistoryConfig('mtsnr');
const bktxtConfig = buildHistoryConfig('bktxt');

function formatPostingDate(postingDate?: string | null): string | undefined {
  if (!postingDate) {
    return undefined;
  }
  return postingDate.includes(' ') ? postingDate : `${postingDate} 00:00:00`;
}

function resolveBatchBktxt(bktxt?: string | null): string | undefined {
  return bktxt?.trim() || undefined;
}

function resolveMtsnr(mtsnr?: string | null): string | undefined {
  return mtsnr?.trim() || undefined;
}

const initFormData: InventoryDetailForm = {
  id: undefined,
  itemType: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchCode: undefined,
  availableQuantity: undefined,
  inspectionQuantity: undefined,
  blockedQuantity: undefined,
  unit: undefined,
  specialInventoryFlag: undefined,
  warehouseCode: undefined,
  areaCode: undefined,
  locationCode: undefined,
  businessCode: undefined,
  businessName: undefined,
  remark: undefined
};

const data = reactive<PageData<InventoryDetailForm, InventoryDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    itemType: undefined,
    itemCode: undefined,
    itemCodeStr: undefined,
    itemCodeList: [],
    itemName: undefined,
    batchCode: undefined,
    availableQuantity: undefined,
    inspectionQuantity: undefined,
    blockedQuantity: undefined,
    unit: undefined,
    specialInventoryFlag: undefined,
    warehouseCode: undefined,
    areaCode: undefined,
    locationCode: undefined,
    businessCode: undefined,
    businessName: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialName'), trigger: 'blur' }]
  }
});

const { queryParams } = toRefs(data);

const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.unrestrictedQuantity'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.inspectionQuantity'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.blockedQuantity'), visible: true, children: [] },
  { key: 6, label: translateMessage('wms.auto.quantityInTransit_151796'), visible: false, children: [] },
  { key: 7, label: translateMessage('common.fields.specialStock'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.businessPartner'), visible: true, children: [] },
  { key: 9, label: translateMessage('common.fields.partnerName'), visible: false, children: [] },
  { key: 10, label: translateMessage('common.fields.unit'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 12, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.locationCode'), visible: true, children: [] }
]);

const issueColumns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.sourceLocationInformation'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.quantity'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.unit'), visible: false, children: [] },
  { key: 6, label: translateMessage('wms.common.stockId'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.businessPartner'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.stockType'), visible: true, children: [] },
  { key: 9, label: translateMessage('wms.auto.materialPickUpQuantity_5509d6'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.entity.movementReason'), visible: true, children: [] }
]);

const disabledFutureDate = (time: Date) => {
  const now = new Date();
  now.setSeconds(now.getSeconds() + 3);
  now.setMilliseconds(0);
  return time.getTime() > now.getTime();
};

const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value;
};

const getList = async () => {
  loading.value = true;
  applyInventorySortToQuery(queryParams.value, sortRules.value);
  const res = await listInventoryDetail(queryParams.value);
  inventoryDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  const str = String(queryParams.value.itemCodeStr || '').trim();
  queryParams.value.itemCodeList = str ? str.split(/[,;，；\s]+/).filter(Boolean) : [];
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  inventoryTableRef.value?.clearSelection();
  queryParams.value.itemCodeStr = undefined;
  queryParams.value.itemCodeList = [];
  sortRules.value = createDefaultInventorySortRules();
  batchInputDialogRef.value?.resetInput();
  handleQuery();
};

const handleSelectionChange = (selection: InventoryDetailVO[]) => {
  selectedSearchItems.value = selection;
};

const addSelectedToIssueList = () => {
  if (selectedSearchItems.value.length === 0) {
    proxy.$modal.msgWarning(translateMessage('wms.common.selectStockToAdd'));
    return;
  }

  const sourceInventoryType = getDefaultSourceInventoryType();
  const newItems = selectedSearchItems.value.map((item) => {
    const currentQuantity = item.availableQuantity || 0;
    return {
      id: item.id,
      itemCode: item.itemCode,
      itemName: item.itemName,
      batchCode: item.batchCode,
      currentQuantity,
      availableQuantity: item.availableQuantity,
      inspectionQuantity: item.inspectionQuantity,
      blockedQuantity: item.blockedQuantity,
      unit: item.unit,
      sourceWarehouseCode: item.warehouseCode,
      sourceAreaCode: item.areaCode,
      sourceLocationCode: item.locationCode,
      targetWarehouseCode: item.warehouseCode,
      targetAreaCode: item.areaCode,
      targetLocationCode: item.locationCode,
      specialInventoryFlag: item.specialInventoryFlag,
      inventoryType: sourceInventoryType,
      targetInventoryType: sourceInventoryType,
      transferQuantity: null,
      businessCode: item.businessCode,
      businessName: item.businessName,
      supplierCode: item.specialInventoryFlag === 'K' ? item.businessCode : '',
      customerCode: item.specialInventoryFlag === 'W' ? item.businessCode : '',
      costCenter: '',
      orderNo: '',
      moveReasonCode: '',
      moveReasonDesc: ''
    };
  });

  let addedCount = 0;
  newItems.forEach((newItem) => {
    issueList.value.push(newItem);
    addedCount++;
  });

  proxy.$modal.msgSuccess(`${translateMessage('wms.auto.addedSuccessfully_79ef76')}${addedCount}${translateMessage('wms.auto.recordsToTheMaterial_bc71fa')}`);
};

const removeFromIssueList = (index: number) => {
  issueList.value.splice(index, 1);
};

const clearIssueList = () => {
  issueList.value = [];
};

function resolveMoveReasonDesc(code?: string | null): string | undefined {
  if (!code) {
    return undefined;
  }
  return moveTypeReasonOptions.value.find((item) => item.moveReasonCode === code)?.moveReasonDesc;
}

function handleRowMoveReasonChange(row: any, code: string) {
  row.moveReasonDesc = resolveMoveReasonDesc(code) || '';
}

const loadMoveTypeReasonOptions = async () => {
  if (!moveType.value) {
    moveTypeReasonOptions.value = [];
    return;
  }
  moveTypeReasonLoading.value = true;
  try {
    const res = await listMoveTypeReason({
      moveType: moveType.value,
      pageNum: 1,
      pageSize: 500
    });
    moveTypeReasonOptions.value = res.rows || [];
  } catch {
    moveTypeReasonOptions.value = [];
  } finally {
    moveTypeReasonLoading.value = false;
  }
};

const loadCostCenterOptions = async () => {
  if (!moveType.value) {
    costCenterOptions.value = [];
    return;
  }
  costCenterLoading.value = true;
  try {
    const res = await listCostCenterMoveType({
      moveType: moveType.value,
      pageNum: 1,
      pageSize: 5000
    });
    costCenterOptions.value = res.rows || [];
  } catch {
    costCenterOptions.value = [];
  } finally {
    costCenterLoading.value = false;
  }
};

const handleMoveTypeChange = async () => {
  resultMessage.value = '';
  await Promise.all([loadMoveTypeReasonOptions(), loadCostCenterOptions()]);
  const allowedCostCenters = new Set(costCenterOptions.value.map((item) => item.costCenter));
  const sourceInventoryType = getDefaultSourceInventoryType();
  issueList.value.forEach((item) => {
    item.inventoryType = sourceInventoryType;
    item.targetInventoryType = sourceInventoryType;
    item.moveReasonCode = '';
    item.moveReasonDesc = '';
    if (!allowedCostCenters.has(item.costCenter)) {
      item.costCenter = '';
    }
    if (!isDeptIssueZ01Move.value) {
      item.orderNo = '';
    }
  });
};

const submitIssue = async () => {
  const validItems = issueList.value.filter((item) => item.transferQuantity > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (validItems.length === 0) {
    resultMessage.value = '没有有效的领料记录';
    resultStatus.value = false;
    return;
  }

  const missingCostCenter = validItems.filter((item) => !String(item.costCenter || '').trim());
  if (missingCostCenter.length > 0) {
    resultMessage.value = '部门领料须为每行选择成本中心';
    resultStatus.value = false;
    return;
  }

  validItems.forEach((item) => {
    item.targetWarehouseCode = item.sourceWarehouseCode;
    item.targetAreaCode = item.sourceAreaCode;
    item.targetLocationCode = item.sourceLocationCode;
    item.targetInventoryType = item.inventoryType;
  });

  const overQuantityItems = validItems.filter((item) => item.transferQuantity > item.currentQuantity);
  if (overQuantityItems.length > 0) {
    resultMessage.value = '领料数量不能超过当前可用数量';
    resultStatus.value = false;
    return;
  }

  if (skipSap.value) {
    try {
      await proxy?.$modal.confirm(translateMessage('wms.common.wmsOnlyPostingSkipsSapPostingContinue'));
    } catch {
      return;
    }
  }

  buttonLoading.value = true;
  try {
    const transferRequests = validItems.map((item) => ({
      ...item,
      inventoryDetailId: item.id,
      moveType: moveType.value,
      targetWarehouseCode: item.targetWarehouseCode,
      targetAreaCode: item.targetAreaCode,
      targetLocationCode: item.targetLocationCode,
      targetInventoryType: item.targetInventoryType,
      transferQuantity: item.transferQuantity,
      specialInventoryFlag: item.specialInventoryFlag,
      businessCode: item.businessCode,
      businessName: item.businessName,
      moveReasonCode: item.moveReasonCode || undefined,
      moveReasonDesc: item.moveReasonDesc || resolveMoveReasonDesc(item.moveReasonCode),
      costCenter: item.costCenter || undefined,
      orderNo: isDeptIssueZ01Move.value ? item.orderNo || undefined : undefined
    }));

    const res: any = await transferInventory({
      inventoryTransferBoList: transferRequests,
      transferType: 0,
      moveType: moveType.value,
      mtsnr: resolveMtsnr(issueForm.value.mtsnr),
      bktxt: resolveBatchBktxt(issueForm.value.bktxt),
      postingDate: formatPostingDate(issueForm.value.postingDate),
      skipSap: skipSap.value || undefined
    });

    if (res.code !== HttpStatus.SUCCESS) {
      resultMessage.value = res.msg;
      resultStatus.value = false;
      return;
    }
    resultMessage.value = res.msg || `成功领料${transferRequests.length}条记录`;
    resultStatus.value = true;
    issueList.value = [];
    issueForm.value.mtsnr = '';
    issueForm.value.bktxt = '';
    issueForm.value.postingDate = null;
    handleQuery();
  } catch (error: any) {
    resultMessage.value = error.message || '领料失败';
    resultStatus.value = false;
  } finally {
    buttonLoading.value = false;
  }
};

const openBatchInputDialog = () => {
  batchInputDialogVisible.value = true;
};

const handleBatchInputConfirm = (values: string[]) => {
  queryParams.value.itemCodeStr = values.join(',');
  handleQuery();
};

onMounted(() => {
  loadMoveTypeReasonOptions();
  loadCostCenterOptions();
  getList();
});
</script>

<style scoped>
.transfer-page {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: calc(100vh - 100px);
}

.inventory-card {
  flex: 0 0 auto;
}

.inventory-card :deep(.el-card__header) {
  padding: 10px 16px;
}

.inventory-card :deep(.el-card__body) {
  padding: 0;
}

.inventory-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.inventory-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.inventory-collapse-icon {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  transition: transform 0.2s;
}

.inventory-collapse-icon.is-expanded {
  transform: rotate(90deg);
}

.inventory-header-title {
  font-size: 16px;
  font-weight: 600;
}

.inventory-card-body {
  padding: 12px 16px 16px;
}

.compact-form :deep(.el-form-item) {
  margin-bottom: 6px;
  margin-right: 10px;
}

.search-result {
  margin-top: 4px;
}

.compact-pagination :deep(.el-pagination),
.compact-pagination :deep(.el-pagination__total),
.compact-pagination :deep(.el-pagination__jump),
.compact-pagination :deep(.el-pagination .el-select .el-input__inner),
.compact-pagination :deep(.el-pagination .btn-prev),
.compact-pagination :deep(.el-pagination .btn-next),
.compact-pagination :deep(.el-pagination .el-pager li) {
  font-size: 12px;
}

.add-transfer-bar {
  text-align: center;
  padding: 4px 0;
}

.rotate-button {
  transform: rotate(90deg);
}

.transfer-main-card {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.transfer-main-card :deep(.el-card__header) {
  padding: 8px 12px;
}

.transfer-main-card :deep(.el-card__body) {
  padding: 8px 12px 10px;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.transfer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.move-type-form {
  margin-bottom: 0;
}

.move-type-form :deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 0;
}

.move-type-desc {
  margin-left: 6px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  white-space: nowrap;
}

.transfer-form-bar {
  padding: 6px 8px;
  margin-bottom: 6px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
}

.transfer-form-bar :deep(.el-form-item) {
  margin-bottom: 0;
}

.transfer-more-toggle-col {
  display: flex;
  align-items: center;
}

.transfer-form-more {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--el-border-color-lighter);
}

.transfer-form-more :deep(.el-form-item) {
  margin-bottom: 0;
}

.result-alert {
  margin-bottom: 6px;
}

.result-alert :deep(.el-alert) {
  padding: 6px 10px;
}

.transfer-table {
  flex: 1;
}

.submit-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
  padding-top: 4px;
}

.transfer-count {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 768px) {
  .transfer-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
