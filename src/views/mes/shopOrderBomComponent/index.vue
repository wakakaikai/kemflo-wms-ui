<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px] search-container">
        <el-card shadow="hover" class="search-card">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <HistoryInput v-model.trim="queryParams.shopOrder" :config="shopOrderConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.bomItem')" prop="bomItem">
              <HistoryInput v-model.trim="queryParams.bomItem" :config="bomItemConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomItem') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.componentItemNumber')" prop="componentItem">
              <HistoryInput v-model.trim="queryParams.componentItem" :config="componentItemConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:shopOrderBomComponent:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:shopOrderBomComponent:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:shopOrderBomComponent:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:shopOrderBomComponent:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="shopOrderBomComponentList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.bomItem')" align="center" prop="bomItem" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.componentItemNumber')" align="center" prop="componentItem" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.sequenceNumberAlt')" align="center" prop="sequence" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.componentType')" align="center" prop="type">
          <template #default="scope">
            <dict-tag :options="mes_bom_component_type" :value="scope.row.type" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.componentQuantity')" align="center" prop="quantity" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.componentOperation')" align="center" prop="operation" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.barcodeRule')" align="center" prop="snRegex" />
        <el-table-column v-if="columns[8].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column v-if="columns[12].visible" :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:shopOrderBomComponent:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:shopOrderBomComponent:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单BOM组件对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="shopOrderBomComponentFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.bomItem')" prop="bomItem">
          <el-input v-model="form.bomItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomItem') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentItemNumber')" prop="componentItem">
          <el-input v-model="form.componentItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentType')" prop="type">
          <el-select v-model="form.type" :placeholder="$t('common.message.choose', { field: $t('common.fields.componentType') })">
            <el-option v-for="dict in mes_bom_component_type" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentQuantity')" prop="quantity">
          <el-input-number v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentQuantity') })" size="small" :min="1" :max="100" :step="1" :precision="3" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentOperation')" prop="operation">
          <el-input v-model="form.operation" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentOperation') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.barcodeRule')" prop="snRegex">
          <el-input v-model="form.snRegex" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcodeRule') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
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

<script setup name="ShopOrderBomComponent" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShopOrderBomComponent, getShopOrderBomComponent, delShopOrderBomComponent, addShopOrderBomComponent, updateShopOrderBomComponent } from '@/api/mes/shopOrderBomComponent';
import { ShopOrderBomComponentVO, ShopOrderBomComponentQuery, ShopOrderBomComponentForm } from '@/api/mes/shopOrderBomComponent/types';
import { ref } from 'vue';
import HistoryInput from '@/components/HistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_bom_component_type } = toRefs<any>(proxy?.useDict('mes_bom_component_type'));

const shopOrderBomComponentList = ref<ShopOrderBomComponentVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shopOrderBomComponentFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ShopOrderBomComponentForm = {
  id: undefined,
  shopOrder: undefined,
  bomItem: undefined,
  componentItem: undefined,
  sequence: undefined,
  type: undefined,
  quantity: undefined,
  operation: undefined,
  snRegex: undefined,
  remark: undefined,
  creator: undefined,
  updater: undefined,
  modifyTime: undefined,
  deleteFlag: undefined,
  belongOrgId: undefined,
  tenantOrgId: undefined
};
const data = reactive<PageData<ShopOrderBomComponentForm, ShopOrderBomComponentQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    shopOrder: undefined,
    bomItem: undefined,
    componentItem: undefined,
    sequence: undefined,
    type: undefined,
    quantity: undefined,
    operation: undefined,
    snRegex: undefined,
    creator: undefined,
    updater: undefined,
    modifyTime: undefined,
    deleteFlag: undefined,
    belongOrgId: undefined,
    tenantOrgId: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    bomItem: [{ required: true, message: requiredFieldMessage('bomItem'), trigger: 'blur' }],
    componentItem: [{ required: true, message: requiredFieldMessage('componentItemNumber'), trigger: 'blur' }],
    sequence: [{ required: true, message: requiredFieldMessage('sequenceNumberAlt'), trigger: 'blur' }],
    type: [{ required: true, message: requiredFieldMessage('componentType0Unique1'), trigger: 'change' }],
    quantity: [{ required: true, message: requiredFieldMessage('componentQuantity'), trigger: 'blur' }],
    operation: [{ required: true, message: requiredFieldMessage('componentOperation'), trigger: 'blur' }]
    // snRegex: [{ required: true, message: requiredFieldMessage('barcodeRule'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.workOrderNumber'), visible: true },
  { key: 2, label: translateMessage('common.fields.bomItem'), visible: true },
  { key: 3, label: translateMessage('common.fields.componentItemNumber'), visible: true },
  { key: 4, label: translateMessage('common.fields.sequenceNumberAlt'), visible: true },
  { key: 5, label: translateMessage('common.fields.componentType'), visible: true },
  { key: 6, label: translateMessage('common.fields.componentQuantity'), visible: true },
  { key: 7, label: translateMessage('common.fields.componentOperation'), visible: true },
  { key: 8, label: translateMessage('common.fields.barcodeRule'), visible: false },
  { key: 9, label: translateMessage('common.fields.remark'), visible: false },
  { key: 10, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 11, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 12, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 13, label: translateMessage('common.label.updatedAt'), visible: false }
]);

const shopOrderConfig: HistoryConfig = {
  key: 'shopOrder',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'shopOrderBomComponent',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const bomItemConfig: HistoryConfig = {
  key: 'bomItem',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'shopOrderBomComponent',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const componentItemConfig: HistoryConfig = {
  key: 'componentItem',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'shopOrderBomComponent',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

/** 查询工单BOM组件列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrderBomComponent(queryParams.value);
  shopOrderBomComponentList.value = res.rows;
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
  shopOrderBomComponentFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ShopOrderBomComponentVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单BOM组件';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShopOrderBomComponentVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShopOrderBomComponent(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单BOM组件';
};

/** 提交按钮 */
const submitForm = () => {
  shopOrderBomComponentFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShopOrderBomComponent(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShopOrderBomComponent(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShopOrderBomComponentVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderBomComponent', _ids)).finally(() => (loading.value = false));
  await delShopOrderBomComponent(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/shopOrderBomComponent/export',
    {
      ...queryParams.value
    },
    `shopOrderBomComponent_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
<style lang="scss" scoped>
.search-container {
  position: relative;
  z-index: 10;
}

/* 解决搜索区使用历史记录功能时被遮挡问题 */
.search-card {
  overflow: visible !important;
}

.search-card :deep(.el-card__body),
:deep(.el-card) {
  overflow: visible !important;
}
</style>
