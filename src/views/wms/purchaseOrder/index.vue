<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.purchaseOrderNumberAlt')" prop="poNumber">
              <el-input v-model="queryParams.poNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.purchasingGroup')" prop="purchasingGroup">
              <el-input v-model="queryParams.purchasingGroup" :placeholder="$t('common.message.enter', { field: $t('wms.common.purchasingGroup') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.purchasingOrganization')" prop="purchasingOrg">
              <el-input v-model="queryParams.purchasingOrg" :placeholder="$t('common.message.enter', { field: $t('wms.common.purchasingOrganization') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode">
              <el-input v-model="queryParams.supplierCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.syncWithSap_6c5f75')" prop="enableSapSync">
              <el-switch v-model="queryParams.enableSapSync" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:purchaseOrder:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:purchaseOrder:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:purchaseOrder:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:purchaseOrder:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="purchaseOrderList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.purchaseOrderNumberAlt')" align="center" prop="poNumber">
          <template #default="scope">
            <router-link :to="{ path: '/basic/warehouse/purchaseOrderDetail', query: { poNumber: scope.row.poNumber } }" class="link-type">
              <span>{{ scope.row.poNumber }}</span>
            </router-link>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.documentType')" align="center" prop="docType" />
        <el-table-column :label="$t('wms.common.purchasingGroup')" align="center" prop="purchasingGroup" />
        <el-table-column :label="$t('wms.common.purchasingOrganization')" align="center" prop="purchasingOrg" />
        <el-table-column :label="$t('common.fields.supplierCode')" align="center" prop="supplierCode" />
        <el-table-column :label="$t('common.fields.supplierName')" align="center" prop="supplierName" show-overflow-tooltip min-width="120" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:purchaseOrder:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:purchaseOrder:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改采购订单对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="purchaseOrderFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.purchaseOrderNumberAlt')" prop="poNumber">
          <el-input v-model="form.poNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.purchasingGroup')" prop="purchasingGroup">
          <el-input v-model="form.purchasingGroup" :placeholder="$t('common.message.enter', { field: $t('wms.common.purchasingGroup') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.purchasingOrganization')" prop="purchasingOrg">
          <el-input v-model="form.purchasingOrg" :placeholder="$t('common.message.enter', { field: $t('wms.common.purchasingOrganization') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode">
          <el-input v-model="form.supplierCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.supplierName')" prop="supplierName">
          <el-input v-model="form.supplierName" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.label.enterText')" />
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

<script setup name="PurchaseOrder" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPurchaseOrder, getPurchaseOrder, delPurchaseOrder, addPurchaseOrder, updatePurchaseOrder } from '@/api/wms/purchaseOrder';
import { PurchaseOrderVO, PurchaseOrderQuery, PurchaseOrderForm } from '@/api/wms/purchaseOrder/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const purchaseOrderList = ref<PurchaseOrderVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const purchaseOrderFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PurchaseOrderForm = {
  id: undefined,
  poNumber: undefined,
  docType: undefined,
  purchasingGroup: undefined,
  purchasingOrg: undefined,
  supplierCode: undefined,
  supplierName: undefined,
  remark: undefined
};
const data = reactive<PageData<PurchaseOrderForm, PurchaseOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    poNumber: undefined,
    docType: undefined,
    purchasingGroup: undefined,
    purchasingOrg: undefined,
    supplierCode: undefined,
    supplierName: undefined,
    enableSapSync: true,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    poNumber: [{ required: true, message: requiredFieldMessage('purchaseOrderNumberAlt'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询采购订单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPurchaseOrder(queryParams.value);
  purchaseOrderList.value = res.rows;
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
  purchaseOrderFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PurchaseOrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加采购订单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PurchaseOrderVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPurchaseOrder(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改采购订单';
};

/** 提交按钮 */
const submitForm = () => {
  purchaseOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePurchaseOrder(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPurchaseOrder(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PurchaseOrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('purchaseOrder', _ids)).finally(() => (loading.value = false));
  await delPurchaseOrder(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/purchaseOrder/export',
    {
      ...queryParams.value
    },
    `purchaseOrder_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
