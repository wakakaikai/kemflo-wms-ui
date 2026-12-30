<template>
  <div class="p-2 packing-transfer-page">
    <el-card shadow="never" class="history-card" :class="{ 'is-history-collapsed': !historyExpanded }">
      <template #header>
        <div class="history-card-header">
          <div class="history-header-left" @click="historyExpanded = !historyExpanded">
            <el-icon class="history-collapse-icon" :class="{ 'is-expanded': historyExpanded }">
              <ArrowRight />
            </el-icon>
            <span class="history-header-title">{{ $t('common.entity.palletStockDetail') }}</span>
          </div>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </div>
      </template>

      <div v-show="historyExpanded" class="history-card-body">
        <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
          <!-- 默认显示的搜索项 -->
          <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
            <HistoryInput v-model="queryParams.palletCode" :config="palletCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('wms.common.materialIdentificationCard')" prop="materialSn">
            <HistoryInput v-model="queryParams.materialSn" :config="materialSnConfig" :placeholder="$t('wms.auto.pleaseEnterTheMaterial_f283e6')" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery" :loading="loading">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>

        <!-- 搜索结果列表 -->
        <div class="search-result">
          <el-table ref="inventoryTableRef" :data="palletInventoryList" height="300" border v-loading="loading" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column v-if="columns[0].visible" :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" fixed="left" min-width="150" />
            <el-table-column v-if="columns[1].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" fixed="left" />
            <el-table-column v-if="columns[2].visible" :label="$t('wms.common.materialIdentificationCard')" align="center" prop="materialSn" fixed="left" min-width="120" />
            <el-table-column v-if="columns[3].visible" :label="$t('common.fields.materialCode')" align="left" prop="itemCode" fixed="left" min-width="160" />
            <el-table-column v-if="columns[4].visible" :label="$t('common.fields.materialName')" align="left" prop="itemName" max-width="150" fixed="left" show-overflow-tooltip />
            <el-table-column v-if="columns[5].visible" :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" min-width="110" fixed="left" />
            <el-table-column v-if="columns[6].visible" :label="$t('common.fields.unrestrictedQuantity')" align="center" prop="availableQuantity" fixed="left" min-width="90" />
            <el-table-column v-if="columns[7].visible" :label="$t('common.fields.inspectionQuantity')" align="center" prop="inspectionQuantity" fixed="left" />
            <el-table-column v-if="columns[8].visible" :label="$t('common.fields.blockedQuantity')" align="center" prop="blockedQuantity" fixed="left" />
            <el-table-column v-if="columns[9].visible" :label="$t('wms.auto.quantityInTransit_151796')" align="center" prop="transitQuantity" fixed="left" />
            <el-table-column v-if="columns[10].visible" :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag">
              <template #default="scope">
                <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
              </template>
            </el-table-column>
            <el-table-column v-if="columns[11].visible" :label="$t('common.fields.unit')" align="center" prop="unit" />
            <el-table-column v-if="columns[12].visible" :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
            <el-table-column v-if="columns[13].visible" :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
            <el-table-column v-if="columns[14].visible" :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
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
            <span class="header-title">{{ $t('wms.auto.pendingTransferList_bb6806') }}</span>
          </div>
          <div class="header-actions" @click.stop>
            <el-radio-group v-model="transferMode" @change="handleTransferModeChange">
              <el-radio-button label="fixed">{{ $t('wms.common.fixedLocation') }}</el-radio-button>
              <el-radio-button label="multiple">{{ $t('wms.common.multipleLocations') }}</el-radio-button>
            </el-radio-group>
            <el-button type="danger" @click="clearTransferList" :disabled="transferList.length === 0">{{ $t('wms.common.clearList') }}</el-button>
          </div>
        </div>
      </template>

      <div v-show="transferExpanded" class="transfer-card-body">
        <!-- 固定库位模式下的统一目标库位输入 -->
        <div style="padding: 10px; background-color: #f5f7fa; border-radius: 4px">
          <el-form :model="fixedTransferForm" ref="fixedTransferFormRef" label-width="auto" :inline="true">
            <el-row :gutter="20">
              <el-col :sm="24" :md="8" :lg="8" v-if="transferMode === 'fixed'">
                <el-form-item :label="$t('common.fields.destinationLocation')" prop="targetLocationCode" :rules="[{ required: true, message: $t('wms.common.enterTargetLocation'), trigger: 'blur' }]">
                  <HistoryInput
                    v-model.trim="fixedTransferForm.targetLocationCode"
                    :config="locationCodeConfig"
                    :placeholder="$t('wms.common.enterTargetLocation')"
                    @keydown.tab.prevent="locationCodeKeyDownTab(fixedTransferForm.targetLocationCode)"
                    @keydown.enter.prevent="locationCodeKeyDownTab(fixedTransferForm.targetLocationCode)"
                  >
                    <template #append>
                      <el-button icon="Search" @click="showStorageLocationDialog(-1)"></el-button>
                    </template>
                  </HistoryInput>
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="8" :lg="8">
                <el-form-item :label="$t('wms.common.materialDocument')">
                  <HistoryInput v-model="fixedTransferForm.mtsnr" :config="mtsnrConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.materialDocument') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="7" :lg="7">
                <el-form-item :label="$t('wms.common.documentHeaderText')">
                  <HistoryInput v-model="fixedTransferForm.bktxt" :config="bktxtConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.documentHeaderText') })" />
                </el-form-item>
              </el-col>
              <el-col :sm="24" :md="1" :lg="1" class="transfer-more-toggle-col">
                <el-form-item label-width="0">
                  <el-button link type="primary" @click="showTransferMore = !showTransferMore">
                    <el-icon class="el-icon--right">
                      <ArrowDown v-if="!showTransferMore" />
                      <ArrowUp v-else />
                    </el-icon>
                  </el-button>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-show="showTransferMore" :gutter="20" class="transfer-form-more">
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
            <el-table-column :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" />
            <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
            <el-table-column :label="$t('common.fields.materialCode')" prop="itemCode" />
            <el-table-column :label="$t('common.fields.materialName')" prop="itemName" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.batchNumber')" prop="batchCode" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.sourceLocationInformation')" min-width="120">
              <template #default="scope">
                <div>
                  <div>{{ $t('wms.common.warehouse') }} {{ scope.row.sourceWarehouseCode }}</div>
                  <div>{{ $t('wms.common.zone') }} {{ scope.row.sourceAreaCode }}</div>
                  <div>{{ $t('wms.common.location') }} {{ scope.row.sourceLocationCode }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.quantity')" min-width="160">
              <template #default="scope">
                <div>
                  <div>{{ $t('wms.common.unrestrictedQuantity') }} {{ scope.row.availableQuantity }}</div>
                  <div>{{ $t('wms.common.quantityUnderInspection') }} {{ scope.row.inspectionQuantity }}</div>
                  <div>{{ $t('wms.common.blockedQuantity') }} {{ scope.row.blockedQuantity }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.unit')" prop="unit" align="center" />
            <el-table-column :label="$t('wms.common.stockId')" align="center" prop="specialInventoryFlag" min-width="100">
              <template #default="scope">
                <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('wms.auto.businessPartnerCode_127226')" align="center" min-width="130">
              <template #default="scope">
                <el-input v-model="scope.row.supplierCode" :placeholder="$t('wms.common.supplierConsignmentCode')" v-if="scope.row.specialInventoryFlag == 'K'" />
                <el-input v-model="scope.row.customerCode" :placeholder="$t('wms.common.customerConsignmentCode')" v-else-if="scope.row.specialInventoryFlag == 'W'" />
                <span v-else-if="scope.row.specialInventoryFlag == 'E'">{{ scope.row.businessCode }}</span>
                <span v-else />
              </template>
            </el-table-column>

            <el-table-column :label="$t('common.fields.stockType')" prop="inventoryType" align="center" min-width="130">
              <template #default="scope">
                <el-select v-model="scope.row.inventoryType" :placeholder="$t('common.message.choose', { field: $t('common.fields.stockType') })" style="width: 100%" @change="handleInventoryTypeChange(scope.$index, scope.row)">
                  <el-option v-for="dict in wms_inventory_type" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </template>
            </el-table-column>

            <!-- 多库位模式下显示独立的目标库位设置 -->
            <el-table-column :label="$t('common.fields.destinationLocation')" width="220" v-if="transferMode === 'multiple'">
              <template #default="scope">
                <!--                <el-input
                              v-model.trim="scope.row.targetLocationCode"
                              :placeholder="$t('wms.common.enterTargetLocation')"
                              clearable
                              @keydown.tab.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)"
                              @keydown.enter.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)"
                            >
                              <template #append>
                                <el-button icon="Search" @click="showStorageLocationDialog(scope.$index)"></el-button>
                              </template>
                            </el-input>-->
                <TableHistoryInput
                  v-model="scope.row.targetLocationCode"
                  :config="locationCodeConfig"
                  :placeholder="$t('wms.common.enterTargetLocation')"
                  @keydown.tab.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)"
                  @keydown.enter.prevent="locationCodeKeyDownTab(scope.row.targetLocationCode)"
                >
                  <template #append>
                    <el-button icon="Search" @click="showStorageLocationDialog(scope.$index)"></el-button>
                  </template>
                </TableHistoryInput>
              </template>
            </el-table-column>

            <el-table-column :label="$t('wms.auto.transferQuantity_a59c60')" width="140">
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.transferQuantity"
                  :min="0"
                  :max="scope.row.currentQuantity ? parseFloat(scope.row.currentQuantity) : scope.row.currentQuantity"
                  :precision="3"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.operations')" width="80" align="center">
              <template #default="scope">
                <el-button type="danger" link icon="Delete" @click="removeFromTransferList(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>

          <div style="margin-top: 20px; text-align: center">
            <el-button v-hasPermi="['wms:inventoryDetail:transfer']" :loading="buttonLoading" type="primary" @click="submit" :disabled="transferList.length === 0">{{ $t('wms.palletTransfer.palletTransfer311') }}</el-button>
          </div>
      </div>
    </el-card>
    <!-- 库位选择对话框 -->
    <StorageLocationDialog ref="storageLocationDialogRef" @storage-location-select-call-back="storageLocationSelectCallBack" />
  </div>
</template>

<script setup name="ProductionReturn" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, reactive, onMounted } from 'vue';
import { listPalletInventory } from '@/api/wms/palletInventory';
import { PalletInventoryVO, PalletInventoryQuery, PalletInventoryForm } from '@/api/wms/palletInventory/types';
// 导入图标组件
import { ArrowDown, ArrowRight, ArrowUp, Bell, Switch } from '@element-plus/icons-vue';

import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import { transferInventory } from '@/api/wms/inventoryDetail';
import { HttpStatus } from '@/enums/RespEnum';
import { listStorageLocation } from '@/api/wms/storageLocation';
import HistoryInput from '@/components/HistoryInput/index.vue';
import TableHistoryInput from '@/components/TableHistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';
const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_type, wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_inventory_type', 'wms_inventory_special_flag'));

const showSearch = ref(true);
const historyExpanded = ref(true);
const transferExpanded = ref(true);
// 响应式数据
const loading = ref(false);
const tableLoading = ref(false);
const buttonLoading = ref(false);
const palletInventoryList = ref<PalletInventoryVO[]>([]);
const selectedSearchItems = ref<PalletInventoryVO[]>([]);
const transferList = ref<any[]>([]);
const showAdvancedSearch = ref(false);
const showTransferMore = ref(false);
const total = ref(0);
const currenIndex = ref(0);
const resultMessage = ref('');
const resultStatus = ref(false);

// 移转模式：fixed-固定库位，multiple-多库位
const transferMode = ref<'fixed' | 'multiple'>('fixed');

// 固定库位模式下的表单数据
const fixedTransferForm = ref({
  targetLocationCode: '',
  targetWarehouseCode: '',
  targetAreaCode: '',
  mtsnr: '',
  bktxt: '',
  postingDate: null as string | null
});

// 表单引用
const queryFormRef = ref<any>(null);
const fixedTransferFormRef = ref<any>(null);

const inventoryTableRef = ref(null);

const initFormData: PalletInventoryForm = {
  id: undefined,
  palletCode: undefined,
  workOrderNo: undefined,
  materialSn: undefined,
  batchCode: undefined,
  availableQuantity: undefined,
  inspectionQuantity: undefined,
  blockedQuantity: undefined,
  scrappedQuantity: undefined,
  unit: undefined,
  itemCode: undefined,
  itemName: undefined,
  inventoryType: undefined,
  inventoryStatus: undefined,
  stockInStatus: undefined,
  materialDocYear: undefined,
  materialOrderNo: undefined,
  materialItem: undefined,
  productDate: undefined,
  expireDate: undefined,
  remark: undefined
};
const data = reactive<PageData<PalletInventoryForm, PalletInventoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 100,
    palletCode: undefined,
    workOrderNo: undefined,
    materialSn: undefined,
    batchCode: undefined,
    availableQuantity: undefined,
    inspectionQuantity: undefined,
    blockedQuantity: undefined,
    scrappedQuantity: undefined,
    unit: undefined,
    itemCode: undefined,
    itemName: undefined,
    inventoryType: undefined,
    inventoryStatus: undefined,
    stockInStatus: undefined,
    materialDocYear: undefined,
    materialOrderNo: undefined,
    materialItem: undefined,
    productDate: undefined,
    expireDate: undefined,
    params: {}
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const palletCodeConfig: HistoryConfig = {
  key: 'palletCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryReturn',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const materialSnConfig: HistoryConfig = {
  key: 'materialSn',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryReturn',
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
  page: 'inventoryReturn',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const mtsnrConfig: HistoryConfig = {
  key: 'mtsnr',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'palletTransfer',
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
  page: 'palletTransfer',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

function formatPostingDate(postingDate?: string | null): string | undefined {
  if (!postingDate) {
    return undefined;
  }
  return postingDate.includes(' ') ? postingDate : `${postingDate} 00:00:00`;
}

function resolveBatchBktxt(bktxt?: string | null): string | undefined {
  const value = bktxt?.trim();
  return value || undefined;
}

function resolveMtsnr(mtsnr?: string | null): string | undefined {
  const value = mtsnr?.trim();
  return value || undefined;
}

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.palletNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.workOrderNumber'), visible: true, children: [] },
  { key: 2, label: translateMessage('wms.common.materialIdentificationCard'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.unrestrictedQuantity'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.inspectionQuantity'), visible: false, children: [] },
  { key: 8, label: translateMessage('common.fields.blockedQuantity'), visible: false, children: [] },
  { key: 9, label: translateMessage('wms.auto.quantityInTransit_151796'), visible: false, children: [] },
  { key: 10, label: translateMessage('common.fields.specialStock'), visible: false, children: [] },
  { key: 11, label: translateMessage('common.fields.unit'), visible: true, children: [] },
  { key: 12, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 14, label: translateMessage('common.fields.locationCode'), visible: true, children: [] }
]);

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

/** 切换高级搜索显示状态 */
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value;
};

/** 查询库存明细记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletInventory(queryParams.value);
  res.rows.forEach((item) => {
    item.workOrderNo = item.sourceDocCode;
  });
  palletInventoryList.value = res.rows;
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
const handleSelectionChange = (selection: PalletInventoryVO[]) => {
  selectedSearchItems.value = selection;
};

/** 添加选中项到移转列表 */
const addSelectedToTransferList = () => {
  if (selectedSearchItems.value.length === 0) {
    proxy.$modal.msgWarning(translateMessage('wms.common.selectStockToAdd'));
    return;
  }

  const newItems = selectedSearchItems.value.map((item) => ({
    ...item,
    id: item.id,
    currentQuantity: item.availableQuantity || 0,
    sourceWarehouseCode: item.warehouseCode,
    sourceAreaCode: item.areaCode,
    sourceLocationCode: item.locationCode,
    targetWarehouseCode: item.warehouseCode,
    targetAreaCode: item.areaCode,
    targetLocationCode: item.locationCode,
    specialInventoryFlag: item.specialInventoryFlag,
    inventoryType: 'N',
    transferQuantity: item.availableQuantity,
    remark: ''
  }));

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
    fixedTransferForm.value.targetWarehouseCode = '';
    fixedTransferForm.value.targetAreaCode = '';
  }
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
  storageLocationDialogRef.value.openDialog();
  storageLocationDialogRef.value.handleQuery();
  currenIndex.value = index;
};

/** 处理移转模式切换 */
const handleTransferModeChange = (mode: 'fixed' | 'multiple') => {
  if (mode === 'fixed') {
    transferList.value.forEach((item) => {
      item.targetLocationCode = '';
    });
  } else {
    fixedTransferForm.value.targetLocationCode = '';
    fixedTransferForm.value.targetWarehouseCode = '';
    fixedTransferForm.value.targetAreaCode = '';
  }
};

/** 库位选择回调 */
const storageLocationSelectCallBack = (record: any) => {
  if (transferMode.value === 'fixed') {
    // 固定库位模式，设置统一的目标库位
    fixedTransferForm.value.targetLocationCode = record.locationCode;
    fixedTransferForm.value.targetWarehouseCode = record.warehouseCode;
    fixedTransferForm.value.targetAreaCode = record.areaCode;
  } else {
    // 多库位模式，设置对应行的目标库位
    if (currenIndex.value >= 0 && currenIndex.value < transferList.value.length) {
      const currentItem = transferList.value[currenIndex.value];
      currentItem.targetWarehouseCode = record.warehouseCode;
      currentItem.targetAreaCode = record.areaCode;
      currentItem.targetLocationCode = record.locationCode;
    }
  }
};

const handleInventoryTypeChange = (index: number, value: any) => {
  const item = transferList.value[index];
  if (item.inventoryType === 'N') {
    item.currentQuantity = item.availableQuantity || 0;
  } else if (item.inventoryType === 'X') {
    item.currentQuantity = item.inspectionQuantity || 0;
  } else if (item.inventoryType === 'S') {
    item.currentQuantity = item.blockedQuantity || 0;
  }
};

/** 提交 */
const submit = async () => {
  const validTransfers = transferList.value.filter((item) => item.transferQuantity > 0);
  resultStatus.value = true;
  resultMessage.value = '';
  if (validTransfers.length === 0) {
    resultMessage.value = '没有有效的移转记录';
    resultStatus.value = false;
    return;
  }

  if (transferMode.value === 'fixed') {
    // 固定库位模式验证
    if (!fixedTransferForm.value.targetLocationCode) {
      resultMessage.value = translateMessage('wms.common.enterTargetLocation');
      resultStatus.value = false;
      return;
    }

    // 为所有记录设置统一的目标库位
    validTransfers.forEach((item) => {
      item.targetLocationCode = fixedTransferForm.value.targetLocationCode ? fixedTransferForm.value.targetLocationCode : item.locationCode;
      item.targetWarehouseCode = fixedTransferForm.value.targetWarehouseCode || item.targetWarehouseCode || '';
      item.targetAreaCode = fixedTransferForm.value.targetAreaCode || item.targetAreaCode || '';
    });
  } else {
    // 多库位模式验证
    const invalidItems = validTransfers.filter((item) => !item.targetLocationCode);
    if (invalidItems.length > 0) {
      resultMessage.value = '请填写所有移转记录的目标库位';
      resultStatus.value = false;
      return;
    }
  }

  // 验证移转数量是否超过当前数量
  const overQuantityItems = validTransfers.filter((item) => item.transferQuantity > item.currentQuantity);
  if (overQuantityItems.length > 0) {
    resultMessage.value = '移转数量不能超过当前可用数量';
    resultStatus.value = false;
    return;
  }

  buttonLoading.value = true;
  try {
    // 构造请求参数
    const transferRequests = validTransfers.map((item) => ({
      ...item,
      inventoryDetailId: null,
      palletInventoryDetailId: item.id,
      targetWarehouseCode: item.targetWarehouseCode,
      targetAreaCode: item.targetAreaCode,
      targetLocationCode: item.targetLocationCode,
      transferQuantity: item.transferQuantity,
      specialInventoryFlag: item.specialInventoryFlag,
      remark: item.remark
    }));

    const res: any = await transferInventory({
      inventoryTransferBoList: transferRequests,
      transferType: 1,
      mtsnr: resolveMtsnr(fixedTransferForm.value.mtsnr),
      bktxt: resolveBatchBktxt(fixedTransferForm.value.bktxt),
      postingDate: formatPostingDate(fixedTransferForm.value.postingDate)
    });

    if (res.code !== HttpStatus.SUCCESS) {
      resultMessage.value = res.msg;
      resultStatus.value = false;
      return;
    }
    resultMessage.value = res.msg || `栈板移转成功${transferRequests.length}条记录`;
    resultStatus.value = true;
    transferList.value = [];
    fixedTransferForm.value.targetLocationCode = '';
    fixedTransferForm.value.targetWarehouseCode = '';
    fixedTransferForm.value.targetAreaCode = '';
    fixedTransferForm.value.mtsnr = '';
    fixedTransferForm.value.bktxt = '';
    fixedTransferForm.value.postingDate = null;
    handleQuery();
  } catch (error) {
    loading.value = false;
    resultMessage.value = error.message || '移转失败';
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
.packing-transfer-page {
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

.history-card-body {
  padding: 12px 16px 16px;
}

.search-result {
  overflow: auto;
  min-height: 200px;
}

.add-transfer-bar {
  text-align: center;
  padding: 4px 0;
}

.transfer-main-card {
  flex: 1 1 auto;
}

.transfer-main-card :deep(.el-card__header) {
  padding: 10px 16px;
}

.transfer-main-card.is-transfer-collapsed :deep(.el-card__body) {
  display: none;
}

.transfer-card-body {
  padding: 12px 16px 16px;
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

.transfer-more-toggle-col {
  display: flex;
  justify-content: flex-end;
}

.transfer-form-more {
  margin-top: 4px;
}

@media (max-width: 768px) {
  .search-result {
    min-height: 150px;
  }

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
