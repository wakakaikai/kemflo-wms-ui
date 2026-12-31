<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo">
              <el-input v-model="queryParams.deliveryOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryNumber') })" clearable @keydown.tab.prevent="handleQuery" @keydown.enter.prevent="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:deliveryOrder:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:deliveryOrder:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:deliveryOrder:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:deliveryOrder:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="deliveryOrderList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('common.fields.deliveryNumber')" align="center" prop="deliveryOrderNo" width="150">
          <template #default="scope">
            <router-link :to="'/basic/warehouse/deliveryOrderDetail?deliveryOrderNo=' + scope.row.deliveryOrderNo" class="link-type">
              <span>{{ scope.row.deliveryOrderNo }}</span>
            </router-link>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.customerNumber')" align="center" prop="customerNo" />
        <el-table-column :label="$t('common.fields.soldToParty')" align="center" prop="recipient" />
        <el-table-column :label="$t('common.fields.salesOrganization')" align="center" prop="salesOrg" />
        <el-table-column :label="$t('common.fields.receivingPoint')" align="center" prop="shippingPoint" />
        <el-table-column :label="$t('common.fields.shippingConditions')" align="center" prop="shippingCondition" />
        <el-table-column :label="$t('common.fields.documentType')" align="center" prop="docType" />
        <el-table-column :label="$t('common.fields.deliveryDate')" align="center" prop="deliveryDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.pickingDate')" align="center" prop="pickingDate" width="180" />
        <el-table-column :label="$t('common.fields.loadingDate')" align="center" prop="loadingDate" width="180" />
        <el-table-column :label="$t('common.fields.transportPlanningDate')" align="center" prop="transportPlanDate" width="180" />
        <el-table-column :label="$t('common.fields.shippingDate')" align="center" prop="goodsIssueDate" width="180" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:deliveryOrder:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:deliveryOrder:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改STO交货单对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="deliveryOrderFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.deliveryNumber')" prop="deliveryOrderNo">
          <el-input v-model="form.deliveryOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.deliveryNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerNumber')" prop="customerNo">
          <el-input v-model="form.customerNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.soldToParty')" prop="recipient">
          <el-input v-model="form.recipient" :placeholder="$t('common.message.enter', { field: $t('common.fields.soldToParty') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.salesOrganization')" prop="salesOrg">
          <el-input v-model="form.salesOrg" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrganization') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.receivingPoint')" prop="shippingPoint">
          <el-input v-model="form.shippingPoint" :placeholder="$t('common.message.enter', { field: $t('common.fields.receivingPoint') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.shippingConditions')" prop="shippingCondition">
          <el-input v-model="form.shippingCondition" :placeholder="$t('common.message.enter', { field: $t('common.fields.shippingConditions') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.pickingDate')" prop="pickingDate">
          <el-date-picker clearable v-model="form.pickingDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.pickingDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.loadingDate')" prop="loadingDate">
          <el-date-picker clearable v-model="form.loadingDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.loadingDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.deliveryDate')" prop="deliveryDate">
          <el-date-picker clearable v-model="form.deliveryDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.deliveryDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.transportPlanningDate')" prop="transportPlanDate">
          <el-date-picker clearable v-model="form.transportPlanDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.transportPlanningDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.shippingDate')" prop="goodsIssueDate">
          <el-date-picker clearable v-model="form.goodsIssueDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.shippingDate') })"> </el-date-picker>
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

<script setup name="DeliveryOrder" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listDeliveryOrder, getDeliveryOrder, delDeliveryOrder, addDeliveryOrder, updateDeliveryOrder } from '@/api/wms/deliveryOrder';
import { DeliveryOrderVO, DeliveryOrderQuery, DeliveryOrderForm } from '@/api/wms/deliveryOrder/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const deliveryOrderList = ref<DeliveryOrderVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const deliveryOrderFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: DeliveryOrderForm = {
  id: undefined,
  deliveryOrderNo: undefined,
  customerNo: undefined,
  recipient: undefined,
  salesOrg: undefined,
  shippingPoint: undefined,
  shippingCondition: undefined,
  docType: undefined,
  pickingDate: undefined,
  loadingDate: undefined,
  deliveryDate: undefined,
  transportPlanDate: undefined,
  goodsIssueDate: undefined,
  remark: undefined
};
const data = reactive<PageData<DeliveryOrderForm, DeliveryOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    deliveryOrderNo: undefined,
    customerNo: undefined,
    recipient: undefined,
    salesOrg: undefined,
    shippingPoint: undefined,
    shippingCondition: undefined,
    docType: undefined,
    pickingDate: undefined,
    loadingDate: undefined,
    deliveryDate: undefined,
    transportPlanDate: undefined,
    goodsIssueDate: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    deliveryOrderNo: [{ required: true, message: requiredFieldMessage('deliveryNumber'), trigger: 'blur' }],
    customerNo: [{ required: true, message: requiredFieldMessage('customerNumber'), trigger: 'blur' }],
    recipient: [{ required: true, message: requiredFieldMessage('soldToParty'), trigger: 'blur' }],
    salesOrg: [{ required: true, message: requiredFieldMessage('salesOrganization'), trigger: 'blur' }],
    shippingPoint: [{ required: true, message: requiredFieldMessage('receivingPoint'), trigger: 'blur' }],
    shippingCondition: [{ required: true, message: requiredFieldMessage('shippingConditions'), trigger: 'blur' }],
    docType: [{ required: true, message: requiredFieldMessage('documentType'), trigger: 'change' }],
    pickingDate: [{ required: true, message: requiredFieldMessage('pickingDate'), trigger: 'blur' }],
    loadingDate: [{ required: true, message: requiredFieldMessage('loadingDate'), trigger: 'blur' }],
    deliveryDate: [{ required: true, message: requiredFieldMessage('deliveryDate'), trigger: 'blur' }],
    transportPlanDate: [{ required: true, message: requiredFieldMessage('transportPlanningDate'), trigger: 'blur' }],
    goodsIssueDate: [{ required: true, message: requiredFieldMessage('shippingDate'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询STO交货单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listDeliveryOrder(queryParams.value);
  deliveryOrderList.value = res.rows;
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
  deliveryOrderFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: DeliveryOrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加STO交货单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: DeliveryOrderVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getDeliveryOrder(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改STO交货单';
};

/** 提交按钮 */
const submitForm = () => {
  deliveryOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateDeliveryOrder(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addDeliveryOrder(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: DeliveryOrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('stoDelivery', _ids)).finally(() => (loading.value = false));
  await delDeliveryOrder(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/deliveryOrder/export',
    {
      ...queryParams.value
    },
    `deliveryOrder_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
