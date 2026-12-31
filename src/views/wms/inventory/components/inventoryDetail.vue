<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
              <HistoryInput v-model="queryParams.itemCode" :config="itemCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialName')" prop="itemName">
              <HistoryInput v-model="queryParams.itemName" :config="itemNameConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialName') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <HistoryInput v-model="queryParams.batchCode" :config="batchCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
              <HistoryInput v-model="queryParams.warehouseCode" :config="warehouseCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
              <HistoryInput v-model="queryParams.areaCode" :config="areaCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <HistoryInput v-model="queryParams.locationCode" :config="locationCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receiptDate')" prop="receiptDate">
              <el-date-picker clearable v-model="queryParams.receiptDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptDate') })" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:inventoryDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:inventoryDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:inventoryDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:inventoryDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="inventoryDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="itemCode" />
        <el-table-column :label="$t('common.fields.materialName')" align="center" prop="itemName" />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column :label="$t('common.fields.unrestrictedQuantity')" align="center" prop="availableQuantity" />
        <el-table-column :label="$t('common.fields.inspectionQuantity')" align="center" prop="inspectionQuantity" />
        <el-table-column :label="$t('common.fields.blockedQuantity')" align="center" prop="blockedQuantity" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:inventoryDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:inventoryDetail:remove']"></el-button>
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
          <el-input v-model="form.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unrestrictedQuantity')" prop="availableQuantity">
          <el-input v-model="form.availableQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.unrestrictedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.inspectionQuantity')" prop="inspectionQuantity">
          <el-input v-model="form.inspectionQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.inspectionQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.blockedQuantity')" prop="blockedQuantity">
          <el-input v-model="form.blockedQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.blockedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
          <el-input v-model="form.warehouseCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.warehouseName')" prop="warehouseName">
          <el-input v-model="form.warehouseName" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
          <el-input v-model="form.areaCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.storageAreaName')" prop="areaName">
          <el-input v-model="form.areaName" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationName')" prop="locationName">
          <el-input v-model="form.locationName" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
          <el-input v-model="form.businessCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.partnerName')" prop="businessName">
          <el-input v-model="form.businessName" :placeholder="$t('common.message.enter', { field: $t('common.fields.partnerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InventoryDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listInventoryDetail, getInventoryDetail, delInventoryDetail, addInventoryDetail, updateInventoryDetail } from '@/api/wms/inventoryDetail';
import { InventoryDetailVO, InventoryDetailQuery, InventoryDetailForm } from '@/api/wms/inventoryDetail/types';
import HistoryInput from '@/components/HistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_status, wms_stock_in_status, wms_inventory_type } = toRefs<any>(proxy?.useDict('wms_inventory_status', 'wms_stock_in_status', 'wms_inventory_type'));

const inventoryDetailList = ref<InventoryDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const inventoryDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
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
  scrappedQuantity: undefined,
  unit: undefined,
  inventoryType: undefined,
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
const data = reactive<PageData<InventoryDetailForm, InventoryDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    itemType: undefined,
    itemCode: undefined,
    itemName: undefined,
    batchCode: undefined,
    availableQuantity: undefined,
    inspectionQuantity: undefined,
    blockedQuantity: undefined,
    scrappedQuantity: undefined,
    unit: undefined,
    inventoryType: undefined,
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
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialOrDeviceCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialOrDeviceName'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 搜索历史记录配置（与 inventory 页共用历史）
const itemCodeConfig: HistoryConfig = {
  key: 'itemCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventory',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const itemNameConfig: HistoryConfig = {
  key: 'itemName',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventory',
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
  page: 'inventory',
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
  page: 'inventory',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const areaCodeConfig: HistoryConfig = {
  key: 'areaCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventory',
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
  page: 'inventory',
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
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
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
  dialog.title = '添加库存明细记录';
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
  inventoryDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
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

onMounted(() => {
  getList();
});
</script>
