<template>
  <div class="p-2 work-order-return-page">
    <el-card shadow="never" class="history-card" :class="{ 'is-history-collapsed': !historyExpanded }">
      <template #header>
        <div class="history-card-header">
          <div class="history-header-left" @click="historyExpanded = !historyExpanded">
            <el-icon class="history-collapse-icon" :class="{ 'is-expanded': historyExpanded }">
              <ArrowRight />
            </el-icon>
            <span class="history-header-title">{{ $t('wms.auto.workOrderMaterialPicking_bd3417') }}</span>
          </div>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </div>
      </template>

      <div v-show="historyExpanded" class="history-card-body">
        <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
          <!-- 默认显示的搜索项 -->
<!--          <el-form-item label="移动类型" prop="moveType">
            <HistoryInput v-model="queryParams.moveType" :config="moveTypeConfig" placeholder="请输入移动类型" @keyup.enter="handleQuery" />
          </el-form-item>-->
          <el-form-item :label="$t('common.fields.materialDocumentNumber')" prop="sapMaterialOrderNo">
            <HistoryInput v-model="queryParams.sapMaterialOrderNo" :config="sapMaterialOrderNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDocumentNumber') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('wms.auto.materialDocumentItem_52a697')" prop="sapMaterialItem">
            <HistoryInput v-model="queryParams.sapMaterialItem" :config="sapMaterialItemConfig" :placeholder="$t('wms.auto.pleaseEnterTheMaterial_a8b12b')" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.workOrderNumber')" prop="sourceDocCode">
            <HistoryInput v-model="queryParams.sourceDocCode" :config="sourceDocCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
            <HistoryInput v-model="queryParams.itemCode" :config="itemCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery" :loading="loading">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>

        <!-- 搜索结果列表 -->
        <div class="search-result">
          <el-table ref="inventoryTableRef" :data="inventoryDetailList" height="300" border v-loading="loading" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column v-if="columns[0].visible" :label="$t('common.fields.movementType')" align="center" prop="moveType" width="90" />
            <el-table-column v-if="columns[1].visible" :label="$t('common.fields.materialDocumentNumber')" align="left" prop="sapMaterialOrderNo" />
            <el-table-column v-if="columns[2].visible" :label="$t('common.fields.documentItem')" align="left" prop="sapMaterialItem" />
            <el-table-column v-if="columns[3].visible" :label="$t('common.fields.workOrderNumber')" align="left" prop="sourceDocCode" />
            <el-table-column v-if="columns[4].visible" :label="$t('common.fields.materialCode')" align="left" prop="itemCode" />
            <el-table-column v-if="columns[5].visible" :label="$t('common.fields.materialName')" align="left" prop="itemName" show-overflow-tooltip />
            <el-table-column v-if="columns[6].visible" :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
            <el-table-column v-if="columns[7].visible" :label="$t('common.fields.quantity')" align="center">
              <template #default="scope">{{ formatQtyWithUnit(scope.row.quantity, scope.row.unit) }}</template>
            </el-table-column>
            <el-table-column v-if="columns[8].visible" :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag">
              <template #default="scope">
                <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[9].visible" :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
            <el-table-column v-if="columns[10].visible" :label="$t('common.fields.partnerName')" align="center" prop="businessName" show-overflow-tooltip />
            <el-table-column v-if="columns[11].visible" :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
            <el-table-column v-if="columns[12].visible" :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
            <el-table-column v-if="columns[13].visible" :label="$t('common.fields.locationCode')" align="center" prop="locationCode" fixed="right" />
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
      </div>
    </el-card>

    <div class="add-transfer-bar">
      <el-button type="primary" @click="addSelectedToTransferList" circle class="rotate-button">
        <el-icon><Switch /></el-icon>
      </el-button>
    </div>

    <el-card shadow="never" class="transfer-main-card" :class="{ 'is-transfer-collapsed': !transferExpanded }">
      <template #header>
        <div class="transfer-header">
          <div class="history-header-left" @click="transferExpanded = !transferExpanded">
            <el-icon class="history-collapse-icon" :class="{ 'is-expanded': transferExpanded }">
              <ArrowRight />
            </el-icon>
            <span class="header-title">{{ $t('wms.auto.workOrderMaterialReturn_e9f5ef') }}</span>
          </div>
          <div class="header-actions" @click.stop>
            <el-radio-group v-model="transferMode" @change="handleTransferModeChange">
              <el-radio-button label="fixed">{{ $t('wms.common.fixedLocation') }}</el-radio-button>
              <el-radio-button label="multiple">{{ $t('wms.common.multipleLocations') }}</el-radio-button>
            </el-radio-group>
            <el-button type="danger" @click="clearTransferList" :disabled="transferList.length === 0">{{ $t('wms.common.clearList') }}</el-button>
            <right-toolbar :search="false" :columns="transferColumns" />
          </div>
        </div>
      </template>

      <div v-show="transferExpanded" class="transfer-card-body">
        <!-- 固定库位模式下的统一目标库位输入 -->
        <div style="padding: 10px; background-color: #f5f7fa; border-radius: 4px">
          <el-form :model="fixedTransferForm" ref="fixedTransferFormRef" label-width="auto" :inline="true">
            <el-row :gutter="20">
              <el-col :sm="24" :md="8" :lg="8" v-if="transferMode === 'fixed'">
                <el-form-item :label="$t('common.fields.destinationLocation')" prop="targetLocationCode">
                  <HistoryInput v-model.trim="fixedTransferForm.targetLocationCode" :config="locationCodeConfig" :placeholder="$t('wms.common.enterTargetLocation')" @keydown.tab.prevent="locationCodeKeyDownTab(fixedTransferForm.targetLocationCode)" @keydown.enter.prevent="locationCodeKeyDownTab(fixedTransferForm.targetLocationCode)">
                    <template #append>
                      <el-button icon="Search" @click="showStorageLocationDialog(-1)"></el-button>
                    </template>
                  </HistoryInput>
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('wms.common.documentHeaderText')">
                  <HistoryInput v-model="fixedTransferForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.documentHeaderText') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('common.fields.postingDate')" prop="postingDate">
                  <el-date-picker clearable v-model="fixedTransferForm.postingDate" type="date" :disabled-date="disabledFutureDate" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.postingDate') })" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <div v-if="resultMessage" class="m-y-2">
          <el-alert show-icon center :title="resultMessage" :type="resultStatus ? 'success' : 'error'">
            <template #icon>
              <Bell />
            </template>
          </el-alert>
        </div>

        <el-table :data="transferList" border style="width: 100%" v-loading="tableLoading" max-height="400">
          <el-table-column type="index" width="50" align="center" />
          <el-table-column v-if="transferColumns[0].visible" :label="$t('common.fields.workOrderNumber')" min-width="120">
            <template #default="scope">
              <el-link type="primary" :underline="false" @click="openWorkOrderDialog(scope.row)">
                {{ scope.row.workOrderNo || $t('wms.auto.selectWorkOrderNumber_239cf3') }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column v-if="transferColumns[1].visible" :label="$t('common.fields.materialCode')" min-width="150">
            <template #default="scope">
              <el-link type="primary" :underline="false" @click="openItemDialog(scope.row)">
                {{ scope.row.itemCode || $t('wms.auto.selectMaterials_384f68') }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column v-if="transferColumns[2].visible" :label="$t('common.fields.materialName')" prop="itemName" show-overflow-tooltip />
          <el-table-column v-if="transferColumns[3].visible" :label="$t('common.fields.batchNumber')" min-width="140">
            <template #default="scope">
              <el-input v-model.trim="scope.row.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable />
            </template>
          </el-table-column>
          <el-table-column v-if="transferColumns[4].visible" :label="$t('common.fields.sourceLocationInformation')" min-width="120">
            <template #default="scope">
              <div class="source-location-cell">
                <div>
                  <div>{{ $t('wms.common.warehouse') }} {{ scope.row.sourceWarehouseCode || '-' }}</div>
                  <div>{{ $t('wms.common.zone') }} {{ scope.row.sourceAreaCode || '-' }}</div>
                  <div>{{ $t('wms.common.location') }} {{ scope.row.sourceLocationCode || '-' }}</div>
                </div>
                <el-button link type="primary" icon="Search" @click="showSourceStorageLocationDialog(scope.row)"></el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column v-if="transferColumns[5].visible" :label="$t('wms.common.stockId')" align="center" prop="specialInventoryFlag" min-width="100">
            <template #default="scope">
              <el-select v-model="scope.row.specialInventoryFlag" :placeholder="$t('common.label.select')" filterable clearable>
                <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.value + ' ' + dict.label" :value="dict.value" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column v-if="transferColumns[6].visible" :label="$t('common.fields.businessPartner')" align="center" min-width="180">
            <template #default="scope">
              <BusinessPartnerInput v-model:business-code="scope.row.businessCode" v-model:business-name="scope.row.businessName" :special-inventory-flag="scope.row.specialInventoryFlag" :material-code="scope.row.materialCode || scope.row.itemCode" />
            </template>
          </el-table-column>

          <el-table-column v-if="transferColumns[7].visible && transferMode === 'multiple'" :label="$t('common.fields.destinationLocation')" width="220">
            <template #default="scope">
              <TableHistoryInput v-model="scope.row.targetLocationCode" :config="locationCodeConfig" :placeholder="$t('wms.common.enterTargetLocation')" @keydown.tab.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)" @keydown.enter.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)">
                <template #append>
                  <el-button icon="Search" @click="showStorageLocationDialog(scope.$index)"></el-button>
                </template>
              </TableHistoryInput>
            </template>
          </el-table-column>

          <el-table-column v-if="transferColumns[8].visible" :label="$t('wms.common.returnQuantity')" width="180">
            <template #default="scope">
              <div class="qty-with-unit-cell">
                <el-input-number v-model="scope.row.returnQuantity" :min="0" :max="parseFloat(scope.row.quantity || 0)" :precision="3" size="small" controls-position="right" @change="handleReturnPoQuantityChange(scope.row)" />
                <span v-if="scope.row.unit" class="qty-unit-text">{{ scope.row.unit }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.label.operations')" width="80" align="center">
            <template #default="scope">
              <el-button type="danger" link icon="Delete" @click="removeFromTransferList(scope.$index)"></el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="list-footer-actions">
          <el-button type="primary" circle icon="Plus" @click="addManualTransferRow" />
        </div>

        <div style="margin-top: 20px; text-align: center">
          <el-button v-hasPermi="['wms:workOrder:return']" :loading="buttonLoading1" type="primary" @click="submitTransfer('262')" :disabled="transferList.length === 0"> {{ $t('wms.auto.workOrderMaterialReturn_a809d8') }} <el-tooltip :content="$t('wms.auto.workOrderMaterialCollection_8cc684')" placement="top">
              <el-icon class="ml-1"><QuestionFilled /></el-icon>
            </el-tooltip>
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 库位选择对话框 -->
    <StorageLocationDialog ref="storageLocationDialogRef" @storage-location-select-call-back="storageLocationSelectCallBack" />
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
    <WorkOrderSelectionDialog v-model="workOrderDialog.visible" :selected-orders="[]" :show-bom-action="false" :single-select="true" @confirm="handleWorkOrderSelection" />
  </div>
</template>

<script setup name="WorkOrderReturn" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, reactive, onMounted } from 'vue';
import { listInventoryMovement } from '@/api/wms/inventoryMovement';
import { syncSapMaterialOrderNoEmptyFilter } from '@/api/wms/inventoryMovement/query';
import { InventoryMovementVO, InventoryMovementQuery, InventoryMovementForm } from '@/api/wms/inventoryMovement/types';
// 导入图标组件
import { ArrowDown, ArrowUp, ArrowRight, Bell, QuestionFilled, Switch } from '@element-plus/icons-vue';

import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import { buildWorkOrderReturnBo, buildWorkOrderReturnPayload, enrichWorkOrderReturnRow, returnWorkOrderInventory } from '@/api/wms/workOrderReturn';
import { HttpStatus } from '@/enums/RespEnum';
import { formatQty } from '@/utils/ruoyi';
import { listStorageLocation } from '@/api/wms/storageLocation';
import { HistoryConfig } from '@/types/history';
import HistoryInput from '@/components/HistoryInput/index.vue';
import TableHistoryInput from '@/components/TableHistoryInput/index.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import WorkOrderSelectionDialog from '@/views/wms/workOrder/components/WorkOrderSelectionDialog.vue';
import BusinessPartnerInput from '@/views/wms/components/BusinessPartnerInput.vue';
const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag'));

const showSearch = ref(true);
const historyExpanded = ref(true);
const transferExpanded = ref(true);
// 响应式数据
const loading = ref(false);
const tableLoading = ref(false);
const buttonLoading1 = ref(false);
const inventoryDetailList = ref<InventoryMovementVO[]>([]);
const selectedSearchItems = ref<InventoryMovementVO[]>([]);
const transferList = ref<any[]>([]);
const showAdvancedSearch = ref(false); // 控制高级搜索显示状态
const total = ref(0);
const currenIndex = ref(0);
const resultMessage = ref('');
const resultStatus = ref(false);

// 移转模式：fixed-固定库位，multiple-多库位
const transferMode = ref<'fixed' | 'multiple'>('fixed');

// 固定库位模式下的表单数据
const fixedTransferForm = ref({
  targetLocationCode: '',
  bktxt: '',
  postingDate: null as string | null
});

// 表单引用
const queryFormRef = ref<any>(null);
const fixedTransferFormRef = ref<any>(null);

const inventoryTableRef = ref(null);
const currentItemRow = ref<any | null>(null);
const currentSourceLocationRow = ref<any | null>(null);

const workOrderDialog = reactive<{
  visible: boolean;
  row: any | null;
}>({
  visible: false,
  row: null
});

const initFormData: InventoryMovementForm = {
  id: undefined,
  moveType: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchCode: undefined,
  inventoryDirection: undefined,
  relatedMoveId: undefined,
  quantity: undefined,
  unit: undefined,
  sourceDocType: undefined,
  sourceDocCode: undefined,
  warehouseCode: undefined,
  warehouseName: undefined,
  areaCode: undefined,
  areaName: undefined,
  locationCode: undefined,
  locationName: undefined,
  palletCode: undefined,
  packingCode: undefined,
  specialInventoryFlag: undefined,
  moveDate: undefined,
  businessCode: undefined,
  businessName: undefined,
  sapMaterialDocYear: undefined,
  sapMaterialOrderNo: undefined,
  sapMaterialItem: undefined,
  remark: undefined
};
const data = reactive<PageData<InventoryMovementForm, InventoryMovementQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    moveType: '261',
    itemCode: undefined,
    itemName: undefined,
    batchCode: undefined,
    inventoryDirection: undefined,
    relatedMoveId: undefined,
    quantity: undefined,
    unit: undefined,
    sourceDocType: 'WO',
    sourceDocCode: undefined,
    warehouseCode: undefined,
    warehouseName: undefined,
    areaCode: undefined,
    areaName: undefined,
    locationCode: undefined,
    locationName: undefined,
    palletCode: undefined,
    packingCode: undefined,
    specialInventoryFlag: undefined,
    moveDate: undefined,
    businessCode: undefined,
    businessName: undefined,
    sapMaterialDocYear: undefined,
    sapMaterialOrderNo: undefined,
    sapMaterialItem: undefined,
    sapMaterialOrderNoEmpty: true,
    params: {}
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const moveTypeConfig: HistoryConfig = {
  key: 'moveType',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sapMaterialOrderNoConfig: HistoryConfig = {
  key: 'sapMaterialOrderNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sapMaterialItemConfig: HistoryConfig = {
  key: 'sapMaterialItem',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sourceDocCodeConfig: HistoryConfig = {
  key: 'sourceDocCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const itemCodeConfig: HistoryConfig = {
  key: 'itemCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const locationCodeConfig: HistoryConfig = {
  key: 'locationCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const bktxtConfig: HistoryConfig = {
  key: 'bktxt',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'workOrderReturnMaterial',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.movementType'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.materialDocumentNumber'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.documentItem'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.workOrderNumber'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.quantity'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.specialStock'), visible: true, children: [] },
  { key: 9, label: translateMessage('common.fields.businessPartner'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.fields.partnerName'), visible: false, children: [] },
  { key: 11, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 12, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.locationCode'), visible: true, children: [] }
]);

const transferColumns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.workOrderNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.sourceLocationInformation'), visible: true, children: [] },
  { key: 5, label: translateMessage('wms.common.stockId'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.businessPartner'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.destinationLocation'), visible: true, children: [] },
  { key: 8, label: translateMessage('wms.common.returnQuantity'), visible: true, children: [] }
]);

const formatQtyWithUnit = (qty?: number | string | null, unit?: string) => {
  const text = formatQty(qty);
  if (!text) {
    return unit || '';
  }
  return unit ? `${text} ${unit}` : text;
};

// 禁用未来的时间
const disabledFutureDate = (time: Date) => {
  // 获取当前时间，并将毫秒设为0以确保精确到秒
  const now = new Date();
  // 加上指定秒数（默认3秒）
  now.setSeconds(now.getSeconds() + 3);
  now.setMilliseconds(0);

  // 禁止选择当前时间之后的日期
  return time.getTime() > now.getTime();
};

function formatPostingDate(postingDate?: string | null): string | undefined {
  if (!postingDate) {
    return undefined;
  }
  return postingDate.includes(' ') ? postingDate : `${postingDate} 00:00:00`;
}

// 添加一个方法用于计算库存数量
const calculateInventoryQuantity = (row) => {
  row.inventoryQuantity = ((row.returnQuantity || 0) * (row.conversionRatio || 1)).toFixed(3);
};

// 监听收货数量变化的处理方法
const handleReturnPoQuantityChange = (row) => {
  // 如果输入为空，则库存数量也设为0
  if (row.quantity === null || row.quantity === undefined || row.quantity === '') {
    row.inventoryQuantity = 0;
  } else {
    calculateInventoryQuantity(row);
  }
};

/** 切换高级搜索显示状态 */
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value;
};

/** 查询库存明细记录列表 */
const getList = async () => {
  syncSapMaterialOrderNoEmptyFilter(queryParams.value);
  loading.value = true;
  const res = await listInventoryMovement(queryParams.value);
  inventoryDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置搜索 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  // 清除表格选中状态
  inventoryTableRef.value?.clearSelection();
  handleQuery();
};

/** 搜索结果选择变化 */
const handleSelectionChange = (selection: InventoryMovementVO[]) => {
  selectedSearchItems.value = selection;
};

/** 添加选中项到移转列表 */
const addSelectedToTransferList = () => {
  if (selectedSearchItems.value.length === 0) {
    proxy.$modal.msgWarning(translateMessage('wms.common.selectRecordsToReturn'));
    return;
  }

  const newItems = selectedSearchItems.value.map((item) =>
    enrichWorkOrderReturnRow({
      ...item,
      materialCode: item.itemCode,
      materialName: item.itemName,
      currentQuantity: item.availableQuantity || 0,
      availableQuantity: item.availableQuantity,
      inspectionQuantity: item.inspectionQuantity,
      blockedQuantity: item.blockedQuantity,
      unit: item.unit,
      warehouseCode: item.warehouseCode,
      areaCode: item.areaCode,
      locationCode: item.locationCode,
      specialInventoryFlag: item.specialInventoryFlag,
      returnQuantity: item.quantity,
      inventoryQuantity: (item.quantity * (item.conversionRatio || 1)).toFixed(3),
      inventoryUnit: item.unit
    })
  );

  // 避免重复添加
  let addedCount = 0;
  newItems.forEach((newItem) => {
    const exists = transferList.value.some((item) => item.id === newItem.id);
    if (!exists) {
      transferList.value.push(newItem);
      addedCount++;
    }
  });

  proxy.$modal.msgSuccess(`${translateMessage('wms.auto.addedSuccessfully_79ef76')}${addedCount}${translateMessage('wms.auto.recordsToTransferList_d92f4b')}`);
};

/** 从移转列表中移除 */
const removeFromTransferList = (index: number) => {
  transferList.value.splice(index, 1);
};

/** 清空移转列表 */
const clearTransferList = () => {
  transferList.value = [];
  if (transferMode.value === 'fixed') {
    fixedTransferForm.value.targetLocationCode = '';
    fixedTransferForm.value.bktxt = '';
  }
};

const addManualTransferRow = () => {
  transferList.value.push({
    id: `manual_${Date.now()}_${transferList.value.length}`,
    manualAdd: true,
    sourceDocType: 'WO',
    workOrderNo: '',
    sourceDocCode: '',
    materialCode: '',
    materialName: '',
    itemName: '',
    batchCode: '',
    quantity: 0,
    returnQuantity: undefined,
    unit: '',
    specialInventoryFlag: undefined,
    businessCode: undefined,
    businessName: undefined,
    warehouseCode: undefined,
    areaCode: undefined,
    locationCode: undefined,
    sourceWarehouseCode: undefined,
    sourceAreaCode: undefined,
    sourceLocationCode: undefined,
    targetLocationCode: ''
  });
};

const openItemDialog = (row: any) => {
  currentItemRow.value = row;
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: any) => {
  const row = currentItemRow.value;
  if (!row || !record) {
    return;
  }
  row.materialCode = record.item || '';
  row.itemCode = record.item || '';
  row.materialName = record.itemDesc || '';
  row.itemName = record.itemDesc || '';
  row.unit = record.unit || row.unit;
  row.inventoryUnit = record.unit || row.inventoryUnit || row.unit;
  row.batchCode = '';
  row.quantity = 0;
  row.returnQuantity = undefined;
  row.inventoryQuantity = 0;
  row.availableQuantity = 0;
  row.specialInventoryFlag = undefined;
  row.businessCode = undefined;
  row.businessName = undefined;
  row.warehouseCode = undefined;
  row.areaCode = undefined;
  row.locationCode = undefined;
  row.sourceWarehouseCode = undefined;
  row.sourceAreaCode = undefined;
  row.sourceLocationCode = undefined;
  currentItemRow.value = null;
};

const openWorkOrderDialog = (row: any) => {
  workOrderDialog.row = row;
  workOrderDialog.visible = true;
};

const handleWorkOrderSelection = (orders: any[]) => {
  const selected = orders?.[0];
  const row = workOrderDialog.row;
  if (row && selected) {
    row.workOrderNo = selected.workOrderNo;
    row.sourceDocType = 'WO';
    row.sourceDocCode = selected.workOrderNo;
  }
  workOrderDialog.visible = false;
};

const locationCodeKeyDownTab = async (locationCode: any) => {
  if (locationCode) {
    const res = await listStorageLocation({
      pageNum: 1,
      pageSize: 10,
      locationCode: locationCode
    });
    resultMessage.value = '';
    if ((res.rows || []).length == 0) {
      resultMessage.value = `库位${locationCode}不存在`;
      resultStatus.value = false;
    }
  }
};

/** 显示库位选择对话框 */
const showStorageLocationDialog = (index: number) => {
  currentSourceLocationRow.value = null;
  storageLocationDialogRef.value.openDialog();
  storageLocationDialogRef.value.handleQuery();
  currenIndex.value = index;
};

const showSourceStorageLocationDialog = (row: any) => {
  currentSourceLocationRow.value = row;
  storageLocationDialogRef.value.openDialog();
  storageLocationDialogRef.value.handleQuery();
};

/** 处理移转模式切换 */
const handleTransferModeChange = (mode: 'fixed' | 'multiple') => {
  if (mode === 'fixed') {
    transferList.value.forEach((item) => {
      item.targetLocationCode = '';
    });
  } else {
    fixedTransferForm.value.targetLocationCode = '';
  }
};

/** 库位选择回调 */
const storageLocationSelectCallBack = (record: any) => {
  if (currentSourceLocationRow.value) {
    const row = currentSourceLocationRow.value;
    row.warehouseCode = record.warehouseCode;
    row.areaCode = record.areaCode;
    row.locationCode = record.locationCode;
    row.sourceWarehouseCode = record.warehouseCode;
    row.sourceAreaCode = record.areaCode;
    row.sourceLocationCode = record.locationCode;
    currentSourceLocationRow.value = null;
    return;
  }
  if (transferMode.value === 'fixed') {
    // 固定库位模式，设置统一的目标库位
    fixedTransferForm.value.targetLocationCode = record.locationCode;
  } else {
    // 多库位模式，设置对应行的目标库位
    if (currenIndex.value >= 0 && currenIndex.value < transferList.value.length) {
      const currentItem = transferList.value[currenIndex.value];
      currentItem.targetLocationCode = record.locationCode;
    }
  }
};

/** 提交移转 */
const submitTransfer = async (moveType: string) => {
  const validTransfers = transferList.value.filter((item) => item.returnQuantity > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (validTransfers.length === 0) {
    resultMessage.value = '没有有效的移转记录';
    resultStatus.value = false;
    return;
  }
  const missingWorkOrderItems = validTransfers.filter((item) => !String(item.workOrderNo || item.sourceDocCode || '').trim());
  if (missingWorkOrderItems.length > 0) {
    resultMessage.value = '请填写所有退料行的工单号';
    resultStatus.value = false;
    return;
  }
  const missingLocationItems = validTransfers.filter((item) => !item.locationCode);
  if (missingLocationItems.length > 0) {
    resultMessage.value = '请为所有退料行选择源库存明细';
    resultStatus.value = false;
    return;
  }

  if (transferMode.value === 'fixed') {
    validTransfers.forEach((item) => {
      item.targetLocationCode = fixedTransferForm.value.targetLocationCode ? fixedTransferForm.value.targetLocationCode : item.locationCode;
    });
  } else {
    const invalidItems = validTransfers.filter((item) => !item.targetLocationCode);
    if (invalidItems.length > 0) {
      resultMessage.value = '请填写所有移转记录的目标库位';
      resultStatus.value = false;
      return;
    }
  }

  const overQuantityItems = validTransfers.filter((item) => item.returnQuantity > item.quantity);
  if (overQuantityItems.length > 0) {
    resultMessage.value = '退货数量不能超过当前可用数量';
    resultStatus.value = false;
    return;
  }
  if (moveType === '262') {
    buttonLoading1.value = true;
  }

  try {
    const transferRequests = validTransfers.map((item) => buildWorkOrderReturnBo(item, { moveType }));

    const res: any = await returnWorkOrderInventory(
      buildWorkOrderReturnPayload(transferRequests, {
        returnType: 1,
        bktxt: fixedTransferForm.value.bktxt,
        postingDate: formatPostingDate(fixedTransferForm.value.postingDate)
      })
    );

    if (res.code !== HttpStatus.SUCCESS) {
      resultMessage.value = res.msg;
      resultStatus.value = false;
      return;
    }
    resultMessage.value = res.msg || `成功移转${validTransfers.length}条记录`;
    resultStatus.value = true;
    transferList.value = [];
    fixedTransferForm.value.targetLocationCode = '';
    fixedTransferForm.value.bktxt = '';
    fixedTransferForm.value.postingDate = null;
    handleQuery();
  } catch (error: any) {
    loading.value = false;
    resultMessage.value = error.message || '移转失败';
    resultStatus.value = false;
  } finally {
    buttonLoading1.value = false;
  }
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.work-order-return-page {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.history-card {
  flex: 0 0 auto;
}

.history-card :deep(.el-card__header) {
  padding: 10px 16px;
}

.history-card :deep(.el-card__body) {
  padding: 0;
}

.history-card.is-history-collapsed :deep(.el-card__body) {
  display: none;
}

.history-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.history-header-left {
  display: flex;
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

.history-card-body {
  padding: 12px 16px 16px;
}

.search-result {
  overflow: auto;
}

.add-transfer-bar {
  text-align: center;
  padding: 4px 0;
}

.transfer-main-card {
  flex: 1 1 auto;
}

.transfer-main-card.is-transfer-collapsed :deep(.el-card__body) {
  display: none;
}

.transfer-card-body {
  padding: 12px 16px 16px;
}

.transfer-main-card :deep(.el-card__header) {
  padding: 10px 16px;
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

.source-location-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.list-footer-actions {
  display: flex;
  justify-content: center;
  padding-top: 4px;
}

.qty-with-unit-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qty-unit-text {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  white-space: nowrap;
}

/* 响应式调整 - 在小屏幕上的显示 */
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
