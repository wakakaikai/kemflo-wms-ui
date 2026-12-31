<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderNo">
              <el-input v-model="queryParams.receiptOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.receiptOrder.receiptType')" prop="receiptOrderType">
              <el-select v-model="queryParams.receiptOrderType" :placeholder="$t('common.message.choose', { field: $t('wms.receiptOrder.receiptType') })" clearable>
                <el-option v-for="dict in wms_receipt_order_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.orderNumber')" prop="orderNo">
              <el-input v-model="queryParams.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplier')" prop="supplierId">
              <el-input v-model="queryParams.supplierId" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplier') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receiptStatus')" prop="receiptOrderStatus">
              <el-select v-model="queryParams.receiptOrderStatus" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptStatus') })" clearable>
                <el-option v-for="dict in wms_receipt_order_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchNo">
              <el-input v-model="queryParams.batchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:receiptOrder:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:receiptOrder:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:receiptOrder:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:receiptOrder:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="receiptOrderList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.receiptNumber')" align="center" prop="receiptOrderNo" />
        <el-table-column :label="$t('wms.receiptOrder.receiptType')" align="center" prop="receiptOrderType">
          <template #default="scope">
            <dict-tag :options="wms_receipt_order_type" :value="scope.row.receiptOrderType" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.orderNumber')" align="center" prop="orderNo" />
        <el-table-column :label="$t('common.fields.supplier')" align="center" prop="supplierId" />
        <el-table-column :label="$t('common.fields.receiptStatus')" align="center" prop="receiptOrderStatus">
          <template #default="scope">
            <dict-tag :options="wms_receipt_order_status" :value="scope.row.receiptOrderStatus" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchNo" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:receiptOrder:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:receiptOrder:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改入库单对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="receiptOrderFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderNo">
          <el-input v-model="form.receiptOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.receiptOrder.receiptType')" prop="receiptOrderType">
          <el-radio-group v-model="form.receiptOrderType">
            <el-radio v-for="dict in wms_receipt_order_type" :key="dict.value" :value="parseInt(dict.value)">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.fields.orderNumber')" prop="orderNo">
          <el-input v-model="form.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.supplier')" prop="supplierId">
          <el-input v-model="form.supplierId" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplier') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.inboundStatus1Pending2')" prop="receiptOrderStatus">
          <el-radio-group v-model="form.receiptOrderStatus">
            <el-radio v-for="dict in wms_receipt_order_status" :key="dict.value" :value="parseInt(dict.value)">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchNo">
          <el-input v-model="form.batchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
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
  </div>
</template>

<script setup name="ReceiptOrder" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listReceiptOrder, getReceiptOrder, delReceiptOrder, addReceiptOrder, updateReceiptOrder } from '@/api/wms/receiptOrder';
import { ReceiptOrderVO, ReceiptOrderQuery, ReceiptOrderForm } from '@/api/wms/receiptOrder/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_receipt_order_status, wms_receipt_order_type } = toRefs<any>(proxy?.useDict('wms_receipt_order_status', 'wms_receipt_order_type'));

const receiptOrderList = ref<ReceiptOrderVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const receiptOrderFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ReceiptOrderForm = {
  id: undefined,
  receiptOrderNo: undefined,
  receiptOrderType: undefined,
  orderNo: undefined,
  supplierId: undefined,
  receiptOrderStatus: undefined,
  batchNo: undefined,
  remark: undefined
};
const data = reactive<PageData<ReceiptOrderForm, ReceiptOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    receiptOrderNo: undefined,
    receiptOrderType: undefined,
    orderNo: undefined,
    supplierId: undefined,
    receiptOrderStatus: undefined,
    batchNo: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    receiptOrderNo: [{ required: true, message: requiredFieldMessage('receiptNumber'), trigger: 'blur' }],
    receiptOrderType: [{ required: true, message: requiredFieldMessage('receiptType1Purchase2'), trigger: 'change' }],
    orderNo: [{ required: true, message: requiredFieldMessage('orderNumber'), trigger: 'blur' }],
    supplierId: [{ required: true, message: requiredFieldMessage('supplier'), trigger: 'blur' }],
    receiptOrderStatus: [{ required: true, message: requiredFieldMessage('inboundStatus1Pending2'), trigger: 'change' }],
    batchNo: [{ required: true, message: requiredFieldMessage('batchNumber'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询入库单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listReceiptOrder(queryParams.value);
  receiptOrderList.value = res.rows;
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
  receiptOrderFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ReceiptOrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加入库单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ReceiptOrderVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getReceiptOrder(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改入库单';
};

/** 提交按钮 */
const submitForm = () => {
  receiptOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateReceiptOrder(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addReceiptOrder(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ReceiptOrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('receipt', _ids)).finally(() => (loading.value = false));
  await delReceiptOrder(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/receiptOrder/export',
    {
      ...queryParams.value
    },
    `receiptOrder_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
