<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo">
              <el-input v-model="queryParams.deliveryOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.deliveryLine')" prop="deliveryItemNo">
              <el-input v-model="queryParams.deliveryItemNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryLine') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:deliveryOrderDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:deliveryOrderDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:deliveryOrderDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:deliveryOrderDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="deliveryOrderDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('common.fields.deliveryNumber')" align="center" prop="deliveryOrderNo" min-width="120" />
        <el-table-column :label="$t('common.fields.deliveryLine')" align="center" prop="deliveryItemNo" min-width="120" />
        <el-table-column :label="$t('wms.auto.projectCategory_21dbfa')" align="center" prop="itemCategory" />
        <el-table-column :label="$t('common.fields.purchaseOrderNumber')" align="center" prop="purchaseOrderNo" />
        <el-table-column :label="$t('common.fields.purchaseOrderLineNumber')" align="center" prop="purchaseItemNo" min-width="120" />
        <el-table-column :label="$t('common.fields.materialNumber')" align="center" prop="materialCode" min-width="140" />
        <el-table-column :label="$t('common.fields.materialDescription')" align="left" prop="materialDesc" show-overflow-tooltip min-width="300" />
        <el-table-column :label="$t('common.label.receivingInspection')" align="center" prop="receiptInspectionFlag">
          <template #default="scope">
            <dict-tag :options="wms_boolean_type" :value="scope.row.receiptInspectionFlag" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.supplierCode')" align="center" prop="supplierCode" min-width="120" />
        <el-table-column :label="$t('common.fields.supplierName')" align="center" prop="supplierName" show-overflow-tooltip min-width="200" />
        <el-table-column :label="$t('common.fields.deliveryDate')" align="center" prop="deliveryDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.common.purchasingGroup')" align="center" prop="purchasingGroup" />
        <el-table-column :label="$t('wms.common.purchasingOrganization')" align="center" prop="purchasingOrg" />
        <el-table-column :label="$t('common.fields.orderQuantity')" align="center" prop="orderQuantity" />
        <el-table-column :label="$t('common.fields.orderUnit')" align="center" prop="orderUnit" />
        <el-table-column :label="$t('wms.common.receivedQuantity')" align="center" prop="receivedQuantity" />
        <el-table-column :label="$t('wms.common.openQuantity')" align="center" prop="openQuantity" />
        <el-table-column :label="$t('common.fields.stockUnit')" align="center" prop="inventoryUnit" />
        <el-table-column :label="$t('common.fields.conversionRatio')" align="center" prop="conversionRatio" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:deliveryOrderDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:deliveryOrderDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改STO交货单明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="deliveryOrderDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo">
          <el-input v-model="form.deliveryOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.deliveryLine')" prop="deliveryItemNo">
          <el-input v-model="form.deliveryItemNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.deliveryItemCategory')" prop="itemCategory">
          <el-input v-model="form.itemCategory" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryItemCategory') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.purchaseOrderNumber')" prop="purchaseOrderNo">
          <el-input v-model="form.purchaseOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.purchaseOrderLineNumber')" prop="purchaseItemNo">
          <el-input v-model="form.purchaseItemNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderLineNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="materialDesc">
          <el-input v-model="form.materialDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.receivingInspection')" prop="receiptInspectionFlag">
          <el-switch v-model="form.receiptInspectionFlag" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.deliveryDate')" prop="deliveryDate">
          <el-date-picker clearable v-model="form.deliveryDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.deliveryDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.orderQuantity')" prop="orderQuantity">
          <el-input v-model="form.orderQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.orderUnit')" prop="orderUnit">
          <el-input v-model="form.orderUnit" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.receivedQuantity')" prop="receivedQuantity">
          <el-input v-model="form.receivedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.receivedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.openQuantity')" prop="openQuantity">
          <el-input v-model="form.openQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.openQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockUnit')" prop="inventoryUnit">
          <el-input v-model="form.inventoryUnit" :placeholder="$t('common.message.enter', { field: $t('common.fields.stockUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.conversionRatio')" prop="conversionRatio">
          <el-input v-model="form.conversionRatio" :placeholder="$t('common.message.enter', { field: $t('common.fields.conversionRatio') })" />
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

<script setup name="DeliveryOrderDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listDeliveryOrderDetail, getDeliveryOrderDetail, delDeliveryOrderDetail, addDeliveryOrderDetail, updateDeliveryOrderDetail } from '@/api/wms/deliveryOrderDetail';
import { DeliveryOrderDetailVO, DeliveryOrderDetailQuery, DeliveryOrderDetailForm } from '@/api/wms/deliveryOrderDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_boolean_type } = toRefs<any>(proxy?.useDict('wms_boolean_type'));
const route = useRoute();
const deliveryOrderDetailList = ref<DeliveryOrderDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const deliveryOrderDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: DeliveryOrderDetailForm = {
  id: undefined,
  deliveryOrderNo: undefined,
  deliveryItemNo: undefined,
  itemCategory: undefined,
  purchaseOrderNo: undefined,
  purchaseItemNo: undefined,
  materialCode: undefined,
  materialDesc: undefined,
  receiptInspectionFlag: undefined,
  deliveryDate: undefined,
  orderQuantity: undefined,
  orderUnit: undefined,
  receivedQuantity: undefined,
  openQuantity: undefined,
  inventoryUnit: undefined,
  conversionRatio: undefined,
  remark: undefined
};
const data = reactive<PageData<DeliveryOrderDetailForm, DeliveryOrderDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    deliveryOrderNo: undefined,
    deliveryItemNo: undefined,
    itemCategory: undefined,
    purchaseOrderNo: undefined,
    purchaseItemNo: undefined,
    materialCode: undefined,
    materialDesc: undefined,
    receiptInspectionFlag: undefined,
    deliveryDate: undefined,
    orderQuantity: undefined,
    orderUnit: undefined,
    receivedQuantity: undefined,
    openQuantity: undefined,
    inventoryUnit: undefined,
    conversionRatio: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    deliveryOrderNo: [{ required: true, message: requiredFieldMessage('deliveryNumber'), trigger: 'blur' }],
    deliveryItemNo: [{ required: true, message: requiredFieldMessage('deliveryLine'), trigger: 'blur' }],
    itemCategory: [{ required: true, message: requiredFieldMessage('deliveryItemCategory'), trigger: 'blur' }],
    purchaseOrderNo: [{ required: true, message: requiredFieldMessage('purchaseOrderNumber'), trigger: 'blur' }],
    purchaseItemNo: [{ required: true, message: requiredFieldMessage('purchaseOrderLineNumber'), trigger: 'blur' }],
    materialCode: [{ required: true, message: requiredFieldMessage('materialNumber'), trigger: 'blur' }],
    materialDesc: [{ required: true, message: requiredFieldMessage('materialDescription'), trigger: 'blur' }],
    deliveryDate: [{ required: true, message: requiredFieldMessage('deliveryDate'), trigger: 'blur' }],
    orderQuantity: [{ required: true, message: requiredFieldMessage('orderQuantity'), trigger: 'blur' }],
    orderUnit: [{ required: true, message: requiredFieldMessage('orderUnit'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询STO交货单明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listDeliveryOrderDetail(queryParams.value);
  deliveryOrderDetailList.value = res.rows;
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
  deliveryOrderDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: DeliveryOrderDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加STO交货单明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: DeliveryOrderDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getDeliveryOrderDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改STO交货单明细';
};

/** 提交按钮 */
const submitForm = () => {
  deliveryOrderDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateDeliveryOrderDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addDeliveryOrderDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: DeliveryOrderDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('stoDeliveryLine', _ids)).finally(() => (loading.value = false));
  await delDeliveryOrderDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/deliveryOrderDetail/export',
    {
      ...queryParams.value
    },
    `deliveryOrderDetail_${getExportTimestamp()}.xlsx`
  );
};

/** 监听路由参数变化 */
watch(
  () => route.query.deliveryOrderNo,
  (newVal) => {
    if (newVal) {
      queryParams.value.deliveryOrderNo = newVal as string;
      queryParams.value.pageNum = 1;
      getList();
    }
  }
);

onMounted(() => {
  if (route.query.deliveryOrderNo) {
    queryParams.value.deliveryOrderNo = route.query.deliveryOrderNo as string;
    queryParams.value.pageNum = 1;
  }
  getList();
});
</script>
