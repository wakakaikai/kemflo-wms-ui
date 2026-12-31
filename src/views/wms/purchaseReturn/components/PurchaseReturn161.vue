<template>
  <el-row :gutter="20">
    <el-col :span="24">
      <el-card shadow="never" class="search-card history-card" :class="{ 'is-history-collapsed': !historyExpanded }">
        <template #header>
          <div class="history-card-header">
            <div class="history-header-left" @click="historyExpanded = !historyExpanded">
              <el-icon class="history-collapse-icon" :class="{ 'is-expanded': historyExpanded }">
                <ArrowRight />
              </el-icon>
              <span class="history-header-title">{{ $t('wms.auto.purchaseOrderDetailsReturns_5a8d1e') }}</span>
            </div>
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
          </div>
        </template>

        <div v-show="historyExpanded" class="history-card-body">
          <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('wms.common.purchaseOrder')" prop="poNumber">
              <HistoryInput v-model="queryParams.poNumber" :config="poNumberConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.purchaseOrder') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lineItem')" prop="itemNumber">
              <HistoryInput v-model="queryParams.itemNumber" :config="itemNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.lineItem') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode">
              <el-input v-model="queryParams.supplierCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierName')" prop="supplierName">
              <el-input v-model="queryParams.supplierName" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.purchasingCategory')" prop="poCategory">
              <el-select v-model="queryParams.poCategory" :placeholder="$t('common.message.choose', { field: $t('wms.common.purchasingCategory') })" clearable>
                <el-option v-for="dict in wms_purchase_category" :key="dict.value" :label="dict.value + ' - ' + dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('wms.auto.showReturnedItems_83064c')" prop="showOpenQuantityZero">
              <el-checkbox v-model="queryParams.showOpenQuantityZero" @change="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery" :loading="loading">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <div class="search-result">
            <PurchaseOrderDetailTreeTable ref="purchaseTableRef" :rows="purchaseOrderDetailList" mode="history" :columns="columns" :loading="loading" height="300" :received-quantity-label="$t('wms.auto.quantityReturned_a190cf')" show-move-type :default-expand-all="false" :wms_purchase_category="wms_purchase_category" @selection-change="handleSelectionChange" />
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
          </div>
        </div>
      </el-card>
    </el-col>

    <div style="margin: 20px 0; text-align: center; width: 100%">
      <el-button type="primary" @click="addSelectedToReturnList" circle class="rotate-button">
        <el-icon>
          <Switch />
        </el-icon>
      </el-button>
    </div>

    <el-col :span="24">
      <el-card shadow="never" class="transfer-main-card" :class="{ 'is-transfer-collapsed': !transferExpanded }">
        <template #header>
          <div class="transfer-header">
            <div class="history-header-left" @click="transferExpanded = !transferExpanded">
              <el-icon class="history-collapse-icon" :class="{ 'is-expanded': transferExpanded }">
                <ArrowRight />
              </el-icon>
              <span class="header-title">{{ $t('wms.common.returns') }}</span>
            </div>
            <div class="header-actions" @click.stop>
              <el-button type="danger" @click="clearReturnList" :disabled="returnList.length === 0">{{ $t('wms.common.clearList') }}</el-button>
            </div>
          </div>
        </template>

        <div v-show="transferExpanded" class="transfer-card-body">
          <el-form :model="fixedReturnForm" ref="fixedReturnFormRef" label-width="auto" :inline="true">
            <el-row :gutter="20">
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('wms.auto.deliveryNote_fbe452')">
                  <HistoryInput v-model="fixedReturnForm.lfsnr" :config="lfsnrConfig" :placeholder="$t('wms.auto.pleaseEnterTheDelivery_1a186b')" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('common.fields.headerText')" prop="bktxt">
                  <HistoryInput v-model="fixedReturnForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.headerText') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('common.fields.postingDate')" prop="postingDate">
                  <el-date-picker clearable v-model="fixedReturnForm.postingDate" type="date" :disabled-date="disabledFutureDate" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.postingDate') })" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div v-if="resultMessage" class="m-y-2">
            <el-alert show-icon center :title="resultMessage" :type="resultStatus ? 'success' : 'error'">
              <template #icon>
                <Bell />
              </template>
            </el-alert>
          </div>

          <PurchaseOrderDetailTreeTable :rows="returnList" mode="operation" :selectable="false" :default-expand-all="true" max-height="400" :loading="tableLoading">
            <template #columns>
              <el-table-column :label="$t('common.fields.sequenceNumber')" width="60" align="center">
                <template #default="scope">
                  <span v-if="isPoDetailParentRow(scope.row)">{{ returnList.findIndex((item) => item.inboundRowKey === scope.row.inboundRowKey) + 1 || '' }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.movementType')" prop="moveType" width="88" align="center" />
              <el-table-column :label="$t('wms.common.purchaseOrder')" prop="poNumber" min-width="120" />
              <el-table-column :label="$t('common.fields.lineItem')" prop="itemNumber" width="70">
                <template #default="scope">
                  <span>{{ scope.row.itemNumber ?? '' }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('wms.common.purchasingCategory')" prop="poCategory" align="center" width="100">
                <template #default="scope">
                  <dict-tag v-if="isPoDetailParentRow(scope.row)" :options="wms_purchase_category" :value="scope.row.poCategory" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.itemNumber')" prop="materialCode" min-width="135" />
              <el-table-column :label="$t('common.fields.materialDescription')" prop="materialDesc" min-width="160" show-overflow-tooltip />
              <el-table-column :label="$t('wms.common.openQuantity')" min-width="120" align="center">
                <template #default="scope">
                  <template v-if="isPoDetailParentRow(scope.row)">
                    {{ formatQtyWithUnit(scope.row.openQuantity, scope.row.orderUnit) }}
                  </template>
                  <template v-else>
                    {{ formatQtyWithUnit(formatBomOpenOrderQuantity(scope.row), scope.row.orderUnit) }}
                  </template>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.sourceLocationInformation')" min-width="180">
                <template #default="scope">
                  <div v-if="isPoDetailParentRow(scope.row)" class="source-location-cell">
                    <div>
                      <div>{{ $t('wms.common.warehouse') }} {{ scope.row.sourceWarehouseCode || '-' }}</div>
                      <div>{{ $t('wms.common.zone') }} {{ scope.row.sourceAreaCode || '-' }}</div>
                      <div>{{ $t('wms.common.location') }} {{ scope.row.sourceLocationCode || '-' }}</div>
                    </div>
                    <el-button link type="primary" icon="Search" @click="openInventoryDialog(scope.row)"></el-button>
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.batchNumber')" prop="batchCode" min-width="120" show-overflow-tooltip />
              <el-table-column :label="$t('wms.common.stockId')" align="center" prop="specialInventoryFlag" min-width="100">
                <template #default="scope">
                  <dict-tag v-if="isPoDetailParentRow(scope.row)" :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.businessPartner')" align="center" min-width="120" show-overflow-tooltip>
                <template #default="scope">
                  <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.businessCode || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.stockType')" prop="inventoryType" align="center" min-width="100">
                <template #default="scope">
                  <dict-tag v-if="isPoDetailParentRow(scope.row)" :options="wms_inventory_type" :value="scope.row.inventoryType" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('wms.common.returnQuantity')" align="center" width="180">
                <template #default="scope">
                  <template v-if="isPoDetailParentRow(scope.row)">
                    <el-input-number v-model="scope.row.returnQuantity" :min="0" :max="getReturnQuantityMax(scope.row)" :precision="3" size="small" controls-position="right" @change="handleParentReturnQuantityChange(scope.row)" />
                    <span class="issue-qty-unit">{{ scope.row.orderUnit || '' }}</span>
                  </template>
                  <template v-else>
                    <el-input-number v-model="scope.row.returnQuantity" :min="0" :precision="3" size="small" controls-position="right" @change="handleChildReturnQuantityChange(scope.row)" />
                    <span class="issue-qty-unit">{{ scope.row.orderUnit || '' }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column :label="$t('wms.auto.quantityOfInventoryUnits_f3d86a')" min-width="110" align="center">
                <template #default="scope">
                  {{ formatQtyWithUnit(scope.row.inventoryQuantity, scope.row.inventoryUnit || scope.row.orderUnit) }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.label.operations')" width="80" align="center">
                <template #default="scope">
                  <el-button v-if="isPoDetailParentRow(scope.row)" type="danger" link icon="Delete" @click="removeFromReturnList(returnList.findIndex((item) => item.inboundRowKey === scope.row.inboundRowKey))"></el-button>
                </template>
              </el-table-column>
            </template>
          </PurchaseOrderDetailTreeTable>

          <div style="margin-top: 20px; text-align: center">
            <el-button :loading="buttonLoading" type="primary" @click="submitForm" :disabled="returnList.length === 0"> {{ $t('wms.auto.purchaseReturn_2a2c47') }} <el-tooltip :content="$t('wms.auto.mainlyUsedForReturns_16035d')" placement="top">
                <el-icon class="ml-1">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>
            </el-button>
          </div>
        </div>
      </el-card>
    </el-col>
  </el-row>

  <InventorySelectionDialog v-model="inventoryDialog.visible" :material-code="inventoryDialog.row?.materialCode || ''" :material-desc="inventoryDialog.row?.materialDesc || ''" :issue-qty="Number(inventoryDialog.row?.returnQuantity || inventoryDialog.row?.openQuantity || 0)" :unit="inventoryDialog.row?.orderUnit || inventoryDialog.row?.inventoryUnit || ''" :general-only="false" :special-inventory-flag="inventoryDialog.row?.specialInventoryFlag || 'N'" :business-code="resolveInventoryBusinessCode(inventoryDialog.row)" @confirm="applyInventorySelection" />
</template>

<script setup name="PurchaseReturn161" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { listPurchaseOrderDetail } from '@/api/wms/purchaseOrderDetail';
import { PurchaseOrderDetailVO, PurchaseOrderDetailQuery, PurchaseOrderDetailForm } from '@/api/wms/purchaseOrderDetail/types';
import { returnPurchaseInventory } from '@/api/wms/inventoryDetail';
import HistoryInput from '@/components/HistoryInput/index.vue';
import InventorySelectionDialog from '@/views/wms/inventoryDetail/components/InventorySelectionDialog.vue';
import PurchaseOrderDetailTreeTable from '@/views/wms/purchaseOrderDetail/components/PurchaseOrderDetailTreeTable.vue';
import { formatBomOpenOrderQuantity, inheritPoItemNumberOnBom, isOutsourcingCategory, isPoDetailParentRow, PoDetailTreeRow } from '@/views/wms/purchaseOrderDetail/utils/purchaseOrderDetailTree';
import { formatQtyWithUnit } from '@/utils/ruoyi';
import { ArrowRight, Bell, QuestionFilled, Switch } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_purchase_category, wms_inventory_type, wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_purchase_category', 'wms_inventory_type', 'wms_inventory_special_flag'));

const purchaseOrderDetailList = ref<PurchaseOrderDetailVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const historyExpanded = ref(true);
const transferExpanded = ref(true);
const total = ref(0);
const resultMessage = ref('');
const resultStatus = ref(false);
const buttonLoading = ref(false);
const tableLoading = ref(false);
const selectedSearchItems = ref<PurchaseOrderDetailVO[]>([]);
const returnList = ref<any[]>([]);
const fixedReturnForm = ref({
  lfsnr: '',
  bktxt: '',
  postingDate: null
});
const queryFormRef = ref<ElFormInstance>();
const purchaseTableRef = ref<InstanceType<typeof PurchaseOrderDetailTreeTable>>();
const fixedReturnFormRef = ref<ElFormInstance>();
let returnRowKeySeq = 0;
const createReturnRowKey = () => `return161-${Date.now()}-${++returnRowKeySeq}`;
const inventoryDialog = reactive<{ visible: boolean; row: any | null }>({
  visible: false,
  row: null
});

const resolveInventoryBusinessCode = (row: any) => {
  const specialInventoryFlag = String(row?.specialInventoryFlag || 'N')
    .trim()
    .toUpperCase();
  if (specialInventoryFlag === 'N') {
    return '';
  }
  if (specialInventoryFlag === 'W') {
    return row?.businessCode || row?.customerCode || '';
  }
  return row?.businessCode || row?.supplierCode || '';
};

const initFormData: PurchaseOrderDetailForm = {
  id: undefined,
  poNumber: undefined,
  itemNumber: undefined,
  materialCode: undefined,
  materialDesc: undefined,
  shortText: undefined,
  orderQuantity: undefined,
  orderUnit: undefined,
  returnFlag: 'X',
  openQuantity: undefined,
  itemDeleteFlag: undefined,
  completedFlag: undefined,
  enableSapSync: true,
  showOpenQuantityZero: false,
  remark: undefined
};

const data = reactive<PageData<PurchaseOrderDetailForm, PurchaseOrderDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    poNumber: undefined,
    itemNumber: undefined,
    supplierCode: undefined,
    supplierName: undefined,
    poCategory: undefined,
    materialCode: undefined,
    materialDesc: undefined,
    shortText: undefined,
    orderQuantity: undefined,
    orderUnit: undefined,
    returnFlag: 'X',
    openQuantity: undefined,
    itemDeleteFlag: undefined,
    completedFlag: undefined,
    enableSapSync: true,
    showOpenQuantityZero: false,
    params: {}
  },
  rules: {}
});

const { queryParams } = toRefs(data);

const poNumberConfig: HistoryConfig = {
  key: 'poNumber',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseReturn161',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const lfsnrConfig: HistoryConfig = {
  key: 'lfsnr',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseReturn161',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const bktxtConfig: HistoryConfig = {
  key: 'bktxt',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseReturn161',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const itemNoConfig: HistoryConfig = {
  key: 'itemNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseReturn161',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};

const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('wms.common.purchaseOrder'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.lineItem'), visible: true, children: [] },
  { key: 2, label: translateMessage('wms.auto.scheduling_76d6bc'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.deliveryDate'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.itemNumber'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.previousItemNumber'), visible: false, children: [] },
  { key: 6, label: translateMessage('common.fields.materialDescription'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.orderQuantity'), visible: true, children: [] },
  { key: 8, label: translateMessage('wms.auto.quantityReturned_a190cf'), visible: true, children: [] },
  { key: 9, label: translateMessage('wms.common.openQuantity'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.fields.orderUnit'), visible: true, children: [] },
  { key: 11, label: translateMessage('wms.auto.qualityInspectionRequired_8db6cb'), visible: false, children: [] },
  { key: 12, label: translateMessage('wms.auto.quantityOfInventoryUnits_f3d86a'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.stockUnit'), visible: false, children: [] },
  { key: 14, label: translateMessage('common.fields.conversionRatio'), visible: false, children: [] },
  { key: 15, label: translateMessage('common.fields.supplierCode'), visible: true, children: [] },
  { key: 16, label: translateMessage('common.fields.supplierName'), visible: true, children: [] },
  { key: 17, label: translateMessage('wms.common.purchasingCategory'), visible: true, children: [] }
]);

const disabledFutureDate = (time: Date) => {
  const now = new Date();
  now.setSeconds(now.getSeconds() + 3);
  now.setMilliseconds(0);
  return time.getTime() > now.getTime();
};

function formatPostingDate(postingDate?: string | null): string | undefined {
  if (!postingDate) {
    return undefined;
  }
  return postingDate.includes(' ') ? postingDate : `${postingDate} 00:00:00`;
}

const resolveCurrentInventoryQuantity = (row: any) => {
  if (row.inventoryType === 'X') {
    return Number(row.inspectionQuantity ?? 0);
  }
  if (row.inventoryType === 'S') {
    return Number(row.blockedQuantity ?? 0);
  }
  return Number(row.availableQuantity ?? 0);
};

const getReturnQuantityMax = (row: any) => {
  const openQty = Number(row.openQuantity ?? 0);
  const inventoryQty = resolveCurrentInventoryQuantity(row);
  if (row.sourceLocationCode && inventoryQty > 0) {
    return Math.min(openQty, inventoryQty);
  }
  return openQty;
};

const getList = async () => {
  loading.value = true;
  try {
    queryParams.value.returnFlag = 'X';
    const res = await listPurchaseOrderDetail(queryParams.value);
    purchaseOrderDetailList.value = res.rows;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

const calculateInventoryQuantity = (row: any) => {
  row.inventoryQuantity = ((row.returnQuantity || 0) * (row.conversionRatio || 1)).toFixed(3);
};

const getBomConversionRatio = (bom: any) => {
  const ratio = Number(bom.conversionRatio || 1);
  return ratio > 0 ? ratio : 1;
};

const getBomReturnQuantity = (row: any, bom: any) => {
  const parentOpenQuantity = Number(row.openQuantity || 0);
  const returnQuantity = Number(row.returnQuantity || 0);
  const bomOpenInventoryQuantity = Number(bom.openQuantity ?? bom.componentQty ?? 0);
  const ratio = parentOpenQuantity > 0 ? returnQuantity / parentOpenQuantity : 1;
  const inventoryQuantity = bomOpenInventoryQuantity * ratio;
  return Number((inventoryQuantity / getBomConversionRatio(bom)).toFixed(3));
};

const syncBomReturnQuantity = (row: any) => {
  (row.purchaseOrderBomScheduleVoList || []).forEach((bom: any) => {
    if (bom.inventoryDetailId || bom.batchCode) {
      return;
    }
    bom.returnQuantity = getBomReturnQuantity(row, bom);
    calculateInventoryQuantity(bom);
  });
};

const applyReturnQuantityChange = (row: any) => {
  if (row.returnQuantity === null || row.returnQuantity === undefined || row.returnQuantity === '') {
    row.inventoryQuantity = 0;
  } else {
    calculateInventoryQuantity(row);
  }
};

const handleParentReturnQuantityChange = (row: any) => {
  applyReturnQuantityChange(row);
  syncBomReturnQuantity(row);
};

const handleChildReturnQuantityChange = (row: any) => {
  applyReturnQuantityChange(row);
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.returnFlag = 'X';
  purchaseTableRef.value?.clearSelection();
  handleQuery();
};

const handleSelectionChange = (selection: PoDetailTreeRow[]) => {
  selectedSearchItems.value = selection.filter(isPoDetailParentRow) as PurchaseOrderDetailVO[];
};

const addSelectedToReturnList = () => {
  if (selectedSearchItems.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseReturn.selectPurchaseOrderLinesToReturn'));
    return;
  }
  const newItems = selectedSearchItems.value.map((item) => {
    const outsourcing = isOutsourcingCategory(item.poCategory);
    const bomList = outsourcing
      ? (item.purchaseOrderBomScheduleVoList || []).map((bom) => {
          const stub = { ...item, returnQuantity: item.openQuantity };
          const childReturnQty = getBomReturnQuantity(stub, bom);
          const conversionRatio = getBomConversionRatio(bom);
          const originBomKey = `${bom.scheduleNumber || ''}_${bom.componentMaterial || ''}_${bom.id ?? ''}`;
          return inheritPoItemNumberOnBom(
            {
              ...bom,
              moveType: '543',
              conversionRatio,
              originBomKey,
              returnQuantity: childReturnQty,
              inventoryQuantity: (childReturnQty * conversionRatio).toFixed(3)
            },
            item
          );
        })
      : [];
    return {
      ...item,
      inboundRowKey: createReturnRowKey(),
      moveType: '161',
      purchaseOrderBomScheduleVoList: bomList,
      returnQuantity: undefined,
      conversionRatio: item.conversionRatio || 1,
      inventoryQuantity: 0,
      specialInventoryFlag: undefined,
      inventoryType: undefined,
      businessCode: undefined,
      businessName: undefined,
      sourceWarehouseCode: undefined,
      sourceAreaCode: undefined,
      sourceLocationCode: undefined,
      batchCode: undefined,
      availableQuantity: item.openQuantity,
      inspectionQuantity: item.inspectionQuantity,
      blockedQuantity: item.blockedQuantity
    };
  });
  returnList.value.push(...newItems);
  proxy?.$modal.msgSuccess(translateMessage('common.message.addedRecordsToReturnList', { count: newItems.length }));
  purchaseTableRef.value?.clearSelection();
};

const removeFromReturnList = (index: number) => {
  returnList.value.splice(index, 1);
};

const clearReturnList = () => {
  returnList.value = [];
  fixedReturnForm.value.lfsnr = '';
  fixedReturnForm.value.bktxt = '';
  fixedReturnForm.value.postingDate = null;
};

const openInventoryDialog = (row: any) => {
  if (!isPoDetailParentRow(row)) {
    return;
  }
  if (!String(row.materialCode || '').trim()) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseReturn.enterItemNumberFirst'));
    return;
  }
  inventoryDialog.visible = true;
  inventoryDialog.row = row;
};

const applyInventorySelection = async (payload: { locations: any[] }) => {
  const row = inventoryDialog.row;
  const selected = payload.locations?.[0];
  if (!row || !selected) {
    return;
  }
  row.inventoryDetailId = selected.id;
  row.batchCode = selected.batchCode || '';
  row.warehouseCode = selected.warehouseCode;
  row.areaCode = selected.areaCode;
  row.locationCode = selected.locationCode;
  row.sourceWarehouseCode = selected.warehouseCode;
  row.sourceAreaCode = selected.areaCode;
  row.sourceLocationCode = selected.locationCode;
  row.specialInventoryFlag = selected.specialInventoryFlag || '';
  row.inventoryType = selected.inventoryType || row.inventoryType || 'N';
  row.availableQuantity = Number(selected.availableQuantity ?? 0);
  row.inspectionQuantity = Number(selected.inspectionQuantity ?? 0);
  row.blockedQuantity = Number(selected.blockedQuantity ?? 0);
  row.inventoryUnit = selected.unit || row.inventoryUnit || row.orderUnit;
  handleInventoryTypeChange(-1, row);
  const pickQty = Number(selected.pickQty ?? 0);
  row.returnQuantity = Math.min(pickQty, getReturnQuantityMax(row));
  handleParentReturnQuantityChange(row);
  await nextTick();
  row.businessCode = selected.businessCode || '';
  row.businessName = selected.businessName || '';
  inventoryDialog.visible = false;
};

const handleInventoryTypeChange = (index: number, row: any) => {
  const item = returnList.value[index] || row;
  item.currentQuantity = resolveCurrentInventoryQuantity(item);
};

const submitForm = async () => {
  const validReturnList = returnList.value.filter((item) => item.returnQuantity > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (validReturnList.length === 0) {
    resultMessage.value = '退货数量不能都为0';
    resultStatus.value = false;
    return;
  }

  const missingLocationItems = validReturnList.filter((item) => !item.sourceLocationCode && !item.locationCode);
  if (missingLocationItems.length > 0) {
    resultMessage.value = '请为所有退货行选择源库存明细';
    resultStatus.value = false;
    return;
  }

  const overQuantityItems = validReturnList.filter((item) => item.returnQuantity > item.openQuantity || item.returnQuantity > getReturnQuantityMax(item));
  if (overQuantityItems.length > 0) {
    resultMessage.value = '退货数量不能超过未清数量';
    resultStatus.value = false;
    return;
  }

  buttonLoading.value = true;
  try {
    const postingDate = formatPostingDate(fixedReturnForm.value.postingDate) || '';
    const returnRequests = validReturnList.map((item) => ({
      moveType: '161',
      sourceDocCode: item.poNumber,
      sourceDocType: 'PO',
      poItemNo: item.itemNumber,
      itemCode: item.materialCode,
      itemName: item.materialDesc,
      batchCode: item.batchCode,
      returnQuantity: item.returnQuantity,
      poUnit: item.orderUnit,
      inventoryType: item.inventoryType,
      inventoryQuantity: item.inventoryQuantity,
      inventoryUnit: item.inventoryUnit,
      conversionRatio: item.conversionRatio,
      specialInventoryFlag: item.specialInventoryFlag,
      businessCode: item.businessCode,
      businessName: item.businessName,
      targetLocationCode: item.sourceLocationCode || item.locationCode
    }));
    const res: any = await returnPurchaseInventory({
      purchaseOrderReturnBoList: returnRequests,
      returnType: 1,
      lfsnr: fixedReturnForm.value.lfsnr || '',
      bktxt: fixedReturnForm.value.bktxt || '',
      postingDate: postingDate
    });
    if (res.code !== HttpStatus.SUCCESS) {
      resultMessage.value = res.msg;
      resultStatus.value = false;
      return;
    }
    resultMessage.value = res.msg || `采购退货161成功${returnRequests.length}条记录`;
    resultStatus.value = true;
    returnList.value = [];
    fixedReturnForm.value.lfsnr = '';
    fixedReturnForm.value.bktxt = '';
    fixedReturnForm.value.postingDate = null;
    handleQuery();
  } catch (error) {
    resultMessage.value = error.message || '退货失败';
    resultStatus.value = false;
  } finally {
    buttonLoading.value = false;
  }
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.issue-qty-unit {
  margin-left: 6px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.search-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 300px;
}

.history-card.is-history-collapsed :deep(.el-card__body),
.transfer-main-card.is-transfer-collapsed :deep(.el-card__body) {
  display: none;
}

.history-card.is-history-collapsed {
  min-height: 0;
}

.history-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.history-header-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.history-collapse-icon {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  transition: transform 0.2s ease;
}

.history-collapse-icon.is-expanded {
  transform: rotate(90deg);
}

.history-header-title,
.header-title {
  font-weight: 600;
}

.transfer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.transfer-card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.source-location-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rotate-button :deep(.el-icon) {
  transform: rotate(90deg);
}
</style>
