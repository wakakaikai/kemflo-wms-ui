<template>
  <el-row :gutter="20">
    <el-col :span="24">
      <el-card shadow="never" class="issue-card">
        <template #header>
          <div class="issue-card-header">
            <div>
              <div class="header-title">{{ $t('wms.auto.materialsSupplierIssuance_ea5c95') }}</div>
              <div class="header-subtitle">{{ $t('wms.auto.firstIdentifyTheTarget_b98d9f') }}</div>
            </div>
            <el-button type="danger" plain @click="clearIssueList" :disabled="!hasPageData">{{ $t('common.fields.clear') }}</el-button>
          </div>
        </template>

        <section class="supplier-panel" :class="{ 'is-selected': hasSelectedSupplier }">
          <div class="step-badge">1</div>
          <div class="supplier-panel-content">
            <div class="section-title">{{ $t('wms.auto.selectTheIssuingSupplier_c55994') }}</div>
            <div class="section-tip">{{ $t('wms.auto.thisMaterialIssueCan_7cbc01') }}</div>
            <div v-if="hasSelectedSupplier" class="supplier-value">
              <el-tag type="primary" effect="dark">{{ selectedSupplier.supplierCode }}</el-tag>
              <span>{{ selectedSupplier.supplierName }}</span>
            </div>
            <div v-else class="supplier-empty">{{ $t('wms.auto.supplierNotYetSelected_f923db') }}</div>
          </div>
          <el-button type="primary" @click="openSupplierDialog">
            {{ hasSelectedSupplier ? $t('wms.auto.changeSupplier_a14c8c') : $t('wms.auto.selectSupplier_df922f') }}
          </el-button>
        </section>

        <section class="form-section">
          <div class="section-heading">
            <span class="step-badge">2</span>
            <div>
              <div class="section-title">{{ $t('wms.auto.fillInVoucherInformation_5c302b') }}</div>
              <div class="section-tip">{{ $t('wms.auto.theFollowingInformationWill_9be7e2') }}</div>
            </div>
          </div>
          <el-form :model="fixedIssueForm" label-width="auto">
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
        </section>

        <div v-if="resultMessage" class="m-y-2">
          <el-alert show-icon center :title="resultMessage" :type="resultStatus ? 'success' : 'error'">
            <template #icon>
              <Bell />
            </template>
          </el-alert>
        </div>

        <section class="detail-section">
          <div class="detail-toolbar">
            <div class="section-heading">
              <span class="step-badge">3</span>
              <div>
                <div class="section-title">{{ $t('wms.auto.selectMaterialsAndInventory_bdf050') }}</div>
                <div class="section-tip">{{ $t('wms.auto.theInventorySourceIs_80913b') }}</div>
              </div>
            </div>
            <div class="toolbar-actions">
              <span class="row-count">{{ $t('common.label.total') }} {{ issueList.length }} {{ $t('common.label.rows') }}</span>
              <el-button type="primary" icon="Plus" :disabled="!hasSelectedSupplier" @click="addManualIssueRow">{{ $t('wms.purchaseOrderSubcontractIssue.addMaterial') }}</el-button>
            </div>
          </div>

          <el-empty v-if="issueList.length === 0" :image-size="72" :description="$t('wms.auto.pleaseSelectASupplier_babbb4')" />
          <el-table v-else :data="issueList" border stripe style="width: 100%" max-height="420">
            <el-table-column type="index" width="50" align="center" />
            <el-table-column :label="$t('common.fields.materialCode')" min-width="135">
              <template #default="scope">
                <el-link type="primary" :underline="false" @click="openItemDialog(scope.row)">
                  {{ scope.row.materialCode || $t('wms.auto.selectMaterials_384f68') }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.materialDescription')" prop="materialDesc" show-overflow-tooltip min-width="160" />
            <el-table-column :label="$t('wms.auto.inventorySource_500358')" min-width="250">
              <template #default="scope">
                <div class="inventory-source-cell">
                  <div v-if="scope.row.locationCode">
                    <span>{{ $t('wms.auto.storageLocation_a064b5') }}{{ scope.row.locationCode || '-' }}</span>
                    <span class="inventory-batch">{{ $t('wms.auto.batch_eae85d') }}{{ scope.row.batchCode || '-' }}</span>
                  </div>
                  <el-tag v-else type="warning" size="small">{{ $t('wms.auto.noInventorySelected_eab6dc') }}</el-tag>
                  <el-button type="primary" link icon="Search" @click="openInventoryDialog(scope.$index, scope.row)"></el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.issueQuantity')" align="center" min-width="200">
              <template #default="scope">
                <div class="issue-qty-cell">
                  <el-input-number v-model="scope.row.issueQuantity" :min="0" :max="resolveIssueQuantityMax(scope.row)" :precision="3" size="small" controls-position="right" @change="handleIssueQuantityChange(scope.row)" />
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
        </section>

        <div class="submit-area">
          <div class="submit-summary">
            <span>{{ $t('wms.auto.supplier_c8536b') }}{{ selectedSupplier.supplierCode || $t('wms.auto.notSelected_53e2db') }}</span>
            <span>{{ $t('wms.auto.details_14df30') }}{{ issueList.length }} {{ $t('common.label.rows') }}</span>
          </div>
          <el-button :loading="buttonLoading" type="primary" size="large" @click="submitForm" :disabled="!hasSelectedSupplier || issueList.length === 0" v-hasPermi="['wms:purchaseOrder:subcontractIssue']"> {{ $t('wms.auto.materialIssue_703ae0') }} </el-button>
        </div>
      </el-card>
    </el-col>
  </el-row>

  <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
  <SupplierDialog ref="supplierDialogRef" @supplier-select-call-back="supplierSelectCallBack" />
  <InventorySelectionDialog v-model="inventoryDialogVisible" :material-code="inventoryDialogMaterial.materialCode" :material-desc="inventoryDialogMaterial.materialDesc" :issue-qty="inventoryDialogMaterial.issueQty" :unit="inventoryDialogMaterial.unit" special-inventory-flag="N" business-code="" @confirm="handleInventoryConfirm" />
</template>

<script setup name="MaterialSupplierSubcontractIssue" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { subcontractIssue } from '@/api/wms/purchaseOrderSubcontractIssue';
import HistoryInput from '@/components/HistoryInput/index.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import SupplierDialog from '@/views/wms/supplier/components/SupplierDialog.vue';
import InventorySelectionDialog from '@/views/wms/inventoryDetail/components/InventorySelectionDialog.vue';
import { Bell } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const supplierDialogRef = ref<InstanceType<typeof SupplierDialog>>();
const currentItemRow = ref<any>(null);
const resultMessage = ref('');
const resultStatus = ref(false);
const buttonLoading = ref(false);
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
const selectedSupplier = reactive({
  supplierCode: '',
  supplierName: ''
});
const hasSelectedSupplier = computed(() => Boolean(selectedSupplier.supplierCode.trim()));
const hasPageData = computed(() => issueList.value.length > 0 || hasSelectedSupplier.value || Boolean(fixedIssueForm.value.mtsnr || fixedIssueForm.value.bktxt || fixedIssueForm.value.postingDate));

const bktxtConfig: HistoryConfig = {
  key: 'bktxt',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssueMaterial',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const mtsnrConfig: HistoryConfig = {
  key: 'mtsnr',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseOrderSubcontractIssueMaterial',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};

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

const createEmptyIssueRow = () => ({
  id: `manual_${Date.now()}_${issueList.value.length}`,
  issueMode: 'MATERIAL',
  manualAdd: true,
  materialCode: '',
  materialDesc: '',
  supplierCode: selectedSupplier.supplierCode,
  supplierName: selectedSupplier.supplierName,
  issueQuantity: undefined,
  openQuantity: undefined,
  unit: ''
});

const addManualIssueRow = () => {
  if (!hasSelectedSupplier.value) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.selectTheMaterialSupplierFirst'));
    return;
  }
  issueList.value.push(createEmptyIssueRow());
};

const openItemDialog = (row: any) => {
  if (!hasSelectedSupplier.value) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.selectTheMaterialSupplierFirst'));
    return;
  }
  currentItemRow.value = row;
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: any) => {
  const row = currentItemRow.value;
  if (!row || !record) {
    return;
  }
  const nextMaterialCode = record.item || '';
  if (row.materialCode && row.materialCode !== nextMaterialCode) {
    clearInventorySelection(row);
  }
  row.materialCode = nextMaterialCode;
  row.materialDesc = record.itemDesc || '';
  row.unit = record.unit || '';
  row.supplierCode = selectedSupplier.supplierCode;
  row.supplierName = selectedSupplier.supplierName;
  currentItemRow.value = null;
};

const openSupplierDialog = () => {
  supplierDialogRef.value?.openDialog();
  supplierDialogRef.value?.handleQuery();
};

const normalizeCode = (value: unknown) =>
  String(value ?? '')
    .trim()
    .toUpperCase();

const clearInventorySelection = (row: any) => {
  row.warehouseCode = undefined;
  row.areaCode = undefined;
  row.locationCode = undefined;
  row.batchCode = undefined;
  row.specialInventoryFlag = undefined;
  row.businessCode = undefined;
  row.inventoryAvailableQuantity = undefined;
  row.inventoryRowId = undefined;
  row.inventorySplitKey = undefined;
};

const supplierSelectCallBack = (record: any) => {
  if (!record) {
    return;
  }
  const nextSupplierCode = String(record.supplierCode || '').trim();
  const nextSupplierName = String(record.supplierName || '').trim();
  if (!nextSupplierCode) {
    proxy?.$modal.msgWarning(translateMessage('wms.common.supplierCodeRequired'));
    return;
  }

  selectedSupplier.supplierCode = nextSupplierCode;
  selectedSupplier.supplierName = nextSupplierName;
  issueList.value.forEach((row) => {
    row.supplierCode = nextSupplierCode;
    row.supplierName = nextSupplierName;
  });
  inventoryDialogVisible.value = false;
  inventoryDialogIndex.value = -1;
  resultMessage.value = '';
};

const removeFromIssueList = (index: number) => {
  issueList.value.splice(index, 1);
};

const handleIssueQuantityChange = (row: any) => {
  row.openQuantity = row.issueQuantity;
};

const resolveIssueQuantityMax = (row: any) => {
  const available = Number(row.inventoryAvailableQuantity ?? 0);
  return available > 0 ? available : undefined;
};

const openInventoryDialog = (index: number, row: any) => {
  if (!hasSelectedSupplier.value) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseOrderSubcontractIssue.selectTheMaterialSupplierFirst'));
    return;
  }
  if (!String(row.materialCode || '').trim()) {
    proxy?.$modal.msgWarning(translateMessage('wms.common.selectMaterialFirst'));
    return;
  }
  inventoryDialogIndex.value = index;
  inventoryDialogMaterial.value = {
    materialCode: row.materialCode || '',
    materialDesc: row.materialDesc || '',
    issueQty: Number(row.issueQuantity ?? row.openQuantity ?? 0),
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

  const splitRows = locations.map((location, locationIndex) => ({
    ...source,
    supplierCode: selectedSupplier.supplierCode,
    supplierName: selectedSupplier.supplierName,
    issueQuantity: Number(location.pickQty ?? 0),
    openQuantity: Number(location.pickQty ?? 0),
    unit: location.unit || source.unit,
    warehouseCode: location.warehouseCode,
    areaCode: location.areaCode,
    locationCode: location.locationCode,
    batchCode: location.batchCode,
    specialInventoryFlag: location.specialInventoryFlag || 'N',
    businessCode: undefined,
    inventoryAvailableQuantity: Number(location.availableQuantity ?? 0),
    inventoryRowId: location.id,
    inventorySplitKey: `${source.materialCode || ''}_${source.supplierCode || ''}_${location.rowKey || locationIndex}`
  }));

  issueList.value.splice(index, 1, ...splitRows);
  inventoryDialogIndex.value = -1;
};

const clearIssueList = () => {
  issueList.value = [];
  fixedIssueForm.value.bktxt = '';
  fixedIssueForm.value.postingDate = null;
  fixedIssueForm.value.mtsnr = '';
  selectedSupplier.supplierCode = '';
  selectedSupplier.supplierName = '';
  inventoryDialogVisible.value = false;
  inventoryDialogIndex.value = -1;
};

const submitForm = async () => {
  const validList = issueList.value.filter((item) => Number(item.issueQuantity) > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (!hasSelectedSupplier.value) {
    resultMessage.value = '请先选择发料供应商';
    resultStatus.value = false;
    return;
  }
  if (validList.length === 0) {
    resultMessage.value = '发料数量必须大于 0';
    resultStatus.value = false;
    return;
  }
  const missingMaterial = validList.filter((item) => !String(item.materialCode || '').trim());
  if (missingMaterial.length > 0) {
    resultMessage.value = '请先为所有发料明细选择物料';
    resultStatus.value = false;
    return;
  }
  const inconsistentSupplier = validList.filter((item) => normalizeCode(item.supplierCode) !== normalizeCode(selectedSupplier.supplierCode));
  if (inconsistentSupplier.length > 0) {
    resultMessage.value = '发料明细中存在与当前供应商不一致的数据，请重新选择';
    resultStatus.value = false;
    return;
  }
  const missingInventory = validList.filter((item) => !item.locationCode);
  if (missingInventory.length > 0) {
    resultMessage.value = '请先为所有发料明细选择库存';
    resultStatus.value = false;
    return;
  }
  const overInventory = validList.filter((item) => Number(item.inventoryAvailableQuantity ?? 0) > 0 && Number(item.issueQuantity ?? 0) > Number(item.inventoryAvailableQuantity ?? 0));
  if (overInventory.length > 0) {
    resultMessage.value = '发料数量不能大于所选库位可用库存';
    resultStatus.value = false;
    return;
  }
  const submitList = validList.map((item) => ({
    ...item,
    supplierCode: selectedSupplier.supplierCode,
    supplierName: selectedSupplier.supplierName,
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
  } catch (error: any) {
    resultMessage.value = error.message || '提交发料失败';
    resultStatus.value = false;
  } finally {
    buttonLoading.value = false;
  }
};
</script>

<style scoped>
.issue-card {
  width: 100%;
  border-radius: 10px;
}
.issue-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}
.header-subtitle,
.section-tip {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.supplier-panel {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 86px;
  margin-bottom: 16px;
  padding: 16px 20px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  background: linear-gradient(135deg, var(--el-fill-color-light), var(--el-bg-color));
  transition: all 0.2s ease;
}
.supplier-panel.is-selected {
  border-style: solid;
  border-color: var(--el-color-primary-light-5);
  background: linear-gradient(135deg, var(--el-color-primary-light-9), var(--el-bg-color));
}
.supplier-panel-content {
  flex: 1;
  min-width: 0;
}
.step-badge {
  display: inline-flex;
  flex: 0 0 28px;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: #fff;
  font-weight: 700;
  border-radius: 50%;
  background: var(--el-color-primary);
}
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.supplier-value {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-size: 15px;
  font-weight: 600;
}
.supplier-empty {
  margin-top: 10px;
  color: var(--el-text-color-placeholder);
}
.form-section,
.detail-section {
  margin-bottom: 16px;
  padding: 16px 18px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: var(--el-bg-color);
}
.form-section :deep(.el-form) {
  margin-top: 16px;
}
.form-section :deep(.el-form-item) {
  width: 100%;
  margin-bottom: 0;
}
.form-section :deep(.el-form-item__content),
.form-section :deep(.el-date-editor) {
  width: 100%;
}
.section-heading,
.detail-toolbar,
.toolbar-actions,
.submit-summary {
  display: flex;
  align-items: center;
}
.section-heading {
  gap: 12px;
}
.detail-toolbar {
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}
.toolbar-actions {
  gap: 12px;
}
.row-count {
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}
.m-y-2 {
  margin: 0 0 16px;
}
.inventory-source-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  line-height: 1.65;
}
.inventory-batch {
  margin-left: 12px;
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
.submit-area {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 18px;
  border-radius: 10px;
  background: var(--el-fill-color-light);
}
.submit-summary {
  gap: 24px;
  color: var(--el-text-color-regular);
}
.submit-area .el-button {
  min-width: 132px;
}

@media (max-width: 768px) {
  .supplier-panel,
  .detail-toolbar,
  .submit-area {
    align-items: stretch;
    flex-direction: column;
  }
  .toolbar-actions,
  .submit-summary {
    justify-content: space-between;
  }
}
</style>
