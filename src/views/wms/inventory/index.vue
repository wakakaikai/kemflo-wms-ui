<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover" class="inventory-search-header-card">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('fields.materialCode')" prop="itemCode">
              <HistoryInput v-model="queryParams.itemCode" :config="itemCodeConfig" :placeholder="$t('common.enter', { field: $t('fields.materialCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <!--            <el-form-item label="库存状态" prop="inventoryStatus">
              <el-select v-model="queryParams.inventoryStatus" placeholder="请选择库存状态" clearable>
                <el-option v-for="dict in wms_inventory_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>-->
            <el-form-item :label="$t('fields.warehouseCode')" prop="warehouseCode">
              <HistoryInput v-model="queryParams.warehouseCode" :config="warehouseCodeConfig" :placeholder="$t('common.enter', { field: $t('fields.warehouseCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.storageAreaCode')" prop="areaCode">
              <HistoryInput v-model="queryParams.areaCode" :config="areaCodeConfig" :placeholder="$t('common.enter', { field: $t('fields.storageAreaCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.locationCode')" prop="locationCode">
              <HistoryInput v-model="queryParams.locationCode" :config="locationCodeConfig" :placeholder="$t('common.enter', { field: $t('fields.locationCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:inventory:add']">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:inventory:edit']">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:inventory:remove']">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:inventory:export']">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="inventoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('fields.materialCode')" align="center" prop="itemCode" fixed="left" min-width="150" />
        <el-table-column v-if="columns[1].visible" :label="$t('fields.materialName')" align="center" prop="itemName" fixed="left" max-width="200" show-overflow-tooltip />
        <el-table-column v-if="columns[2].visible" :label="$t('fields.unrestrictedQuantity')" align="center" prop="availableQuantity" fixed="left" min-width="90" />
        <el-table-column v-if="columns[3].visible" :label="$t('fields.inspectionQuantity')" align="center" prop="inspectionQuantity" fixed="left" />
        <el-table-column v-if="columns[4].visible" :label="$t('fields.blockedQuantity')" align="center" prop="blockedQuantity" fixed="left" />
        <el-table-column v-if="columns[5].visible" :label="$t('fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[6].visible" :label="$t('fields.specialStock')" align="center" prop="specialInventoryFlag">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[7].visible" :label="$t('fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column v-if="columns[8].visible" :label="$t('fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column v-if="columns[9].visible" :label="$t('fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column v-if="columns[10].visible" :label="$t('fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column v-if="columns[12].visible" :label="$t('fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[13].visible" :label="$t('common.updatedAt')" align="center" prop="updateTime" width="180" />
        <el-table-column v-if="columns[14].visible" :label="$t('common.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:inventory:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:inventory:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改库存记录对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="inventoryFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('fields.materialCode')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.enter', { field: $t('fields.materialOrDeviceCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.enter', { field: $t('fields.materialOrDeviceName') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unrestrictedQuantity')" prop="availableQuantity">
          <el-input v-model="form.availableQuantity" :placeholder="$t('common.enter', { field: $t('fields.unrestrictedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.inspectionQuantity')" prop="inspectionQuantity">
          <el-input v-model="form.inspectionQuantity" :placeholder="$t('common.enter', { field: $t('fields.inspectionQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.blockedQuantity')" prop="blockedQuantity">
          <el-input v-model="form.blockedQuantity" :placeholder="$t('common.enter', { field: $t('fields.blockedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.scrapQuantityField')" prop="scrappedQuantity">
          <el-input v-model="form.scrappedQuantity" :placeholder="$t('common.enter', { field: $t('fields.scrapQuantityField') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.enter', { field: $t('fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.warehouseCode')" prop="warehouseCode">
          <el-input v-model="form.warehouseCode" :placeholder="$t('common.enter', { field: $t('fields.warehouseCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.warehouseName')" prop="warehouseName">
          <el-input v-model="form.warehouseName" :placeholder="$t('common.enter', { field: $t('fields.warehouseName') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.storageAreaCode')" prop="areaCode">
          <el-input v-model="form.areaCode" :placeholder="$t('common.enter', { field: $t('fields.storageAreaCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.storageAreaName')" prop="areaName">
          <el-input v-model="form.areaName" :placeholder="$t('common.enter', { field: $t('fields.storageAreaName') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.enter', { field: $t('fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.locationName')" prop="locationName">
          <el-input v-model="form.locationName" :placeholder="$t('common.enter', { field: $t('fields.locationName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.enter', { field: $t('fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Inventory" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listInventory, getInventory, delInventory, addInventory, updateInventory } from '@/api/wms/inventory';
import { InventoryVO, InventoryQuery, InventoryForm } from '@/api/wms/inventory/types';
import HistoryInput from '@/components/HistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag, wms_inventory_type } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag', 'wms_inventory_type'));
const inventoryList = ref<InventoryVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const inventoryFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: InventoryForm = {
  id: undefined,
  itemType: undefined,
  itemCode: undefined,
  itemName: undefined,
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
  remark: undefined
};
const data = reactive<PageData<InventoryForm, InventoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    itemType: undefined,
    itemCode: undefined,
    itemName: undefined,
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
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    itemType: [{ required: true, message: requiredFieldMessage('materialType1Material2'), trigger: 'change' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialOrDeviceCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialOrDeviceName'), trigger: 'blur' }],
    availableQuantity: [{ required: true, message: requiredFieldMessage('unrestrictedQuantity'), trigger: 'blur' }],
    inspectionQuantity: [{ required: true, message: requiredFieldMessage('inspectionQuantity'), trigger: 'blur' }],
    blockedQuantity: [{ required: true, message: requiredFieldMessage('blockedQuantity'), trigger: 'blur' }],
    scrappedQuantity: [{ required: true, message: requiredFieldMessage('scrapQuantityField'), trigger: 'blur' }],
    unit: [{ required: true, message: requiredFieldMessage('unit'), trigger: 'blur' }],
    warehouseCode: [{ required: true, message: requiredFieldMessage('warehouseCode'), trigger: 'blur' }],
    areaCode: [{ required: true, message: requiredFieldMessage('storageAreaCode'), trigger: 'blur' }],
    locationCode: [{ required: true, message: requiredFieldMessage('locationCode'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 搜索历史记录配置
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

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: `物料编码`, visible: true, children: [] },
  { key: 1, label: `物料名称`, visible: true, children: [] },
  { key: 2, label: `非限制数量`, visible: true, children: [] },
  { key: 3, label: `质检数量`, visible: true, children: [] },
  { key: 4, label: `冻结数量`, visible: true, children: [] },
  { key: 5, label: `单位`, visible: true, children: [] },
  { key: 6, label: `特殊库存`, visible: true, children: [] },
  { key: 7, label: `仓库编码`, visible: false, children: [] },
  { key: 8, label: `库区编码`, visible: false, children: [] },
  { key: 9, label: `库位编码`, visible: true, children: [] },
  { key: 10, label: `创建时间`, visible: false, children: [] },
  { key: 11, label: `创建者`, visible: false, children: [] },
  { key: 12, label: `更新时间`, visible: false, children: [] },
  { key: 13, label: `更新者`, visible: false, children: [] },
  { key: 14, label: `备注`, visible: false, children: [] }
]);

/** 查询库存记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listInventory(queryParams.value);
  inventoryList.value = res.rows;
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
  inventoryFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: InventoryVO[]) => {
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

/** 修改按钮操作 */
const handleUpdate = async (row?: InventoryVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getInventory(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改库存记录';
};

/** 提交按钮 */
const submitForm = () => {
  inventoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateInventory(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addInventory(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: InventoryVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('stockRecord', _ids)).finally(() => (loading.value = false));
  await delInventory(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/inventory/export',
    {
      ...queryParams.value
    },
    `inventory_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
/* 历史下拉不被搜索卡片裁剪 */
.inventory-search-header-card,
.inventory-search-header-card :deep(.el-card__body) {
  overflow: visible;
}
</style>
