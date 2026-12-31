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
              <span class="history-header-title">{{ $t('wms.auto.stoOrderDetails_ca6cc7') }}</span>
            </div>
            <right-toolbar v-model:showSearch="showStoSearch" :columns="stoColumns" @queryTable="getStoList"></right-toolbar>
          </div>
        </template>

        <div v-show="historyExpanded" class="history-card-body">
          <el-form v-show="showStoSearch" ref="stoQueryFormRef" :model="stoQueryParams" :rules="stoRules" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo">
              <HistoryInput v-model="stoQueryParams.deliveryOrderNo" :config="deliveryOrderNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryNumber') })" @keydown.tab.prevent="handleStoQuery" @keydown.enter.prevent="handleStoQuery"></HistoryInput>
            </el-form-item>
            <el-form-item :label="$t('wms.auto.deliveryOrderItemNumber_cab030')" prop="deliveryItemNo">
              <HistoryInput v-model="stoQueryParams.deliveryItemNo" :config="deliveryItemNoConfig" :placeholder="$t('wms.auto.pleaseEnterTheDelivery_0d3edf')" @keydown.tab.prevent="handleStoQuery" @keydown.enter.prevent="handleStoQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode">
              <el-input :model-value="supplierQueryLabel" :placeholder="$t('common.message.choose', { field: $t('common.fields.supplier') })" readonly clearable @clear="clearSupplierQuery">
                <template #append>
                  <el-button icon="Search" @click="openSupplierDialog" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('wms.auto.showReceived_fe53b3')" prop="showOpenQuantityZero">
              <el-checkbox v-model="stoQueryParams.showOpenQuantityZero" @change="handleShowReceivedChange" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleStoQuery" :loading="stoLoading">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetStoQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <div class="search-result">
            <el-table ref="stoTableRef" :data="stoOrderDetailList" height="300" border v-loading="stoLoading" @selection-change="handleStoSelectionChange">
              <el-table-column type="selection" width="55" align="center" :selectable="isStoDetailSelectable" />
              <el-table-column v-if="stoColumns[0].visible" :label="$t('common.fields.deliveryNumber')" align="left" prop="deliveryOrderNo" min-width="110" />
              <el-table-column v-if="stoColumns[1].visible" :label="$t('wms.auto.deliveryItem_306bd8')" align="left" prop="deliveryItemNo" />
              <el-table-column v-if="stoColumns[2].visible" :label="$t('common.fields.purchaseOrderNumber')" align="left" prop="purchaseOrderNo" min-width="100" />
              <el-table-column v-if="stoColumns[3].visible" :label="$t('wms.auto.purchaseItemNumber_b69dd1')" align="left" prop="purchaseItemNo" />
              <el-table-column v-if="stoColumns[17]?.visible" :label="$t('wms.common.purchasingCategory')" align="center" prop="poCategory" min-width="100">
                <template #default="scope">
                  <dict-tag :options="wms_purchase_category" :value="scope.row.poCategory" />
                </template>
              </el-table-column>
              <el-table-column v-if="stoColumns[4].visible" :label="$t('common.fields.deliveryDate')" align="center" prop="deliveryDate" />
              <el-table-column v-if="stoColumns[5].visible" :label="$t('common.fields.itemNumber')" align="left" prop="materialCode" />
              <el-table-column v-if="stoColumns[6].visible" :label="$t('common.fields.previousItemNumber')" align="left" prop="oldMaterialCode" />
              <el-table-column v-if="stoColumns[7].visible" :label="$t('common.fields.materialDescription')" align="left" prop="materialDesc" show-overflow-tooltip />
              <el-table-column v-if="stoColumns[18].visible" :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
              <el-table-column v-if="stoColumns[8].visible" :label="$t('common.fields.orderQuantity')" align="left" prop="orderQuantity" />
              <el-table-column v-if="stoColumns[9].visible" :label="$t('wms.common.receivedQuantity')" align="left" prop="receivedQuantity" />
              <el-table-column v-if="stoColumns[10].visible" :label="$t('wms.common.openQuantity')" align="left" prop="openQuantity" />
              <el-table-column v-if="stoColumns[11].visible" :label="$t('common.fields.orderUnit')" align="center" prop="orderUnit" />
              <el-table-column v-if="stoColumns[19]?.visible" :label="$t('wms.auto.defaultStorageLocation_401ad9')" align="center" prop="defaultPurchaseWarehouseCode" min-width="150" show-overflow-tooltip />
              <el-table-column v-if="stoColumns[12].visible" :label="$t('wms.auto.qualityInspectionRequired_8db6cb')" align="center" prop="receiptInspectionFlag">
                <template #default="scope">
                  <dict-tag :options="wms_boolean_type" :value="scope.row.receiptInspectionFlag" />
                </template>
              </el-table-column>
              <el-table-column v-if="stoColumns[13].visible" :label="$t('common.fields.stockUnit')" align="center" prop="inventoryUnit" />
              <el-table-column v-if="stoColumns[14].visible" :label="$t('common.fields.conversionRatio')" align="center" prop="conversionRatio" />
              <el-table-column v-if="stoColumns[15].visible" :label="$t('common.fields.supplier')" align="center" prop="supplierCode" />
              <el-table-column v-if="stoColumns[16].visible" :label="$t('common.fields.supplierName')" align="center" prop="supplierName" show-overflow-tooltip min-width="120" />
            </el-table>
            <pagination v-show="stoTotal > 0" :total="stoTotal" v-model:page="stoQueryParams.pageNum" v-model:limit="stoQueryParams.pageSize" @pagination="getStoList" />
          </div>
        </div>
      </el-card>
    </el-col>

    <div style="margin: 20px 0; text-align: center; width: 100%">
      <el-button type="primary" @click="addSelectedToStoInboundList" circle class="rotate-button">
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
              <span class="header-title">{{ $t('wms.auto.stoInboundList_816dc7') }}</span>
            </div>
            <div class="header-actions" @click.stop>
              <el-radio-group v-model="stoInboundMode">
                <el-radio-button label="fixed">{{ $t('wms.common.fixedLocation') }}</el-radio-button>
                <el-radio-button label="multiple">{{ $t('wms.common.multipleLocations') }}</el-radio-button>
              </el-radio-group>
              <el-button @click="openStoStagingDialog">{{ $t('wms.auto.holdingData_88722c') }}{{ stoStagingSummaries.length ? `(${stoStagingSummaries.length})` : '' }}</el-button>
              <el-button type="danger" @click="clearStoInboundList" :disabled="stoInboundList.length === 0">{{ $t('wms.common.clearList') }}</el-button>
            </div>
          </div>
        </template>

        <div v-show="transferExpanded" class="transfer-card-body">
          <el-form :model="stoFixedInboundForm" ref="stoFixedInboundFormRef" label-width="auto" :inline="true">
            <el-row :gutter="20">
              <el-col :sm="24" :md="8" :lg="8" :xl="4" v-if="stoInboundMode === 'fixed'">
                <el-form-item :label="$t('common.fields.destinationLocation')" prop="locationCode" :rules="[{ required: true, message: $t('wms.common.enterTargetLocation'), trigger: 'blur' }]">
                  <HistoryInput v-model.trim="stoFixedInboundForm.locationCode" :config="locationCodeConfig" :placeholder="$t('wms.common.enterTargetLocation')" @keydown.tab.prevent="locationCodeKeyDownTab(stoFixedInboundForm.locationCode)" @keydown.enter.prevent="locationCodeKeyDownTab(stoFixedInboundForm.locationCode)">
                    <template #append>
                      <el-button icon="Search" @click="showStorageLocationDialog(-1)"></el-button>
                    </template>
                  </HistoryInput>
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8" :xl="4">
                <el-form-item :label="$t('common.fields.headerText')" prop="bktxt">
                  <HistoryInput v-model="stoFixedInboundForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.headerText') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8" :xl="4">
                <el-form-item :label="$t('common.fields.postingDate')" prop="postingDate">
                  <el-date-picker clearable v-model="stoFixedInboundForm.postingDate" type="date" :disabled-date="disabledFutureDate" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptDate') })" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div v-if="stoResultMessage" class="m-y-2">
            <el-alert show-icon center :title="stoResultMessage" :type="stoResultStatus ? 'success' : 'error'">
              <template #icon>
                <Bell />
              </template>
            </el-alert>
          </div>
          <div v-if="batchErrorMessage" class="m-y-2">
            <el-alert type="error" show-icon closable @close="batchErrorMessage = ''">
              <div class="batch-alert-text">{{ batchErrorMessage }}</div>
            </el-alert>
          </div>
          <div v-if="batchWarningMessage" class="m-y-2">
            <el-alert type="warning" show-icon closable @close="batchWarningMessage = ''">
              <div class="batch-alert-text">{{ batchWarningMessage }}</div>
            </el-alert>
          </div>

          <PurchaseOrderDetailTreeTable :rows="stoInboundList" mode="operation" :selectable="false" :default-expand-all="true" max-height="400" :loading="stoTableLoading">
            <template #columns>
              <el-table-column :label="$t('common.fields.sequenceNumber')" width="60" align="center">
                <template #default="scope">
                  {{ isPoDetailParentRow(scope.row) ? stoInboundList.findIndex((item) => item.inboundRowKey === scope.row.inboundRowKey) + 1 : '' }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.movementType')" prop="moveType" width="90" align="center" />
              <el-table-column :label="$t('common.fields.deliveryNumber')" min-width="120">
                <template #default="scope">{{ isPoDetailParentRow(scope.row) ? scope.row.deliveryOrderNo : '' }}</template>
              </el-table-column>
              <el-table-column :label="$t('wms.auto.deliveryItem_306bd8')" width="90" align="center">
                <template #default="scope">{{ isPoDetailParentRow(scope.row) ? scope.row.deliveryItemNo : '' }}</template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.purchaseOrderNumberAlt')" prop="poNumber" min-width="120" />
              <el-table-column :label="$t('wms.auto.purchaseItemNumber_b69dd1')" prop="itemNumber" width="90" align="center" />
              <el-table-column :label="$t('common.fields.itemNumber')" prop="materialCode" min-width="135" />
              <el-table-column :label="$t('common.fields.materialDescription')" prop="materialDesc" min-width="170" show-overflow-tooltip />
              <el-table-column :label="$t('wms.auto.outstandingCurrentUsage_0e3046')" min-width="140" align="right">
                <template #default="scope">
                  <div class="qty-display-cell">
                    <span class="qty-display-value">{{ formatQty(isPoDetailParentRow(scope.row) ? scope.row.openQuantity : scope.row.inventoryQuantity) || '-' }}</span>
                    <span class="qty-display-unit">{{ (isPoDetailParentRow(scope.row) ? scope.row.orderUnit : scope.row.inventoryUnit) || '' }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.entity.batch')" min-width="160">
                <template #default="scope">
                  <div v-if="!isPoDetailParentRow(scope.row)" class="inventory-source-cell">
                    <span v-if="scope.row.batchCode" class="batch-code-text">{{ scope.row.batchCode }}</span>
                    <el-tag v-else type="warning" size="small">{{ $t('wms.auto.noBatchSelected_1fe274') }}</el-tag>
                    <el-button type="primary" link icon="Search" :title="$t('wms.auto.adjustBatch_078c1b')" @click="openBomInventoryDialog(findOperationParentRow(stoInboundList, scope.row), scope.row)" />
                  </div>
                </template>
              </el-table-column>
              <el-table-column v-if="stoInboundMode === 'multiple'" :label="$t('common.fields.destinationLocation')" width="220">
                <template #default="scope">
                  <el-input v-if="isPoDetailParentRow(scope.row)" v-model.trim="scope.row.locationCode" :placeholder="$t('wms.common.enterTargetLocation')" clearable @keydown.tab.prevent="locationCodeKeyDownTab(scope.row.locationCode)" @keydown.enter.prevent="locationCodeKeyDownTab(scope.row.locationCode)">
                    <template #append>
                      <el-button icon="Search" @click="showStorageLocationDialog(stoInboundList.findIndex((item) => item.inboundRowKey === scope.row.inboundRowKey))"></el-button>
                    </template>
                  </el-input>
                </template>
              </el-table-column>
              <el-table-column :label="$t('wms.auto.quantityReceivedDeducted_bd2814')" align="right" width="210">
                <template #default="scope">
                  <template v-if="isPoDetailParentRow(scope.row)">
                    <div class="qty-convert-cell">
                      <el-input-number v-model="scope.row.receivePoQuantity" :min="0" :max="parseFloat(scope.row.openQuantity || 0)" :precision="3" size="small" controls-position="right" @change="handleReceivePoQuantityChange(scope.row)" />
                      <span class="qty-convert-unit">{{ scope.row.orderUnit || '' }}</span>
                    </div>
                  </template>
                  <template v-else>
                    <div class="qty-convert-cell">
                      <el-input-number v-model="scope.row.consumeQuantity" :min="0" :precision="3" size="small" controls-position="right" @change="handleBomConsumeQuantityChange(scope.row)" />
                      <span class="qty-convert-unit">{{ scope.row.orderUnit || '' }}</span>
                    </div>
                  </template>
                </template>
              </el-table-column>
              <el-table-column :label="$t('wms.common.stockQuantity')" min-width="140" align="right">
                <template #default="scope">
                  <div class="qty-display-cell">
                    <span class="qty-display-value">{{ formatQty(scope.row.inventoryQuantity) || '-' }}</span>
                    <span class="qty-display-unit">{{ scope.row.inventoryUnit || '' }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.label.operations')" width="80" align="center">
                <template #default="scope">
                  <el-button v-if="isPoDetailParentRow(scope.row)" type="danger" link icon="Delete" @click="removeFromStoInboundList(scope.row.inboundRowKey)"></el-button>
                </template>
              </el-table-column>
            </template>
          </PurchaseOrderDetailTreeTable>

          <div style="margin-top: 20px; text-align: center">
            <el-button :loading="stoStagingLoading" :disabled="stoInboundList.length === 0" @click="handleSaveStoStaging">{{ $t('common.label.saveDraft') }}</el-button>
            <el-button :loading="stoButtonLoading" type="primary" @click="submitStoForm" :disabled="stoInboundList.length === 0">{{ $t('wms.auto.stoReceipt_2d8900') }}</el-button>
          </div>
        </div>
      </el-card>
    </el-col>
  </el-row>

  <StorageLocationDialog ref="storageLocationDialogRef" @storage-location-select-call-back="storageLocationSelectCallBack" />
  <SupplierDialog ref="supplierDialogRef" @supplier-select-call-back="supplierSelectCallBack" />
  <InventorySelectionDialog v-model="bomInventoryDialog.visible" :material-code="bomInventoryDialog.materialCode" :material-desc="bomInventoryDialog.materialDesc" :issue-qty="bomInventoryDialog.issueQty" :unit="bomInventoryDialog.unit" :general-only="false" special-inventory-flag="O" :business-code="bomInventoryDialog.supplierCode" :initial-picks="bomInventoryDialog.initialPicks" :reserved-picks="bomInventoryDialog.reservedPicks" :show-warehouse-location="false" auto-recommend-fifo
                            @confirm="applyBomInventorySelection" />

  <el-dialog v-model="stoStagingDialogVisible" :title="$t('wms.auto.holdingDataDeliveryNote_3454ee')" width="80%" append-to-body destroy-on-close>
    <el-table :data="stoStagingSummaries" border max-height="360" :empty-text="$t('wms.auto.noTemporaryStorageData_de26d4')">
      <el-table-column :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo" min-width="150" />
      <el-table-column :label="$t('common.fields.postingDate')" prop="postingDate" width="110" align="center" />
      <el-table-column :label="$t('wms.common.rowCount')" prop="lineCount" width="70" align="center" />
      <el-table-column :label="$t('wms.auto.temporaryStorageTime_1b27f7')" min-width="160" align="center">
        <template #default="scope">{{ parseTime(scope.row.savedAt) }}</template>
      </el-table-column>
      <el-table-column :label="$t('common.label.operations')" width="140" align="center" fixed="right">
        <template #default="scope">
          <el-button type="primary" link @click="handleLoadStoStaging(scope.row)">{{ $t('wms.purchaseInbound.load') }}</el-button>
          <el-button type="danger" link @click="handleDeleteStoStaging(scope.row)">{{ $t('common.action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script setup name="StoReceive" lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { addPurchaseInbound } from '@/api/wms/purchaseOrderDetail';
import { listDeliveryOrderDetail } from '@/api/wms/deliveryOrderDetail';
import { DeliveryOrderDetailVO } from '@/api/wms/deliveryOrderDetail/types';
import type { PurchaseOrderBomVO } from '@/api/wms/purchaseOrderDetail/types';
import HistoryInput from '@/components/HistoryInput/index.vue';
import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import SupplierDialog from '@/views/wms/supplier/components/SupplierDialog.vue';
import InventorySelectionDialog from '@/views/wms/inventoryDetail/components/InventorySelectionDialog.vue';
import PurchaseOrderDetailTreeTable from '@/views/wms/purchaseOrderDetail/components/PurchaseOrderDetailTreeTable.vue';
import { cloneInboundListForPersist, findOperationParentRow, inheritPoItemNumberOnBom, isOutsourcingCategory, isPoDetailParentRow, normalizeInboundListAfterLoad } from '@/views/wms/purchaseOrderDetail/utils/purchaseOrderDetailTree';
import { assignMissingSubcontractBatches, collectSubcontractDialogPicks, formatSubcontractBatchShortageMessage, hasPendingSubcontractBatch } from '@/views/wms/purchaseInbound/utils/subcontractFifoAllocation';
import { buildStoInboundStagingKey, listStoInboundStagings, loadStoInboundStaging, normalizeStoStagingPostingDate, removeStoInboundStaging, resolveStoStagingDeliveryOrder, saveStoInboundStaging, type StoInboundStagingPayload, type StoInboundStagingSummary } from '@/views/wms/purchaseInbound/utils/stoInboundStaging';
import { ArrowRight, Bell, Switch } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { listStorageLocation } from '@/api/wms/storageLocation';
import { HistoryConfig } from '@/types/history';
import { formatQty, parseTime } from '@/utils/ruoyi';
import { formatApiErrorMessage } from '@/utils/formatApiErrorMessage';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_purchase_category, wms_boolean_type } = toRefs<any>(proxy?.useDict('wms_purchase_category', 'wms_boolean_type'));

const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();
const supplierDialogRef = ref<InstanceType<typeof SupplierDialog>>();
const supplierQueryName = ref('');
const stoOrderDetailList = ref<DeliveryOrderDetailVO[]>([]);
const stoLoading = ref(false);
const showStoSearch = ref(true);
const historyExpanded = ref(true);
const transferExpanded = ref(true);
const stoTotal = ref(0);
const stoSelectedItems = ref<DeliveryOrderDetailVO[]>([]);
const stoInboundList = ref<any[]>([]);
const stoInboundMode = ref<'fixed' | 'multiple'>('fixed');
const stoResultMessage = ref('');
const batchErrorMessage = ref('');
const batchWarningMessage = ref('');
const stoResultStatus = ref(false);
const stoButtonLoading = ref(false);
const stoStagingLoading = ref(false);
const stoStagingDialogVisible = ref(false);
const stoStagingSummaries = ref<StoInboundStagingSummary[]>([]);
const stoTableLoading = ref(false);
const currenIndex = ref(0);
let inboundRowKeySeq = 0;
const bomInventoryDialog = reactive({
  visible: false,
  inboundIndex: -1,
  bomIndex: -1,
  materialCode: '',
  materialDesc: '',
  issueQty: 0,
  unit: '',
  supplierCode: '',
  initialPicks: [] as ReturnType<typeof collectSubcontractDialogPicks>['initialPicks'],
  reservedPicks: [] as ReturnType<typeof collectSubcontractDialogPicks>['reservedPicks']
});
const stoFixedInboundForm = ref<StoInboundStagingPayload['fixedInboundForm']>({
  locationCode: '',
  lfsnr: '',
  bktxt: '',
  postingDate: null
});
const stoQueryFormRef = ref<ElFormInstance>();
const stoTableRef = ref<ElTableInstance>();
const stoQueryParams = ref({
  pageNum: 1,
  pageSize: 1000,
  deliveryOrderNo: undefined as string | undefined,
  deliveryItemNo: undefined as string | undefined,
  supplierCode: undefined as string | undefined,
  poNumber: undefined,
  itemNumber: undefined,
  materialCode: undefined,
  enableSapSync: true,
  receiveType: 2,
  showOpenQuantityZero: false
});
const stoRules = {
  deliveryOrderNo: [{ required: true, message: requiredFieldMessage('deliveryNumber'), trigger: [] }]
};

const supplierQueryLabel = computed(() => {
  const code = String(stoQueryParams.value.supplierCode || '').trim();
  const name = supplierQueryName.value.trim();
  if (code && name) {
    return `${code} ${name}`;
  }
  return code;
});

const openSupplierDialog = () => {
  supplierDialogRef.value?.openDialog();
  supplierDialogRef.value?.handleQuery();
};

const clearSupplierQuery = () => {
  stoQueryParams.value.supplierCode = undefined;
  supplierQueryName.value = '';
};

const supplierSelectCallBack = (record: { supplierCode?: string; supplierName?: string }) => {
  const supplierCode = String(record?.supplierCode || '').trim();
  if (!supplierCode) {
    proxy?.$modal.msgWarning(translateMessage('wms.common.supplierCodeRequired'));
    return;
  }
  stoQueryParams.value.supplierCode = supplierCode;
  supplierQueryName.value = String(record?.supplierName || '').trim();
};

const locationCodeConfig: HistoryConfig = {
  key: 'locationCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseInbound',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const lfsnrConfig: HistoryConfig = {
  key: 'lfsnr',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseInbound',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const bktxtConfig: HistoryConfig = {
  key: 'bktxt',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseInbound',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const deliveryOrderNoConfig: HistoryConfig = {
  key: 'deliveryOrderNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseInbound',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};
const deliveryItemNoConfig: HistoryConfig = {
  key: 'deliveryItemNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'purchaseInbound',
  autoSave: true,
  component: { showDropdown: true, showTime: false, showDelete: true, dropdownMaxHeight: '300px' }
};

const stoColumns = ref([
  { key: 0, label: translateMessage('common.fields.deliveryNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('wms.auto.deliveryOrderItemNumber_cab030'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.purchaseOrderNumber'), visible: true, children: [] },
  { key: 3, label: translateMessage('wms.auto.purchaseOrderLineItem_833526'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.deliveryDate'), visible: false, children: [] },
  { key: 5, label: translateMessage('common.fields.itemNumber'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.previousItemNumber'), visible: false, children: [] },
  { key: 7, label: translateMessage('common.fields.materialDescription'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.orderQuantity'), visible: true, children: [] },
  { key: 9, label: translateMessage('wms.common.receivedQuantity'), visible: true, children: [] },
  { key: 10, label: translateMessage('wms.common.openQuantity'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.fields.orderUnit'), visible: false, children: [] },
  { key: 12, label: translateMessage('wms.auto.qualityInspectionRequired_8db6cb'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.stockUnit'), visible: false, children: [] },
  { key: 14, label: translateMessage('common.fields.conversionRatio'), visible: false, children: [] },
  { key: 15, label: translateMessage('common.fields.supplierCode'), visible: true, children: [] },
  { key: 16, label: translateMessage('common.fields.supplierName'), visible: true, children: [] },
  { key: 17, label: translateMessage('wms.common.purchasingCategory'), visible: true, children: [] },
  { key: 18, label: translateMessage('common.fields.batchNumber'), visible: false, children: [] },
  { key: 19, label: translateMessage('wms.auto.defaultStorageLocation_401ad9'), visible: true, children: [] }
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

const getEarlyDeliveryText = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return '禁止';
  }
  return '允许';
};

const getEarlyDeliveryTagType = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return 'danger';
  }
  return 'success';
};

const getEarlyDeliveryTooltip = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return '禁止厂商提前三个工作日交货';
  }
  return '允许提前交货';
};

const isEarlyDeliveryForbidden = (row) => {
  const isSupplierNotTWZ0 = row.supplierCode !== 'TWZ0';
  const isProjectCategoryNot2 = row.projectCategory !== '2';
  if (!row.deliveryDate) {
    return false;
  }
  const earlyDeliveryDate = new Date(row.earlyDeliveryDate);
  const isPostingTooEarly = earlyDeliveryDate > new Date();
  return isSupplierNotTWZ0 && isProjectCategoryNot2 && isPostingTooEarly;
};

const locationCodeKeyDownTab = async (locationCode: any) => {
  if (locationCode) {
    const res = await listStorageLocation({
      pageNum: 1,
      pageSize: 10,
      locationCode: locationCode
    });
    stoResultMessage.value = '';
    if ((res.rows || []).length == 0) {
      stoResultMessage.value = `库位${locationCode}不存在`;
      stoResultStatus.value = false;
    }
  }
};

const calculateInventoryQuantity = (row) => {
  row.inventoryQuantity = ((row.receivePoQuantity || 0) * (row.conversionRatio || 1)).toFixed(3);
};

const toNumber = (value: unknown) => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
};

const roundQty = (value: number) => Number(value.toFixed(3));
const createInboundRowKey = () => `sto-inbound-${Date.now()}-${++inboundRowKeySeq}`;
/** STO 主行：托外加工 101，其余默认 109 */
const resolveStoParentMoveType = (poCategory: string | number | undefined | null) => (isOutsourcingCategory(poCategory) ? '101' : '109');
const getBomConversionRatio = (bom: PurchaseOrderBomVO) => {
  const ratio = toNumber(bom.conversionRatio || 1);
  return ratio > 0 ? ratio : 1;
};
const getPoItemKey = (row: any) => `${row.poNumber || row.purchaseOrderNo || ''}|${row.itemNumber || row.purchaseItemNo || ''}`;
const getScheduleKey = (bom: PurchaseOrderBomVO) => String(bom.scheduleNumber || '');
const getBomOriginKey = (bom: PurchaseOrderBomVO, index = 0) => bom.originBomKey || `${getScheduleKey(bom)}_${bom.componentMaterial || ''}_${bom.id ?? index}`;

interface BomScheduleGroup {
  scheduleNumber: string;
  capacity: number;
  boms: PurchaseOrderBomVO[];
}

const buildScheduleGroups = (row: any): BomScheduleGroup[] => {
  return (row.stoScheduleSourceList || [])
    .map((schedule: any) => ({
      scheduleNumber: String(schedule.scheduleNumber || ''),
      capacity: Math.max(0, toNumber(schedule.openQuantity ?? schedule.orderQuantity)),
      boms: schedule.purchaseOrderBomScheduleVoList || []
    }))
    .sort((a, b) => a.scheduleNumber.localeCompare(b.scheduleNumber, undefined, { numeric: true }));
};

const preserveBomInventorySelection = (candidate: PurchaseOrderBomVO, oldRows: PurchaseOrderBomVO[]) => {
  if (!oldRows.length || oldRows.some((row) => !row.batchCode)) return [candidate];
  const oldInventoryQuantity = roundQty(oldRows.reduce((sum, row) => sum + toNumber(row.inventoryQuantity), 0));
  if (Math.abs(oldInventoryQuantity - toNumber(candidate.inventoryQuantity)) > 0.001) return [candidate];
  return oldRows.map((row) => ({ ...row, consumeQuantity: row.consumeQuantity, inventoryQuantity: row.inventoryQuantity }));
};

/** SAP 543 按同一组件汇总展示和过账，计划行仅作为用量计算来源。 */
const aggregateAllocatedBoms = (boms: PurchaseOrderBomVO[]) => {
  const grouped = new Map<string, { bom: PurchaseOrderBomVO; scheduleNumbers: Set<string>; originKeys: Set<string> }>();
  boms.forEach((bom, index) => {
    const ratio = getBomConversionRatio(bom);
    const key = [bom.componentMaterial || '', bom.orderUnit || '', bom.inventoryUnit || '', ratio].join('|');
    const scheduleNumber = String(bom.scheduleNumber || '').trim();
    const originKey = getBomOriginKey(bom, index);
    const current = grouped.get(key);
    if (!current) {
      grouped.set(key, {
        bom: { ...bom },
        scheduleNumbers: new Set(scheduleNumber ? [scheduleNumber] : []),
        originKeys: new Set([originKey])
      });
      return;
    }
    current.bom.consumeQuantity = roundQty(toNumber(current.bom.consumeQuantity) + toNumber(bom.consumeQuantity));
    current.bom.inventoryQuantity = roundQty(toNumber(current.bom.inventoryQuantity) + toNumber(bom.inventoryQuantity)).toFixed(3);
    if (scheduleNumber) current.scheduleNumbers.add(scheduleNumber);
    current.originKeys.add(originKey);
  });

  return Array.from(grouped.entries()).map(([key, value]) => ({
    ...value.bom,
    scheduleNumber: Array.from(value.scheduleNumbers)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .join('/'),
    originBomKey: `aggregate_${key}_${Array.from(value.originKeys).sort().join('_')}`
  }));
};

/**
 * 同一采购订单项次下的 STO 交货行共享计划行余额，并按计划行号顺序分配收货数量。
 * 每个 STO 父行只挂载本次实际命中的计划行 BOM，未命中的 BOM 不展示也不提交。
 */
const syncAllStoBomAllocations = () => {
  const remainingByPoItem = new Map<string, Map<string, number>>();

  stoInboundList.value.forEach((row) => {
    if (!isOutsourcingCategory(row.poCategory)) {
      row.purchaseOrderBomScheduleVoList = [];
      row.stoBomAllocationShortage = 0;
      return;
    }

    const scheduleGroups = buildScheduleGroups(row);
    const poItemKey = getPoItemKey(row);
    if (!remainingByPoItem.has(poItemKey)) {
      remainingByPoItem.set(poItemKey, new Map(scheduleGroups.map((group) => [group.scheduleNumber, group.capacity])));
    }
    const scheduleRemaining = remainingByPoItem.get(poItemKey)!;
    const oldRowsByOrigin = new Map<string, PurchaseOrderBomVO[]>();
    (row.purchaseOrderBomScheduleVoList || []).forEach((bom: PurchaseOrderBomVO, index: number) => {
      const originKey = getBomOriginKey(bom, index);
      if (!oldRowsByOrigin.has(originKey)) oldRowsByOrigin.set(originKey, []);
      oldRowsByOrigin.get(originKey)!.push(bom);
    });

    let receiptRemaining = Math.max(0, toNumber(row.receivePoQuantity));
    const allocatedBoms: PurchaseOrderBomVO[] = [];
    scheduleGroups.forEach((group) => {
      if (receiptRemaining <= 0) return;
      const available = Math.max(0, scheduleRemaining.get(group.scheduleNumber) ?? group.capacity);
      const allocatedReceipt = roundQty(Math.min(receiptRemaining, available));
      if (allocatedReceipt <= 0 || group.capacity <= 0) return;

      group.boms.forEach((sourceBom, bomIndex) => {
        const sourceInventoryQuantity = toNumber(sourceBom.openQuantity ?? sourceBom.componentQty);
        // 分段公式：本计划行 BOM 未发数量 × 本计划行分配到的收货数量 ÷ 本计划行未清数量。
        // 例：计划行 001 为 100 / BOM 400，收货 50 时扣 50 / 100 × 400 = 200。
        const inventoryQuantity = roundQty((sourceInventoryQuantity * allocatedReceipt) / group.capacity);
        if (inventoryQuantity <= 0) return;
        const conversionRatio = getBomConversionRatio(sourceBom);
        const originBomKey = getBomOriginKey(sourceBom, bomIndex);
        const candidate = inheritPoItemNumberOnBom(
          {
            ...sourceBom,
            moveType: '543',
            conversionRatio,
            originBomKey,
            consumeQuantity: roundQty(inventoryQuantity / conversionRatio),
            inventoryQuantity: inventoryQuantity.toFixed(3)
          },
          row
        );
        allocatedBoms.push(candidate);
      });

      receiptRemaining = roundQty(receiptRemaining - allocatedReceipt);
      scheduleRemaining.set(group.scheduleNumber, roundQty(available - allocatedReceipt));
    });

    row.purchaseOrderBomScheduleVoList = aggregateAllocatedBoms(allocatedBoms).flatMap((bom, index) => preserveBomInventorySelection(bom, oldRowsByOrigin.get(getBomOriginKey(bom, index)) || []));
    row.stoBomAllocationShortage = receiptRemaining;
  });
};

const handleReceivePoQuantityChange = async (row) => {
  if (row.receivePoQuantity === null || row.receivePoQuantity === undefined || row.receivePoQuantity === '') {
    row.inventoryQuantity = 0;
  } else {
    calculateInventoryQuantity(row);
  }
  warnBatchShortages(await refreshStoBomBatches());
};

const calculateBomInventoryQuantity = (bom: PurchaseOrderBomVO) => {
  bom.inventoryQuantity = (toNumber(bom.consumeQuantity) * getBomConversionRatio(bom)).toFixed(3);
};

const clearBomInventorySelection = (bom: PurchaseOrderBomVO) => {
  bom.inventoryDetailId = undefined;
  bom.warehouseCode = undefined;
  bom.areaCode = undefined;
  bom.locationCode = undefined;
  bom.batchCode = undefined;
  bom.specialInventoryFlag = undefined;
  bom.businessCode = undefined;
  bom.inventorySplitKey = undefined;
};

const warnBatchShortages = (shortages: Awaited<ReturnType<typeof assignMissingSubcontractBatches>>) => {
  const errors = shortages.filter((item) => item.reason !== 'shortage');
  const warnings = shortages.filter((item) => item.reason === 'shortage');
  batchErrorMessage.value = errors.length ? formatSubcontractBatchShortageMessage(errors) : '';
  batchWarningMessage.value = warnings.length ? formatSubcontractBatchShortageMessage(warnings) : '';
};

let batchAllocatingCount = 0;

const allocatePendingBomBatches = async () => {
  if (!hasPendingSubcontractBatch(stoInboundList.value)) return [];
  batchAllocatingCount += 1;
  stoTableLoading.value = true;
  try {
    return await assignMissingSubcontractBatches(stoInboundList.value);
  } finally {
    batchAllocatingCount = Math.max(0, batchAllocatingCount - 1);
    if (batchAllocatingCount === 0) stoTableLoading.value = false;
  }
};

const refreshStoBomBatches = async () => {
  syncAllStoBomAllocations();
  return allocatePendingBomBatches();
};

const handleBomConsumeQuantityChange = async (bom: PurchaseOrderBomVO) => {
  bom.consumeQuantity = toNumber(bom.consumeQuantity);
  calculateBomInventoryQuantity(bom);
  if (bom.inventoryDetailId || bom.batchCode) clearBomInventorySelection(bom);
  warnBatchShortages(await allocatePendingBomBatches());
};

const openBomInventoryDialog = (parentRow: any, bomRow: PurchaseOrderBomVO) => {
  if (!parentRow || !bomRow) return;
  const inboundIndex = stoInboundList.value.findIndex((item) => item.inboundRowKey === parentRow.inboundRowKey);
  const bomIndex = parentRow.purchaseOrderBomScheduleVoList?.indexOf(bomRow) ?? -1;
  if (inboundIndex < 0 || bomIndex < 0) return;
  if (!String(bomRow.componentMaterial || '').trim()) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.confirmComponentNumberFirst'));
    return;
  }
  if (!String(parentRow.supplierCode || '').trim()) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.supplierCodeRequiredForSubcontractStock'));
    return;
  }
  const picks = collectSubcontractDialogPicks(stoInboundList.value, bomRow);
  Object.assign(bomInventoryDialog, {
    visible: true,
    inboundIndex,
    bomIndex,
    materialCode: bomRow.componentMaterial || '',
    materialDesc: bomRow.componentDesc || '',
    issueQty: toNumber(picks.demandQty) || toNumber(bomRow.openQuantity),
    unit: bomRow.inventoryUnit || '',
    supplierCode: parentRow.supplierCode || '',
    initialPicks: picks.initialPicks,
    reservedPicks: picks.reservedPicks
  });
};

const applyBomInventorySelection = ({ locations }: { locations: any[] }) => {
  const bomIndex = bomInventoryDialog.bomIndex;
  const parent = stoInboundList.value[bomInventoryDialog.inboundIndex];
  const source = parent?.purchaseOrderBomScheduleVoList?.[bomIndex];
  if (!parent || !source || !locations?.length) return;

  const bomRows = parent.purchaseOrderBomScheduleVoList as PurchaseOrderBomVO[];
  const sourceOriginBomKey = String(source.originBomKey || '').trim();
  const isSourceGroupRow = (bom: PurchaseOrderBomVO, index: number) => bom === source || index === bomIndex || (!!sourceOriginBomKey && String(bom.originBomKey || '').trim() === sourceOriginBomKey);
  const sourceGroupIndexes = bomRows.reduce<number[]>((indexes, bom, index) => {
    if (isSourceGroupRow(bom, index)) indexes.push(index);
    return indexes;
  }, []);
  const replaceIndex = sourceGroupIndexes.length ? Math.min(...sourceGroupIndexes) : bomIndex;
  const conversionRatio = getBomConversionRatio(source);
  let remainingDemand = roundQty(toNumber(bomInventoryDialog.issueQty) || toNumber(source.openQuantity));
  const originBomKey = getBomOriginKey(source, bomIndex);
  const splitRows = locations
    .map((location, index) => {
      const inventoryQuantity = roundQty(Math.max(0, Math.min(toNumber(location.pickQty), toNumber(location.availableQuantity), remainingDemand)));
      remainingDemand = roundQty(Math.max(0, remainingDemand - inventoryQuantity));
      const batchCode = location.batchCode || '';
      return inheritPoItemNumberOnBom(
        {
          ...source,
          originBomKey,
          inventoryDetailId: location.id,
          warehouseCode: location.warehouseCode,
          areaCode: location.areaCode,
          locationCode: location.locationCode,
          batchCode,
          specialInventoryFlag: location.specialInventoryFlag || 'O',
          businessCode: location.businessCode || parent.supplierCode || '',
          consumeQuantity: roundQty(inventoryQuantity / conversionRatio),
          inventoryQuantity: inventoryQuantity.toFixed(3),
          inventorySplitKey: `${originBomKey}_${batchCode || 'batch'}_${location.rowKey || location.id || index}`
        },
        parent
      );
    })
    .filter((bom) => toNumber(bom.inventoryQuantity) > 0);
  if (!splitRows.length || remainingDemand > 0.001) {
    proxy?.$modal.msgWarning(remainingDemand > 0.001 ? translateMessage('common.message.selectedBatchShortfall', { qty: remainingDemand }) : translateMessage('common.message.deductionQuantityMustBeGreaterThanZero'));
    return;
  }
  // STO重新选择批次时替换整个原始 BOM 拆分组，旧的多个 FIFO 推荐批次一次性全部移除。
  const retainedRows = bomRows.filter((bom, index) => !isSourceGroupRow(bom, index));
  retainedRows.splice(replaceIndex, 0, ...splitRows);
  parent.purchaseOrderBomScheduleVoList.splice(0, bomRows.length, ...retainedRows);
  Object.assign(bomInventoryDialog, { visible: false, inboundIndex: -1, bomIndex: -1, issueQty: 0 });
};

const getStoList = async (needValidate = false) => {
  const deliveryOrderNo = String(stoQueryParams.value.deliveryOrderNo ?? '').trim();
  if (!deliveryOrderNo) {
    if (needValidate) {
      await stoQueryFormRef.value?.validate().catch(() => false);
    }
    return;
  }
  if (needValidate) {
    const valid = await stoQueryFormRef.value?.validate().catch(() => false);
    if (!valid) {
      return;
    }
  }
  stoLoading.value = true;
  try {
    const res = await listDeliveryOrderDetail(stoQueryParams.value);
    stoOrderDetailList.value = (res.rows || []).map((row) => {
      const poCategory = String(row.poCategory ?? '').trim();
      return {
        ...row,
        poCategory,
        poNumber: row.purchaseOrderNo,
        itemNumber: row.purchaseItemNo,
        moveType: resolveStoParentMoveType(poCategory)
      };
    }) as DeliveryOrderDetailVO[];
    stoTotal.value = res.total;
  } finally {
    stoLoading.value = false;
  }
};

const handleStoQuery = () => {
  stoQueryParams.value.pageNum = 1;
  getStoList(true);
};

const handleShowReceivedChange = () => {
  if (!stoQueryParams.value.deliveryOrderNo) {
    return;
  }
  handleStoQuery();
};

const resetStoQuery = () => {
  stoQueryFormRef.value?.resetFields();
  stoQueryFormRef.value?.clearValidate();
  supplierQueryName.value = '';
  stoTableRef.value?.clearSelection();
  stoOrderDetailList.value = [];
  stoTotal.value = 0;
};

const handleStoSelectionChange = (selection: DeliveryOrderDetailVO[]) => {
  stoSelectedItems.value = selection;
};

const normalizeDeliveryItemNo = (value: unknown) => {
  const itemNo = String(value ?? '').trim();
  return /^\d+$/.test(itemNo) ? itemNo.replace(/^0+(?=\d)/, '') : itemNo.toUpperCase();
};

const getStoDeliveryItemKey = (item: Pick<DeliveryOrderDetailVO, 'deliveryOrderNo' | 'deliveryItemNo'>) => {
  const deliveryOrderNo = String(item.deliveryOrderNo ?? '')
    .trim()
    .toUpperCase();
  return `${deliveryOrderNo}|${normalizeDeliveryItemNo(item.deliveryItemNo)}`;
};

const formatStoDeliveryItem = (item: Pick<DeliveryOrderDetailVO, 'deliveryOrderNo' | 'deliveryItemNo'>) => {
  return `${String(item.deliveryOrderNo ?? '').trim()} / ${String(item.deliveryItemNo ?? '').trim()}`;
};

const resolveDefaultPurchaseWarehouseCode = (item: DeliveryOrderDetailVO) => {
  const directCode = String(item.defaultPurchaseWarehouseCode || '').trim();
  if (directCode) return directCode;
  const schedule = (item.purchaseOrderScheduleVoList || []).find((row) => String(row.defaultPurchaseWarehouseCode || '').trim());
  return String(schedule?.defaultPurchaseWarehouseCode || '').trim();
};

const stoInboundDeliveryItemKeys = computed(() => new Set(stoInboundList.value.map(getStoDeliveryItemKey)));

const isStoDetailSelectable = (item: DeliveryOrderDetailVO) => {
  return !stoInboundDeliveryItemKeys.value.has(getStoDeliveryItemKey(item));
};

const addSelectedToStoInboundList = async () => {
  if (stoSelectedItems.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.selectStoLinesToAdd'));
    return;
  }
  const existingKeys = stoInboundDeliveryItemKeys.value;
  const selectedKeys = new Set<string>();
  const duplicateItems = new Set<string>();
  stoSelectedItems.value.forEach((item) => {
    const key = getStoDeliveryItemKey(item);
    if (existingKeys.has(key) || selectedKeys.has(key)) {
      duplicateItems.add(formatStoDeliveryItem(item));
    }
    selectedKeys.add(key);
  });
  if (duplicateItems.size > 0) {
    proxy?.$modal.msgWarning(translateMessage('common.message.duplicateDeliveryLine', { items: Array.from(duplicateItems).join(', ') }));
    return;
  }
  const newItems = stoSelectedItems.value.map((item) => {
    const sourceSchedules = isOutsourcingCategory(item.poCategory)
      ? (item.purchaseOrderScheduleVoList || []).map((schedule) => ({
        ...schedule,
        purchaseOrderBomScheduleVoList: (schedule.purchaseOrderBomScheduleVoList || []).map((bom, index) => ({
          ...bom,
          moveType: '543',
          originBomKey: getBomOriginKey(bom, index),
          conversionRatio: getBomConversionRatio(bom)
        }))
      }))
      : [];
    const defaultPurchaseWarehouseCode = resolveDefaultPurchaseWarehouseCode(item);
    return {
      ...item,
      inboundRowKey: createInboundRowKey(),
      moveType: resolveStoParentMoveType(item.poCategory),
      poNumber: item.purchaseOrderNo,
      itemNumber: item.purchaseItemNo,
      stoScheduleSourceList: sourceSchedules,
      purchaseOrderBomScheduleVoList: [],
      defaultPurchaseWarehouseCode,
      receivePoQuantity: item.openQuantity,
      receiveQuantity: item.openQuantity,
      receiveUnit: item.orderUnit,
      locationCode: defaultPurchaseWarehouseCode,
      conversionRatio: item.conversionRatio || 1,
      inventoryQuantity: (Number(item.openQuantity || 0) * (item.conversionRatio || 1)).toFixed(3)
    };
  });
  if (newItems.some((item) => String(item.defaultPurchaseWarehouseCode || '').trim())) {
    stoInboundMode.value = 'multiple';
  }
  stoInboundList.value.push(...newItems);
  const shortages = await refreshStoBomBatches();
  proxy?.$modal.msgSuccess(translateMessage('common.message.addedRecordsToStoInbound', { count: newItems.length }));
  warnBatchShortages(shortages);
  stoTableRef.value?.clearSelection();
};

const removeFromStoInboundList = async (inboundRowKey: string) => {
  const index = stoInboundList.value.findIndex((item) => item.inboundRowKey === inboundRowKey);
  if (index < 0) return;
  stoInboundList.value.splice(index, 1);
  warnBatchShortages(await refreshStoBomBatches());
};

const clearStoInboundList = () => {
  stoInboundList.value = [];
  stoFixedInboundForm.value.locationCode = '';
  stoFixedInboundForm.value.lfsnr = '';
  stoFixedInboundForm.value.bktxt = '';
  stoFixedInboundForm.value.postingDate = null;
  batchErrorMessage.value = '';
  batchWarningMessage.value = '';
};

const showStorageLocationDialog = (index: number) => {
  storageLocationDialogRef.value?.openDialog();
  storageLocationDialogRef.value?.handleQuery();
  currenIndex.value = index;
};

const storageLocationSelectCallBack = (record: any) => {
  stoResultMessage.value = '';
  if (stoInboundMode.value === 'fixed') {
    stoFixedInboundForm.value.locationCode = record.locationCode;
  } else if (stoInboundMode.value === 'multiple') {
    if (currenIndex.value >= 0 && currenIndex.value < stoInboundList.value.length) {
      stoInboundList.value[currenIndex.value].locationCode = record.locationCode;
    }
  }
};

const buildMissingBatchBomMessage = (items: any[]) => {
  const details: string[] = [];
  items.forEach((item) => {
    const rowNo = stoInboundList.value.indexOf(item) + 1;
    (item.purchaseOrderBomScheduleVoList || []).forEach((bom: PurchaseOrderBomVO) => {
      if (toNumber(bom.inventoryQuantity) > 0 && !String(bom.batchCode || '').trim()) {
        details.push(`序号${rowNo} 计划行${bom.scheduleNumber || '-'} 组件${bom.componentMaterial || '-'}`);
      }
    });
  });
  return details.length ? `请先为以下543扣料明细选择批次：\n${details.join('\n')}` : '';
};

const refreshStoStagingSummaries = async () => {
  stoStagingSummaries.value = await listStoInboundStagings();
};

const openStoStagingDialog = async () => {
  await refreshStoStagingSummaries();
  stoStagingDialogVisible.value = true;
};

const applyStoStagingPayload = (payload: StoInboundStagingPayload) => {
  stoInboundMode.value = payload.inboundMode;
  stoFixedInboundForm.value = { ...payload.fixedInboundForm };
  stoInboundList.value = normalizeInboundListAfterLoad(JSON.parse(JSON.stringify(payload.inboundList)));
  stoResultMessage.value = '';
  stoResultStatus.value = false;
  transferExpanded.value = true;
};

const handleSaveStoStaging = async () => {
  if (!stoInboundList.value.length) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.cannotSaveAnEmptyStoReceiptList'));
    return;
  }
  const deliveryOrderNo = resolveStoStagingDeliveryOrder(stoInboundList.value);
  if (!deliveryOrderNo) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.stoReceiptDraftsRequireASingleDeliveryNumber'));
    return;
  }
  const postingDate = normalizeStoStagingPostingDate(stoFixedInboundForm.value.postingDate);
  if (!stoFixedInboundForm.value.postingDate) {
    stoFixedInboundForm.value.postingDate = postingDate;
  }
  stoStagingLoading.value = true;
  try {
    const summary = await saveStoInboundStaging(
      {
        receiveType: '2',
        inboundMode: stoInboundMode.value,
        fixedInboundForm: { ...stoFixedInboundForm.value, postingDate },
        inboundList: cloneInboundListForPersist(stoInboundList.value)
      },
      deliveryOrderNo
    );
    await refreshStoStagingSummaries();
    stoResultStatus.value = true;
    stoResultMessage.value = `已暂存：${summary.deliveryOrderNo} / ${summary.postingDate}（${summary.lineCount} 行）`;
    proxy?.$modal.msgSuccess(translateMessage('common.message.draftSaved'));
  } finally {
    stoStagingLoading.value = false;
  }
};

const handleLoadStoStaging = async (row: StoInboundStagingSummary) => {
  const payload = await loadStoInboundStaging(row.storageKey);
  if (!payload) {
    proxy?.$modal.msgWarning(translateMessage('wms.purchaseInbound.draftMissingOrCorrupted'));
    await refreshStoStagingSummaries();
    return;
  }
  if (stoInboundList.value.length) {
    try {
      await proxy?.$modal.confirm(translateMessage('common.message.confirmLoadStagedSto', { no: row.deliveryOrderNo, date: row.postingDate }));
    } catch {
      return;
    }
  }
  applyStoStagingPayload(payload);
  stoStagingDialogVisible.value = false;
  proxy?.$modal.msgSuccess(translateMessage('wms.purchaseInbound.draftLoaded'));
  warnBatchShortages(await allocatePendingBomBatches());
};

const handleDeleteStoStaging = async (row: StoInboundStagingSummary) => {
  try {
    await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteStagedSto', { no: row.deliveryOrderNo, date: row.postingDate }));
  } catch {
    return;
  }
  await removeStoInboundStaging(row.storageKey);
  await refreshStoStagingSummaries();
  proxy?.$modal.msgSuccess(translateMessage('wms.purchaseInbound.draftDeleted'));
};

const clearCurrentStoStagingIfPosted = async () => {
  const deliveryOrderNo = resolveStoStagingDeliveryOrder(stoInboundList.value);
  if (!deliveryOrderNo) return;
  const postingDate = normalizeStoStagingPostingDate(stoFixedInboundForm.value.postingDate);
  await removeStoInboundStaging(buildStoInboundStagingKey(deliveryOrderNo, postingDate));
  await refreshStoStagingSummaries();
};

const submitStoForm = async () => {
  const validStoInboundList = stoInboundList.value.filter((item) => item.receivePoQuantity > 0);
  stoResultStatus.value = true;
  stoResultMessage.value = '';
  if (validStoInboundList.length === 0) {
    stoResultMessage.value = '收货数量不能都为0';
    stoResultStatus.value = false;
    return;
  }

  const allocationShortageItems = validStoInboundList.filter((item) => toNumber(item.stoBomAllocationShortage) > 0.001);
  if (allocationShortageItems.length) {
    stoResultMessage.value = `收货数量超过可用采购计划行未清数量，请检查序号：${allocationShortageItems.map((item) => stoInboundList.value.indexOf(item) + 1).join('、')}`;
    stoResultStatus.value = false;
    return;
  }

  const poCategories = [...new Set(validStoInboundList.map((item) => String(item.poCategory || '')))];
  if (poCategories.includes('3') && poCategories.some((category) => category !== '3')) {
    stoResultMessage.value = '托外加工收货不允许和其他采购类型一起提交';
    stoResultStatus.value = false;
    return;
  }

  if (stoInboundMode.value === 'fixed') {
    if (!stoFixedInboundForm.value.locationCode) {
      stoResultMessage.value = '请输入目标库位编码';
      stoResultStatus.value = false;
      return;
    }
    validStoInboundList.forEach((item) => {
      item.locationCode = stoFixedInboundForm.value.locationCode || '';
      item.lfsnr = stoFixedInboundForm.value.lfsnr || '';
      item.bktxt = stoFixedInboundForm.value.bktxt || '';
      item.postingDate = formatPostingDate(stoFixedInboundForm.value.postingDate) || '';
    });
  } else {
    const invalidItems = validStoInboundList.filter((item) => !item.locationCode);
    if (invalidItems.length > 0) {
      stoResultMessage.value = '请填写所有入库记录的目标库位';
      stoResultStatus.value = false;
      return;
    }
    validStoInboundList.forEach((item) => {
      item.lfsnr = stoFixedInboundForm.value.lfsnr || '';
      item.bktxt = stoFixedInboundForm.value.bktxt || '';
      item.postingDate = formatPostingDate(stoFixedInboundForm.value.postingDate) || '';
    });
  }

  const overQuantityItems = validStoInboundList.filter((item) => item.receivePoQuantity > item.openQuantity);
  if (overQuantityItems.length > 0) {
    stoResultMessage.value = '收货数量不能超过未清数量';
    stoResultStatus.value = false;
    return;
  }

  if (poCategories.includes('3')) {
    const missingBatchMessage = buildMissingBatchBomMessage(validStoInboundList);
    if (missingBatchMessage) {
      stoResultMessage.value = missingBatchMessage;
      stoResultStatus.value = false;
      return;
    }
  }

  stoButtonLoading.value = true;
  try {
    const stoInboundRequests = validStoInboundList.map((item) => {
      const { children, isPoDetailHead, rowKey, stoScheduleSourceList, stoBomAllocationShortage, purchaseOrderScheduleVoList, purchaseOrderBomScheduleVoList, ...itemRest } = item;
      return {
        ...itemRest,
        purchaseOrderBomScheduleBoList: (purchaseOrderBomScheduleVoList || []).map((bom: PurchaseOrderBomVO) => {
          const { children: bomChildren, isPoDetailHead: bomHead, rowKey: bomRowKey, parentInboundRowKey, ...bomRest } = bom as Record<string, any>;
          return inheritPoItemNumberOnBom({ ...bomRest } as PurchaseOrderBomVO, item);
        }),
        receivePoQuantity: item.receivePoQuantity,
        receivePoUnit: item.orderUnit,
        receiveQuantity: item.inventoryQuantity,
        receiveUnit: item.inventoryUnit
      };
    });
    const res: any = await addPurchaseInbound({
      receiveType: '2',
      bktxt: stoFixedInboundForm.value.bktxt || '',
      postingDate: formatPostingDate(stoFixedInboundForm.value.postingDate) || '',
      purchaseOrderInboundBoList: stoInboundRequests
    });
    if (res.code !== HttpStatus.SUCCESS) {
      stoResultMessage.value = res.msg;
      stoResultStatus.value = false;
      return;
    }
    stoResultMessage.value = `STO入库成功，物料凭证号${res.msg}`;
    stoResultStatus.value = true;
    await clearCurrentStoStagingIfPosted();
    stoInboundList.value = [];
    stoFixedInboundForm.value.locationCode = '';
    stoFixedInboundForm.value.lfsnr = '';
    stoFixedInboundForm.value.bktxt = '';
    stoFixedInboundForm.value.postingDate = null;
    if (stoQueryParams.value.deliveryOrderNo) {
      getStoList(false);
    }
  } catch (error: any) {
    const raw = typeof error === 'string' ? error : error?.message;
    stoResultMessage.value = formatApiErrorMessage(raw) || '入库失败';
    stoResultStatus.value = false;
  } finally {
    stoButtonLoading.value = false;
  }
};

onMounted(() => {
  void refreshStoStagingSummaries();
});
</script>

<style scoped>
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
  transition: transform 0.2s;
}

.history-collapse-icon.is-expanded {
  transform: rotate(90deg);
}

.history-header-title {
  font-size: 16px;
  font-weight: 600;
}

.search-result {
  flex: 1;
  overflow: auto;
  min-height: 200px;
}

.transfer-card-body {
  padding: 0;
}

.transfer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.rotate-button {
  transform: rotate(90deg);
  margin: 0 auto;
}

.inventory-source-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qty-convert-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
}

.qty-convert-cell :deep(.el-input-number) {
  width: 132px;
  flex: 0 0 132px;
}

.qty-convert-cell :deep(.el-input__inner) {
  font-variant-numeric: tabular-nums;
}

.qty-convert-unit {
  width: 32px;
  flex: 0 0 32px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
  text-align: left;
}

.qty-display-cell {
  display: inline-grid;
  grid-template-columns: minmax(0, 74px) 32px;
  align-items: baseline;
  column-gap: 6px;
  width: 112px;
  max-width: 100%;
}

.qty-display-value {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.qty-display-unit {
  text-align: left;
  white-space: nowrap;
  color: var(--el-text-color-regular);
}

.batch-code-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-alert-text {
  white-space: pre-line;
  text-align: left;
  line-height: 1.6;
  word-break: break-word;
}
</style>
