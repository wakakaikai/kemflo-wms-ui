<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover" class="inventory-detail-search-header-card">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto" class="inventory-detail-search-form">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.materialCode')" prop="itemCodeStr">
                  <HistoryInput v-model="queryParams.itemCodeStr" :config="itemCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery">
                    <template #append>
                      <el-button icon="CopyDocument" :title="$t('wms.common.enterMultipleMaterialCodes')" @click="openBatchInputDialog" />
                    </template>
                  </HistoryInput>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.specialStockIndicator')" prop="specialInventoryFlag">
                  <el-select v-model="queryParams.specialInventoryFlag" :placeholder="$t('common.message.choose', { field: $t('common.fields.specialStockIndicator') })" filterable clearable style="width: 100%">
                    <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.value + ' - ' + dict.label" :value="dict.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
                  <HistoryInput v-model="queryParams.businessCode" :config="businessCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
                  <HistoryInput v-model="queryParams.batchCode" :config="batchCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
                  <HistoryInput v-model="queryParams.warehouseCode" :config="warehouseCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
                  <HistoryInput v-model="queryParams.locationCode" :config="locationCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item class="search-actions">
                  <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
                  <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:inventoryDetail:add']"> {{ $t('common.action.add') }}</el-button>
          </el-col>
          <!--          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:inventoryDetail:edit']">修改 </el-button>
          </el-col>-->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:inventoryDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:inventoryDetail:import']" type="info" plain icon="Upload" @click="handleImport">{{ $t('common.action.import') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:inventoryDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table ref="inventoryTableRef" v-loading="loading" :data="inventoryDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" align="left" prop="itemCode" fixed="left">
          <template #header>
            <InventorySortHeader :label="$t('common.fields.materialCode')" v-bind="getSortState('itemCode')" @toggle="toggleSort('itemCode')" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.materialName')" align="left" prop="itemName" fixed="left" show-overflow-tooltip />
        <el-table-column v-if="columns[2].visible" align="center" prop="batchCode" fixed="left">
          <template #header>
            <InventorySortHeader :label="$t('common.fields.batchNumber')" v-bind="getSortState('batchCode')" @toggle="toggleSort('batchCode')" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.unrestrictedQuantity')" align="center" prop="availableQuantity" fixed="left" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.inspectionQuantity')" align="center" prop="inspectionQuantity" fixed="left" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.blockedQuantity')" align="center" prop="blockedQuantity" fixed="left" />
        <el-table-column v-if="columns[6].visible" :label="$t('wms.auto.quantityInTransit_151796')" align="center" prop="transitQuantity" fixed="left" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[8].visible" :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.fields.partnerName')" align="center" prop="businessName" show-overflow-tooltip />
        <el-table-column v-if="columns[10].visible" :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[11].visible" align="center" prop="warehouseCode">
          <template #header>
            <InventorySortHeader :label="$t('common.fields.warehouseCode')" v-bind="getSortState('warehouseCode')" @toggle="toggleSort('warehouseCode')" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[12].visible" :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column v-if="columns[13].visible" align="center" prop="locationCode">
          <template #header>
            <InventorySortHeader :label="$t('common.fields.locationCode')" v-bind="getSortState('locationCode')" @toggle="toggleSort('locationCode')" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[14].visible" :label="$t('wms.auto.inspectionLotNumber_da2037')" align="center" prop="inspectionNo" />
        <el-table-column v-if="columns[15].visible" :label="$t('common.fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[16].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[17].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.label.updatedAt')" align="center" prop="updateTime" />
        <el-table-column v-if="columns[19].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width" fixed="right" min-width="150">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:inventoryDetail:edit']">{{ $t('common.action.edit') }}</el-button>
            </el-tooltip>
            <el-tooltip :content="$t('wms.auto.wmsInventoryShortage_fd499f')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleSubtract(scope.row)" v-hasPermi="['wms:inventoryDetail:subtract']"> {{ $t('wms.auto.wmsInventoryShortage_fd499f') }}</el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:inventoryDetail:remove']">{{ $t('common.action.delete') }}</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 添加或修改库存明细记录对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="inventoryDetailFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable>
            <template #append>
              <el-button icon="Search" @click="showItemDialog()"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockType')" prop="inventoryType">
          <el-select v-model="form.inventoryType" :placeholder="$t('common.message.choose', { field: $t('common.fields.stockType') })" style="width: 100%">
            <el-option v-for="dict in wms_inventory_type" :key="dict.value"  :label="dict.value + ' - ' + dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="quantity">
          <el-input-number v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" :precision="3" style="width: 100%" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.specialStockIndicator')" prop="specialInventoryFlag">
          <el-select v-model="form.specialInventoryFlag" :placeholder="$t('common.message.choose', { field: $t('common.fields.specialStockIndicator') })" filterable clearable @change="handleSpecialInventoryFlagChange">
            <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!isSubcontractSpecialInventory(form.specialInventoryFlag)" :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable>
            <template #append>
              <el-button icon="Search" @click="showStorageLocationDialog()"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('wms.auto.batchCode_0190e5')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('wms.auto.pleaseEnterTheBatch_ba88ef')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
          <BusinessPartnerInput v-model:business-code="form.businessCode" v-model:business-name="form.businessName" :special-inventory-flag="form.specialInventoryFlag" :material-code="form.itemCode" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.partnerName')" prop="businessName">
          <el-input v-model="form.businessName" :placeholder="$t('common.message.enter', { field: $t('common.fields.partnerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 盘亏存明细记录对话框 -->
    <el-dialog :title="subtractInventoryDialog.title" v-model="subtractInventoryDialog.visible" width="800px" append-to-body>
      <el-form ref="inventoryDetailFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.materialCode')">
          <el-input v-model="form.itemCode" readonly />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialName')">
          <el-input v-model="form.itemName" readonly />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.batchCode_0190e5')">
          <el-input v-model="form.batchCode" :placeholder="$t('wms.auto.pleaseEnterTheBatch_ba88ef')" readonly />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" readonly />
        </el-form-item>
        <el-form-item :label="$t('wms.common.stockQuantity')">
          <el-row :gutter="20">
            <el-col :sm="24" :md="8" :lg="8">
              <el-card class="box-card" shadow="never">
                <div class="card-content">
                  <div class="card-label card-value-available">{{ $t('wms.auto.unrestricted_901767') }}</div>
                  <div class="card-value">{{ form.availableQuantity || 0 }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :sm="24" :md="8" :lg="8">
              <el-card class="box-card" shadow="never">
                <div class="card-content">
                  <div class="card-label card-value-inspection">{{ $t('wms.inventoryDetail.qualityInspection') }}</div>
                  <div class="card-value">{{ form.inspectionQuantity || 0 }}</div>
                </div>
              </el-card>
            </el-col>
            <el-col :sm="24" :md="8" :lg="8">
              <el-card class="box-card" shadow="never">
                <div class="card-content">
                  <div class="card-label card-value-blocked">{{ $t('wms.auto.freeze_2db8b3') }}</div>
                  <div class="card-value">{{ form.blockedQuantity || 0 }}</div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockType')" prop="inventoryType">
          <el-select v-model="form.inventoryType" :placeholder="$t('common.message.choose', { field: $t('common.fields.stockType') })" style="width: 100%">
            <el-option v-for="dict in wms_inventory_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('wms.auto.inventoryShortageQuantity_07e4e9')" prop="quantity">
          <el-input-number v-model="form.quantity" :placeholder="$t('wms.auto.pleaseEnterTheInventory_b6dbad')" :precision="3" style="width: 100%" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="subtractInventoryDialog.visible = false">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitSubtractForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog v-model="upload.open" :title="upload.title" width="400px" append-to-body>
      <el-upload ref="uploadRef" :limit="1" accept=".xlsx, .xls" :headers="upload.headers" :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading" :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <el-icon class="el-icon--upload">
          <i-ep-upload-filled />
        </el-icon>
        <div class="el-upload__text">{{ $t('common.label.dropAFileHereOr') }}<em>{{ $t('common.label.clickToUpload') }}</em></div>
        <template #tip>
          <div class="text-center el-upload__tip">
            <span>{{ $t('common.label.onlyXlsAndXlsxFilesAreSupported') }}</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">{{ $t('common.label.downloadTemplate') }}</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="upload.open = false">{{ $t('common.action.cancel') }}</el-button>
          <el-button type="primary" :loading="upload.isUploading" @click="submitFileForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 库位选择对话框 -->
    <StorageLocationDialog ref="storageLocationDialogRef" @storage-location-select-call-back="storageLocationSelectCallBack" />
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
    <!-- 物料编码批量输入对话框 -->
    <BatchInputDialog ref="batchInputDialogRef" v-model="batchInputDialogVisible" :title="$t('wms.common.enterMultipleMaterialCodes')" :placeholder="$t('wms.common.enterMaterialCodesOrPasteMultipleLines')" @confirm="handleBatchInputConfirm" />
  </div>
</template>

<script setup name="InventoryDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { addInventoryDetail, delInventoryDetail, getInventoryDetail, listInventoryDetail, subtractInventoryDetail, updateInventoryDetail } from '@/api/wms/inventoryDetail';
import { InventoryDetailForm, InventoryDetailQuery, InventoryDetailVO } from '@/api/wms/inventoryDetail/types';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import BusinessPartnerInput from '@/views/wms/components/BusinessPartnerInput.vue';

import { ref } from 'vue';
import { globalHeaders } from '@/utils/request';
import HistoryInput from '@/components/HistoryInput/index.vue';
import BatchInputDialog from '@/components/BatchInputDialog/index.vue';
import { HistoryConfig } from '@/types/history';
import InventorySortHeader from '@/views/wms/components/InventorySortHeader.vue';
import { applyInventorySortToQuery, createDefaultInventorySortRules, getInventorySortState, toggleInventorySort, type InventorySortKey, type InventorySortRule } from '@/views/wms/components/inventorySort';

const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag, wms_inventory_type } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag', 'wms_inventory_type'));

const sortRules = ref<InventorySortRule[]>(createDefaultInventorySortRules());
const getSortState = (key: InventorySortKey) => getInventorySortState(sortRules.value, key);
const toggleSort = (key: InventorySortKey) => {
  sortRules.value = toggleInventorySort(sortRules.value, key);
};

// 监听路由参数变化，从库存差异页面跳转时自动刷新
watch(
  () => route.query,
  (newQuery) => {
    if (newQuery.itemCode || newQuery.warehouseCode) {
      handleQuery();
    }
  }
);

const inventoryDetailList = ref<InventoryDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const inventoryTableRef = ref<ElTableInstance>();
const inventoryDetailFormRef = ref<ElFormInstance>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();
const batchInputDialogVisible = ref(false);
const batchInputDialogRef = ref<InstanceType<typeof BatchInputDialog>>();

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.unrestrictedQuantity'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.inspectionQuantity'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.blockedQuantity'), visible: true, children: [] },
  { key: 6, label: translateMessage('wms.auto.quantityInTransit_151796'), visible: false, children: [] },
  { key: 7, label: translateMessage('common.fields.specialStock'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.businessPartner'), visible: false, children: [] },
  { key: 9, label: translateMessage('common.fields.partnerName'), visible: false, children: [] },
  { key: 10, label: translateMessage('common.fields.unit'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 12, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.locationCode'), visible: true, children: [] },
  { key: 14, label: translateMessage('wms.auto.inspectionLotNumber_da2037'), visible: false, children: [] },
  { key: 15, label: translateMessage('common.label.createdAt'), visible: false, children: [] },
  { key: 16, label: translateMessage('common.fields.createdBy'), visible: false, children: [] },
  { key: 17, label: translateMessage('common.label.updatedAt'), visible: false, children: [] },
  { key: 18, label: translateMessage('common.fields.updatedBy'), visible: false, children: [] },
  { key: 19, label: translateMessage('common.fields.remark'), visible: false, children: [] }
]);

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const subtractInventoryDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

// 单个移库对话框状态
const transferDialog = reactive({
  visible: false
});

const initFormData: InventoryDetailForm = {
  id: undefined,
  itemType: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchCode: undefined,
  availableQuantity: undefined,
  inspectionQuantity: undefined,
  blockedQuantity: undefined,
  unit: 'PCS',
  inventoryType: 'N',
  inventoryStatus: undefined,
  stockInStatus: undefined,
  warehouseCode: undefined,
  warehouseName: undefined,
  areaCode: undefined,
  areaName: undefined,
  locationCode: undefined,
  locationName: undefined,
  palletCode: undefined,
  businessCode: undefined,
  businessName: undefined,
  receiptDate: undefined,
  sapMaterialDocYear: undefined,
  sapMaterialOrderNo: undefined,
  sapMaterialItem: undefined,
  remark: undefined
};

const isSubcontractSpecialInventory = (flag?: string) => String(flag ?? '').toUpperCase() === 'O';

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
    inventoryType: undefined,
    warehouseCode: undefined,
    warehouseName: undefined,
    areaCode: undefined,
    areaName: undefined,
    locationCode: undefined,
    locationName: undefined,
    palletCode: undefined,
    businessCode: undefined,
    businessName: undefined,
    receiptDate: undefined,
    sapMaterialDocYear: undefined,
    sapMaterialOrderNo: undefined,
    sapMaterialItem: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialOrDeviceCode') }],
    itemName: [{ required: true, message: requiredFieldMessage('materialOrDeviceName'), trigger: 'blur' }],
    locationCode: [
      {
        validator: (_rule, value, callback) => {
          if (isSubcontractSpecialInventory(data.form.specialInventoryFlag)) {
            callback();
            return;
          }
          if (!value) {
            callback(new Error(translateMessage('wms.auto.pleaseEnterTheStorage_f96706')));
            return;
          }
          callback();
        },
        trigger: 'blur'
      }
    ],
    businessCode: [
      {
        validator: (_rule, value, callback) => {
          if (isSubcontractSpecialInventory(data.form.specialInventoryFlag) && !value) {
            callback(new Error(translateMessage('wms.auto.pleaseEnterTheBusiness_ee592c')));
            return;
          }
          callback();
        },
        trigger: 'blur'
      }
    ],
    inventoryType: [{ required: true, message: requiredFieldMessage('stockType', 'choose'), trigger: 'blur' }],
    quantity: [{ required: true, message: validationMessage('common.validation.enterOutboundQuantity'), trigger: 'blur' }]
  }
});
/*** 导入参数 */
const upload = reactive<ImportOption>({
  // 是否显示弹出层（用户导入）
  open: false,
  // 弹出层标题（用户导入）
  title: '',
  // 是否禁用上传
  isUploading: false,
  // 是否更新已经存在的用户数据
  updateSupport: 0,
  // 设置上传的请求头部
  headers: globalHeaders(),
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + '/wms/inventoryDetail/importData'
});
const { queryParams, form, rules } = toRefs(data);

const handleSpecialInventoryFlagChange = () => {
  if (!isSubcontractSpecialInventory(form.value.specialInventoryFlag)) {
    return;
  }
  form.value.locationCode = undefined;
  form.value.warehouseCode = undefined;
  form.value.areaCode = undefined;
  inventoryDetailFormRef.value?.clearValidate('locationCode');
};

const uploadRef = ref<ElUploadInstance>();

// 搜索历史记录配置
const itemCodeConfig: HistoryConfig = {
  key: 'itemCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryDetail',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const businessCodeConfig: HistoryConfig = {
  key: 'businessCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryDetail',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const batchCodeConfig: HistoryConfig = {
  key: 'batchCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryDetail',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const warehouseCodeConfig: HistoryConfig = {
  key: 'warehouseCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryDetail',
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
  page: 'inventoryDetail',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

/** 查询库存明细记录列表 */
const getList = async () => {
  loading.value = true;
  // 从路由参数接收物料编码和仓别（从库存差异页面跳转）
  const routeItemCode = route.query.itemCode as string | undefined;
  const routeWarehouseCode = route.query.warehouseCode as string | undefined;
  if (routeItemCode) queryParams.value.itemCodeStr = routeItemCode;
  if (routeWarehouseCode) queryParams.value.warehouseCode = routeWarehouseCode;
  queryParams.value.itemCode = undefined;
  queryParams.value.itemCodeList = String(queryParams.value.itemCodeStr || '').trim()
    ? String(queryParams.value.itemCodeStr || '')
        .trim()
        .split(/[,;，；\s]+/)
        .filter(Boolean)
    : [];
  applyInventorySortToQuery(queryParams.value, sortRules.value);
  const res = await listInventoryDetail(queryParams.value);
  inventoryDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  inventoryDetailFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  // 从输入框内容解析物料编码列表（支持手动输入单个/多个，或批量录入回填）
  const str = String(queryParams.value.itemCodeStr || '').trim();
  queryParams.value.itemCodeList = str ? str.split(/[,;，；\s]+/).filter(Boolean) : [];
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  // 清空批量录入的物料编码
  queryParams.value.itemCodeStr = undefined;
  queryParams.value.itemCodeList = [];
  sortRules.value = createDefaultInventorySortRules();
  batchInputDialogRef.value?.resetInput();
  handleQuery();
};

// 打开批量录入物料编码弹框
const openBatchInputDialog = () => {
  batchInputDialogVisible.value = true;
};

// 弹框确定的回调
const handleBatchInputConfirm = (values: string[]) => {
  // 将批量输入的值回填到输入框，查询时统一解析
  queryParams.value.itemCodeStr = values.join(',');
  handleQuery(); // 执行查询
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: InventoryDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加库存记录';
};

/** 盘亏按钮操作 */
const handleSubtract = async (row?: InventoryDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getInventoryDetail(_id);
  Object.assign(form.value, res.data);
  subtractInventoryDialog.visible = true;
  subtractInventoryDialog.title = '盘亏WMS库存记录';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: InventoryDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getInventoryDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改库存明细记录';
};

/** 提交按钮 */
const submitForm = () => {
  switch (form.value.inventoryType) {
    case 'N':
      form.value.availableQuantity = form.value.quantity || null;
      break;
    case 'X':
      form.value.inspectionQuantity = form.value.quantity || null;
      break;
    case 'S':
      form.value.blockedQuantity = form.value.quantity || null;
      break;
    default:
  }
  inventoryDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      form.value.itemType = 1;
      if (form.value.id) {
        await updateInventoryDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addInventoryDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 盘亏提交按钮 */
const submitSubtractForm = () => {
  // 验证盘亏数量不能超过库存数量
  let currentQuantity = 0;
  switch (form.value.inventoryType) {
    case 'N':
      currentQuantity = form.value.availableQuantity || 0;
      break;
    case 'X':
      currentQuantity = form.value.inspectionQuantity || 0;
      break;
    case 'S':
      currentQuantity = form.value.blockedQuantity || 0;
      break;
    default:
  }

  if (form.value.quantity > currentQuantity) {
    proxy?.$modal.msgError(translateMessage('common.message.inventoryLossExceedsStock', { qty: currentQuantity }));
    return;
  }

  switch (form.value.inventoryType) {
    case 'N':
      form.value.availableQuantity = form.value.quantity || null;
      break;
    case 'X':
      form.value.inspectionQuantity = form.value.quantity || null;
      break;
    case 'S':
      form.value.blockedQuantity = form.value.quantity || null;
      break;
    default:
  }
  inventoryDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await subtractInventoryDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      subtractInventoryDialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: InventoryDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('stockDetail', _ids)).finally(() => (loading.value = false));
  await delInventoryDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/inventoryDetail/export',
    {
      ...queryParams.value
    },
    `inventoryDetail_${getExportTimestamp()}.xlsx`
  );
};

/** 显示物料选择对话框 */
const showItemDialog = () => {
  itemDialogRef.value.openDialog();
  itemDialogRef.value.handleQuery();
};

const itemSelectCallBack = (record: any) => {
  form.value.itemCode = record.item;
  form.value.itemName = record.itemDesc;
  form.value.unit = record.unit;
};

/** 显示库位选择对话框 */
const showStorageLocationDialog = () => {
  storageLocationDialogRef.value.openDialog();
  storageLocationDialogRef.value.handleQuery();
};

/** 库位选择回调 */
const storageLocationSelectCallBack = (record: any) => {
  form.value.warehouseCode = record.warehouseCode;
  form.value.areaCode = record.areaCode;
  form.value.locationCode = record.locationCode;
};

/** 导入按钮操作 */
const handleImport = () => {
  upload.title = '导入';
  upload.open = true;
};
/** 下载模板操作 */
const importTemplate = () => {
  proxy?.download('wms/inventoryDetail/importTemplate', {}, `inventoryDetail_template_${getExportTimestamp()}.xlsx`);
};
/**文件上传中处理 */
const handleFileUploadProgress = () => {
  upload.isUploading = true;
};
/** 文件上传成功处理 */
const handleFileSuccess = (response: any, file: UploadFile) => {
  upload.open = false;
  upload.isUploading = false;
  uploadRef.value?.handleRemove(file);
  ElMessageBox.alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + '</div>', translateMessage('common.label.importResult'), {
    dangerouslyUseHTMLString: true
  });
  getList();
};

/** 提交上传文件 */
function submitFileForm() {
  upload.isUploading = true;
  uploadRef.value?.submit();
}

onMounted(() => {
  getList();
});
</script>
<style lang="scss" scoped>
/* 历史下拉不被搜索卡片裁剪 */
.inventory-detail-search-header-card,
.inventory-detail-search-header-card :deep(.el-card__body) {
  overflow: visible;
}

.inventory-detail-search-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.inventory-detail-search-form :deep(.el-form-item__content) {
  flex: 1;
}

.inventory-detail-search-form .search-actions :deep(.el-form-item__content) {
  flex-wrap: wrap;
}

.box-card {
  height: 100%;
  width: 100%;
}

.card-content {
  text-align: center;
  padding: 10px;
  min-width: 120px;
}

.card-label {
  font-size: 18px;
  color: #909399;
  margin-bottom: 5px;
}

.card-value {
  font-size: 16px;
  font-weight: bold;
}

.card-value-available {
  color: #67c23a; /* 绿色 - 非限制库存 */
}

.card-value-inspection {
  color: #e6a23c; /* 橙色 - 质检库存 */
}

.card-value-blocked {
  color: #f56c6c; /* 红色 - 冻结库存 */
}
</style>
