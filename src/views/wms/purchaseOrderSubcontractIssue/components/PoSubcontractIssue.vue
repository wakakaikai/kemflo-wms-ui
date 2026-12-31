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
              <span class="history-header-title">{{ $t('wms.auto.purchaseOrderBomMaterial_26f933') }}</span>
            </div>
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
          </div>
        </template>

        <div v-show="historyExpanded" class="history-card-body">
          <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.purchaseOrderNumber')" prop="poNumber">
              <HistoryInput v-model="queryParams.poNumber" :config="poNumberConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumber') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lineItem')" prop="itemNumber">
              <HistoryInput v-model="queryParams.itemNumber" :config="itemNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.lineItem') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.componentMaterials_650aca')" prop="componentMaterial">
              <HistoryInput v-model="queryParams.componentMaterial" :config="materialConfig" :placeholder="$t('wms.auto.pleaseEnterTheComponent_a70a42')" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.showShipped_bd7347')" prop="showOpenQuantityZero">
              <el-checkbox v-model="queryParams.showOpenQuantityZero" @change="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery" :loading="loading">{{ $t('common.fields.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <div class="search-result">
            <el-table ref="bomTableRef" :data="bomList" height="300" border v-loading="loading" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column v-if="columns[0].visible" :label="$t('common.fields.purchaseOrderNumber')" align="left" prop="poNumber" fixed="left" min-width="120" />
              <el-table-column v-if="columns[1].visible" :label="$t('common.fields.lineItem')" align="left" prop="itemNumber" fixed="left" min-width="80" />
              <el-table-column v-if="columns[2].visible" :label="$t('wms.auto.componentMaterials_650aca')" align="left" prop="componentMaterial" min-width="135" />
              <el-table-column v-if="columns[3].visible" :label="$t('common.fields.materialDescription')" align="left" prop="componentDesc" show-overflow-tooltip min-width="140" />
              <el-table-column v-if="columns[4].visible" :label="$t('common.fields.requiredQuantity')" align="right" min-width="100">
                <template #default="scope">{{ formatQty(scope.row.componentQty) }}</template>
              </el-table-column>
              <el-table-column v-if="columns[5].visible" :label="$t('wms.common.issuedQuantity')" align="right" min-width="100">
                <template #default="scope">{{ formatQty(scope.row.receivedQuantity) }}</template>
              </el-table-column>
              <el-table-column v-if="columns[6].visible" :label="$t('wms.common.openQuantity')" align="right" min-width="100">
                <template #default="scope">{{ formatQty(scope.row.openQuantity) }}</template>
              </el-table-column>
              <el-table-column v-if="columns[7].visible" :label="$t('common.fields.unit')" align="center" prop="orderUnit" min-width="70" />
              <el-table-column v-if="columns[8].visible" :label="$t('common.fields.supplierCode')" align="center" prop="supplierCode" min-width="120" />
              <el-table-column v-if="columns[9].visible" :label="$t('common.fields.supplierName')" align="center" prop="supplierName" show-overflow-tooltip min-width="120" />
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
          </div>
        </div>
      </el-card>
    </el-col>

    <div style="margin: 20px 0; text-align: center; width: 100%">
      <el-button type="primary" @click="addSelectedToIssueList" circle class="rotate-button">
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
              <span class="header-title">{{ $t('wms.auto.materialIssueList_eb00bc') }}</span>
            </div>
            <div class="header-actions" @click.stop>
              <el-button type="danger" @click="clearIssueList" :disabled="issueList.length === 0">{{ $t('wms.common.clearList') }}</el-button>
            </div>
          </div>
        </template>

        <div v-show="transferExpanded" class="transfer-card-body">
          <el-form :model="fixedIssueForm" ref="fixedIssueFormRef" label-width="auto" :inline="true">
            <el-row :gutter="20">
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('wms.common.materialDocument')" prop="mtsnr">
                  <HistoryInput v-model="fixedIssueForm.mtsnr" :config="mtsnrConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.materialDocument') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('common.fields.headerText')" prop="bktxt">
                  <HistoryInput v-model="fixedIssueForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.headerText') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('common.fields.postingDate')" prop="postingDate">
                  <el-date-picker clearable v-model="fixedIssueForm.postingDate" type="date" :disabled-date="disabledFutureDate" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.postingDate') })" />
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

          <el-table :data="issueList" border style="width: 100%" v-loading="tableLoading" max-height="400">
            <el-table-column type="index" width="50" align="center" />
            <el-table-column :label="$t('common.fields.materialCode')" prop="materialCode" min-width="135" />
            <el-table-column :label="$t('common.fields.materialDescription')" prop="materialDesc" show-overflow-tooltip min-width="140" />
            <el-table-column :label="$t('common.fields.supplier')" prop="supplierCode" min-width="110" />
            <el-table-column :label="$t('common.fields.supplier')" prop="supplierName" show-overflow-tooltip min-width="110" />
            <el-table-column :label="$t('common.fields.sourceLocationInformation')" min-width="200">
              <template #default="scope">
                <div class="inventory-source-cell">
                  <div v-if="scope.row.locationCode">
                    <div>{{ $t('wms.common.location') }} {{ scope.row.locationCode || '-' }}</div>
                    <div>{{ $t('wms.auto.batch_1e32dc') }} {{ scope.row.batchCode || '-' }}</div>
                  </div>
                  <el-tag v-else type="warning" size="small">{{ $t('wms.auto.noInventorySelected_eab6dc') }}</el-tag>
                  <el-button type="primary" link icon="Search" @click="openInventoryDialog(scope.$index, scope.row)"></el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('wms.common.openQuantity')" min-width="155" align="right">
              <template #default="scope">
                {{ formatQtyWithUnit(scope.row.orderOpenQuantity, scope.row.orderUnit) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.issueQuantity')" align="center" min-width="200">
              <template #default="scope">
                <div class="issue-qty-cell">
                  <el-input-number v-model="scope.row.issueQuantity" :min="0" :max="resolveIssueQuantityMax(scope.row)" :precision="3" size="small" controls-position="right" />
                  <span class="issue-qty-unit">{{ scope.row.unit || '' }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.operations')" width="80" align="center">
              <template #default="scope">
                <el-button type="danger" link icon="Delete" @click="removeFromIssueList(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>

          <div style="margin-top: 20px; text-align: center">
            <el-button :loading="buttonLoading" type="primary" @click="submitForm" :disabled="issueList.length === 0" v-hasPermi="['wms:purchaseOrder:subcontractIssue']">{{ $t('wms.auto.materialIssue_2307a5') }}</el-button>
          </div>
        </div>
      </el-card>
    </el-col>
  </el-row>

  <InventorySelectionDialog v-model="inventoryDialogVisible" :material-code="inventoryDialogMaterial.materialCode" :material-desc="inventoryDialogMaterial.materialDesc" :issue-qty="inventoryDialogMaterial.issueQty" :unit="inventoryDialogMaterial.unit" special-inventory-flag="N" business-code="" @confirm="handleInventoryConfirm" />
</template>

<script setup name="PoSubcontractIssue" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { queryPoItemBomPageList, subcontractIssue } from '@/api/wms/purchaseOrderSubcontractIssue';
import { PurchaseOrderBomQuery, PurchaseOrderBomVO } from '@/api/wms/purchaseOrderSubcontractIssue/types';
import HistoryInput from '@/components/HistoryInput/index.vue';
import InventorySelectionDialog from '@/views/wms/inventoryDetail/components/InventorySelectionDialog.vue';
import { ArrowRight, Bell, Switch } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { HistoryConfig } from '@/types/history';
import { formatQty, formatQtyWithUnit } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const bomList = ref<PurchaseOrderBomVO[]>([]);
const loading = ref(false);
const showSearch = ref(true);
const historyExpanded = ref(true);
const transferExpanded = ref(true);
const total = ref(0);
const resultMessage = ref('');
const resultStatus = ref(false);
const buttonLoading = ref(false);
const tableLoading = ref(false);
const selectedSearchItems = ref<PurchaseOrderBomVO[]>([]);
const issueList = ref<any[]>([]);
const inventoryDialogVisible = ref(false);
const inventoryDialogIndex = ref(-1);
const inventoryDialogMaterial = ref({
  materialCode: '',
  materialDesc: '',
  issueQty: 0,
  unit: ''
});
const fixedIssueForm = ref({
  bktxt: '',
  postingDate: null as string | null,
  mtsnr: ''
});
const queryFormRef = ref<ElFormInstance>();
const bomTableRef = ref<ElTableInstance>();

const queryParams = ref<PurchaseOrderBomQuery>({
  pageNum: 1,
  pageSize: 10,
  poNumber: undefined,
  itemNumber: undefined,
  componentMaterial: undefined,
  showOpenQuantityZero: false,
  params: {}
});

const poNumberConfig: HistoryConfig = {
  key: 'poNumber',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssue',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const itemNoConfig: HistoryConfig = {
  key: 'itemNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssue',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const materialConfig: HistoryConfig = {
  key: 'componentMaterial',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssue',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const bktxtConfig: HistoryConfig = {
  key: 'bktxt',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssue',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const mtsnrConfig: HistoryConfig = {
  key: 'mtsnr',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssue',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};

const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.purchaseOrderNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.lineItem'), visible: true, children: [] },
  { key: 2, label: translateMessage('wms.auto.componentMaterials_650aca'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.materialDescription'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.requiredQuantity'), visible: true, children: [] },
  { key: 5, label: translateMessage('wms.common.issuedQuantity'), visible: true, children: [] },
  { key: 6, label: translateMessage('wms.common.openQuantity'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.unit'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.supplierCode'), visible: true, children: [] },
  { key: 9, label: translateMessage('common.fields.supplierName'), visible: true, children: [] }
]);

const disabledFutureDate = (time: Date) => {
  const now = new Date();
  now.setSeconds(now.getSeconds() + 3);
  return time.getTime() > now.getTime();
};

function formatPostingDate(postingDate?: string | null): string | undefined {
  if (!postingDate) {
    return undefined;
  }
  return postingDate.includes(' ') ? postingDate : `${postingDate} 00:00:00`;
}

const getList = async () => {
  loading.value = true;
  try {
    const res = await queryPoItemBomPageList(queryParams.value);
    bomList.value = res.rows;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  bomTableRef.value?.clearSelection();
  handleQuery();
};

const handleSelectionChange = (selection: PurchaseOrderBomVO[]) => {
  selectedSearchItems.value = selection;
};

const toNumber = (value: unknown, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const roundQty = (value: number) => Number(value.toFixed(3));

/** 未清数量（订单单位）按换算比例转为库存数量 */
const toInventoryOpenQuantity = (item: PurchaseOrderBomVO) => {
  const orderOpenQty = toNumber(item.openQuantity ?? item.componentQty);
  const ratio = toNumber(item.conversionRatio, 1) || 1;
  return roundQty(orderOpenQty * ratio);
};

const resolveDemandKey = (row: any) => `${row.poNumber || ''}|${row.itemNumber || ''}|${row.materialCode || ''}`;

/** 同一 BOM 行已分配发料数量合计（可排除当前行） */
const resolveAllocatedIssueQuantity = (row: any, excludeIndex?: number) => {
  const key = resolveDemandKey(row);
  return roundQty(
    issueList.value.reduce((sum, item, index) => {
      if (excludeIndex !== undefined && index === excludeIndex) {
        return sum;
      }
      if (resolveDemandKey(item) !== key) {
        return sum;
      }
      return sum + toNumber(item.issueQuantity);
    }, 0)
  );
};

const resolveRemainingOpenQuantity = (row: any, excludeIndex?: number) => {
  const openQty = toNumber(row.openQuantity);
  return Math.max(0, roundQty(openQty - resolveAllocatedIssueQuantity(row, excludeIndex)));
};

const addSelectedToIssueList = () => {
  if (selectedSearchItems.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.selectBomLinesForIssue'));
    return;
  }
  const missingSupplier = selectedSearchItems.value.filter((item) => !item.supplierCode);
  if (missingSupplier.length > 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.configureMissingSuppliersForSelectedMaterialsFirst'));
    return;
  }
  const newItems = selectedSearchItems.value.map((item) => {
    const conversionRatio = toNumber(item.conversionRatio, 1) || 1;
    const orderOpenQuantity = toNumber(item.openQuantity ?? item.componentQty);
    const openQuantity = toInventoryOpenQuantity(item);
    return {
      issueMode: 'PO',
      poNumber: item.poNumber,
      itemNumber: item.itemNumber,
      materialCode: item.componentMaterial,
      materialDesc: item.componentDesc,
      supplierCode: item.supplierCode,
      supplierName: item.supplierName,
      orderOpenQuantity,
      orderUnit: item.orderUnit,
      conversionRatio,
      openQuantity,
      issueQuantity: undefined,
      unit: item.inventoryUnit || item.orderUnit
    };
  });
  issueList.value.push(...newItems);
  proxy?.$modal.msgSuccess(translateMessage('common.message.addedIssueDetails', { count: newItems.length }));
  bomTableRef.value?.clearSelection();
};

const removeFromIssueList = (index: number) => {
  issueList.value.splice(index, 1);
};

const resolveIssueQuantityMax = (row: any) => {
  const openQty = toNumber(row.openQuantity);
  return openQty > 0 ? openQty : undefined;
};

const openInventoryDialog = (index: number, row: any) => {
  inventoryDialogIndex.value = index;
  const remainingQty = resolveRemainingOpenQuantity(row, index);
  inventoryDialogMaterial.value = {
    materialCode: row.materialCode || '',
    materialDesc: row.materialDesc || '',
    issueQty: remainingQty > 0 ? remainingQty : toNumber(row.openQuantity),
    unit: row.unit || ''
  };
  inventoryDialogVisible.value = true;
};

const handleInventoryConfirm = ({ locations }: { locations: any[] }) => {
  const index = inventoryDialogIndex.value;
  const source = issueList.value[index];
  if (!source || !locations?.length) {
    return;
  }

  const maxDemand = resolveRemainingOpenQuantity(source, index) || toNumber(source.openQuantity);
  let remainDemand = maxDemand;
  const splitRows = locations
    .map((location, locationIndex) => {
      const available = toNumber(location.availableQuantity);
      const requested = toNumber(location.pickQty);
      const issueQuantity = roundQty(Math.max(0, Math.min(requested, available, remainDemand)));
      remainDemand = Math.max(0, roundQty(remainDemand - issueQuantity));
      return {
        ...source,
        issueQuantity,
        unit: location.unit || source.unit,
        warehouseCode: location.warehouseCode,
        areaCode: location.areaCode,
        locationCode: location.locationCode,
        batchCode: location.batchCode,
        specialInventoryFlag: location.specialInventoryFlag || 'N',
        inventoryAvailableQuantity: available,
        inventoryRowId: location.id,
        inventorySplitKey: `${source.poNumber || ''}_${source.itemNumber || ''}_${source.materialCode || ''}_${location.rowKey || locationIndex}`
      };
    })
    .filter((row) => toNumber(row.issueQuantity) > 0);

  if (!splitRows.length) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.issueQuantityCannotExceedOpenQuantityInStock'));
    return;
  }

  issueList.value.splice(index, 1, ...splitRows);
  inventoryDialogIndex.value = -1;
};

const clearIssueList = () => {
  issueList.value = [];
  fixedIssueForm.value.bktxt = '';
  fixedIssueForm.value.postingDate = null;
  fixedIssueForm.value.mtsnr = '';
};

const submitForm = async () => {
  const validList = issueList.value.filter((item) => Number(item.issueQuantity) > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (validList.length === 0) {
    resultMessage.value = '发料数量必须大于 0';
    resultStatus.value = false;
    return;
  }
  const missingInventory = validList.filter((item) => !item.locationCode);
  if (missingInventory.length > 0) {
    resultMessage.value = '请先为所有发料明细选择库存';
    resultStatus.value = false;
    return;
  }
  const overOpen = validList.filter((item) => Number(item.openQuantity ?? 0) > 0 && Number(item.issueQuantity ?? 0) > Number(item.openQuantity ?? 0));
  if (overOpen.length > 0) {
    resultMessage.value = '发料数量不能大于未清数量（库存单位）';
    resultStatus.value = false;
    return;
  }
  const demandTotals = new Map<string, { openQuantity: number; issueQuantity: number }>();
  for (const item of validList) {
    const key = resolveDemandKey(item);
    const current = demandTotals.get(key) || { openQuantity: toNumber(item.openQuantity), issueQuantity: 0 };
    current.issueQuantity = roundQty(current.issueQuantity + toNumber(item.issueQuantity));
    current.openQuantity = toNumber(item.openQuantity) || current.openQuantity;
    demandTotals.set(key, current);
  }
  const overDemand = [...demandTotals.values()].some((item) => item.openQuantity > 0 && item.issueQuantity > item.openQuantity);
  if (overDemand) {
    resultMessage.value = '同一物料发料合计不能超过未清数量（库存单位）';
    resultStatus.value = false;
    return;
  }
  const submitList = validList.map((item) => ({
    ...item,
    postingDate: formatPostingDate(fixedIssueForm.value.postingDate)
  }));

  buttonLoading.value = true;
  try {
    const res: any = await subcontractIssue({
      purchaseOrderSubcontractIssueBoList: submitList,
      postingDate: formatPostingDate(fixedIssueForm.value.postingDate),
      mtsnr: fixedIssueForm.value.mtsnr || undefined,
      bktxt: fixedIssueForm.value.bktxt || undefined
    });
    if (res.code !== HttpStatus.SUCCESS) {
      resultMessage.value = res.msg;
      resultStatus.value = false;
      return;
    }
    resultMessage.value = res.msg || `发料成功，共 ${submitList.length} 条`;
    resultStatus.value = true;
    clearIssueList();
    handleQuery();
  } catch (error: any) {
    resultMessage.value = error.message || '提交发料失败';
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
.history-card.is-history-collapsed :deep(.el-card__body),
.transfer-main-card.is-transfer-collapsed :deep(.el-card__body) {
  display: none;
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
  font-size: 14px;
  color: var(--el-text-color-secondary);
  transition: transform 0.2s;
}

.history-collapse-icon.is-expanded {
  transform: rotate(90deg);
}

.history-header-title {
  font-size: 14px;
  font-weight: 600;
}

.transfer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.rotate-button {
  transform: rotate(90deg);
}

.m-y-2 {
  margin: 8px 0;
}

.inventory-source-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.issue-qty-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.issue-qty-unit {
  color: var(--el-text-color-regular);
  white-space: nowrap;
}
</style>
