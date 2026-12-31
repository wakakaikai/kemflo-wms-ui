<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.salesOrderNumber')" prop="salesOrderNo">
              <HistoryInput v-model="queryParams.salesOrderNo" :config="salesOrderNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.salesOrder.documentDate')" prop="voucherDate">
              <el-date-picker clearable v-model="queryParams.voucherDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('wms.salesOrder.documentDate') })" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.customerReference')" prop="customerRef">
              <HistoryInput v-model="queryParams.customerRef" :config="customerRefConfig" :placeholder="$t('common.message.enter', { field: $t('wms.common.customerReference') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:salesOrder:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:salesOrder:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:salesOrder:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:salesOrder:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table :key="tableKey" v-loading="loading" :data="salesOrderList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.salesOrderNumber')" align="center" prop="salesOrderNo">
          <template #default="scope">
            <router-link :to="'/basic/warehouse/salesOrderDetail?salesOrderNo=' + scope.row.salesOrderNo" class="link-type">
              <span>{{ scope.row.salesOrderNo }}</span>
            </router-link>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[1].visible" :label="$t('wms.salesOrder.documentDate')" align="center" prop="voucherDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.voucherDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.documentType')" align="center" prop="voucherType" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.salesOrganization')" align="center" prop="salesOrg" />
        <el-table-column v-if="columns[4].visible" :label="$t('wms.auto.distributionChannel_9cf012')" align="center" prop="salesChannel" />
        <el-table-column v-if="columns[5].visible" :label="$t('wms.auto.productGroup_d8324b')" align="center" prop="productGroup" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.soldToParty')" align="center" prop="sellerParty" />
        <el-table-column v-if="columns[7].visible" :label="$t('wms.common.customerReference')" align="center" prop="customerRef" />
        <el-table-column v-if="columns[8].visible" :label="$t('wms.auto.customerReferenceDate_5a3f1d')" align="center" prop="customerRefDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.customerRefDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:salesOrder:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:salesOrder:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改销售订单对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="salesOrderFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.salesOrderNumber')" prop="salesOrderNo">
          <el-input v-model="form.salesOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.salesOrder.documentDate')" prop="voucherDate">
          <el-date-picker clearable v-model="form.voucherDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('wms.salesOrder.documentDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.salesOrganization')" prop="salesOrg">
          <el-input v-model="form.salesOrg" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrganization') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.distributionChannel_9cf012')" prop="salesChannel">
          <el-input v-model="form.salesChannel" :placeholder="$t('wms.auto.pleaseEnterTheDistribution_828e90')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.productGroup_d8324b')" prop="productGroup">
          <el-input v-model="form.productGroup" :placeholder="$t('wms.auto.pleaseEnterTheProduct_990b25')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.soldToParty')" prop="sellerParty">
          <el-input v-model="form.sellerParty" :placeholder="$t('common.message.enter', { field: $t('common.fields.soldToParty') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.customerReference')" prop="customerRef">
          <el-input v-model="form.customerRef" :placeholder="$t('common.message.enter', { field: $t('wms.common.customerReference') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.customerReferenceDate_5a3f1d')" prop="customerRefDate">
          <el-date-picker clearable v-model="form.customerRefDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('wms.auto.pleaseSelectTheCustomer_f7207a')"> </el-date-picker>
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

<script setup name="SalesOrder" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listSalesOrder, getSalesOrder, delSalesOrder, addSalesOrder, updateSalesOrder } from '@/api/wms/salesOrder';
import { SalesOrderVO, SalesOrderQuery, SalesOrderForm } from '@/api/wms/salesOrder/types';
import HistoryInput from '@/components/HistoryInput/index.vue';
import type { HistoryConfig } from '@/types/history';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const salesOrderList = ref<SalesOrderVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const salesOrderFormRef = ref<ElFormInstance>();

const tableKey = ref(1);
// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.salesOrderNumber'), visible: true },
  { key: 2, label: translateMessage('wms.salesOrder.documentDate'), visible: true },
  { key: 3, label: translateMessage('common.fields.documentType'), visible: true },
  { key: 4, label: translateMessage('common.fields.salesOrganization'), visible: true },
  { key: 5, label: translateMessage('wms.auto.distributionChannel_9cf012'), visible: true },
  { key: 6, label: translateMessage('wms.auto.productGroup_d8324b'), visible: true },
  { key: 7, label: translateMessage('common.fields.soldToParty'), visible: true },
  { key: 8, label: translateMessage('wms.common.customerReference'), visible: true },
  { key: 9, label: translateMessage('wms.auto.customerReferenceDate_5a3f1d'), visible: true }
]);
watch(
  columns,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SalesOrderForm = {
  id: undefined,
  salesOrderNo: undefined,
  voucherDate: undefined,
  voucherType: undefined,
  salesOrg: undefined,
  salesChannel: undefined,
  productGroup: undefined,
  sellerParty: undefined,
  customerRef: undefined,
  customerRefDate: undefined
};
const data = reactive<PageData<SalesOrderForm, SalesOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    salesOrderNo: undefined,
    voucherDate: undefined,
    voucherType: undefined,
    salesOrg: undefined,
    salesChannel: undefined,
    productGroup: undefined,
    sellerParty: undefined,
    customerRef: undefined,
    customerRefDate: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    salesOrderNo: [{ required: true, message: requiredFieldMessage('salesOrderNumber'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 销售订单号历史配置 */
const salesOrderNoConfig: HistoryConfig = {
  key: 'salesOrderNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'salesOrder',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

/** 客户参考历史配置 */
const customerRefConfig: HistoryConfig = {
  key: 'customerRef',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'salesOrder',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

/** 查询销售订单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSalesOrder(queryParams.value);
  salesOrderList.value = res.rows;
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
  salesOrderFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: SalesOrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加销售订单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: SalesOrderVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getSalesOrder(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改销售订单';
};

/** 提交按钮 */
const submitForm = () => {
  salesOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSalesOrder(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addSalesOrder(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: SalesOrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('salesOrder', _ids)).finally(() => (loading.value = false));
  await delSalesOrder(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/salesOrder/export',
    {
      ...queryParams.value
    },
    `salesOrder_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
<style lang="scss" scoped>
/* 解决搜索区使用历史记录功能时被遮挡问题 */
:deep(.el-card) {
  overflow: visible !important;
}
</style>
