<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
              <el-input v-model="queryParams.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
              <el-input v-model="queryParams.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.barcode')" prop="sfc">
              <el-input v-model="queryParams.sfc" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
              <el-input v-model="queryParams.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.destination')" prop="shipmentDestination">
              <el-input v-model="queryParams.shipmentDestination" :placeholder="$t('common.message.enter', { field: $t('common.label.destination') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <DictRadio v-model="queryParams.status" :radio-data="wms_shipping_detail_status" :show-all="'all'" size="small" @change="handleQuery"></DictRadio>
            </el-form-item>
            <el-form-item :label="$t('common.label.barcodeType')" prop="sfcType">
              <el-select v-model="queryParams.sfcType" :placeholder="$t('common.validation.selectBarcodeType')" clearable @change="handleQuery">
                <el-option v-for="item in sfcTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.scanTime')" prop="dateTimeRange">
              <el-date-picker v-model="queryParams.dateTimeRange" type="datetimerange" :shortcuts="shortcuts" value-format="YYYY-MM-DD HH:mm:ss" range-separator="-" :start-placeholder="$t('common.message.choose', { field: $t('common.label.startDate') })" :end-placeholder="$t('common.message.choose', { field: $t('common.label.endDate') })" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />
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
            <el-button v-hasPermi="['wms:shippingDetail:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingDetail:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingDetail:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingDetail:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>

          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @query-table="getList"></right-toolbar>
          <el-badge :value="total" :max="99999999" color="green" class="ml10 mr20">
            <el-button circle icon="Document" />
          </el-badge>
        </el-row>
      </template>

      <el-table :key="tableKey" v-loading="loading" :data="shippingDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.customerCode')" align="left" prop="customerCode" min-width="120" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.customerName')" align="left" prop="customerName" show-overflow-tooltip />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.barcode')" align="left" prop="sfc" min-width="180" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.quantity')" align="right" prop="quantity" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.label.scanTime')" align="left" prop="dateTime" min-width="180" />
        <el-table-column :label="$t('common.label.status')" align="left" prop="status">
          <template #default="scope">
            <dict-tag :options="wms_shipping_detail_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.workOrderNumber')" align="left" prop="shopOrder" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.material')" align="left" prop="item" min-width="140" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.materialDescription')" align="left" prop="itemDesc" show-overflow-tooltip />
        <el-table-column v-if="columns[8].visible" :label="$t('common.label.customerOrderNo')" align="left" prop="customerNo" />
        <el-table-column v-if="columns[9].visible" :label="$t('wms.common.customerReference')" align="left" prop="customerRef" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.label.barcodeType')" align="center" prop="sfcType">
          <template #default="scope">
            <el-tag v-if="scope.row.sfcType === 1" type="primary" size="small">{{ $t('common.fields.productBarcode') }}</el-tag>
            <el-tag v-else-if="scope.row.sfcType === 2" type="success" size="small">{{ $t('wms.auto.palletBarcode_670722') }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[11].visible" :label="$t('common.label.destination')" align="left" prop="shipmentDestination" />
        <el-table-column v-if="columns[12].visible" :label="$t('common.label.remark')" align="left" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="left" class-name="small-padding fixed-width" fixed="right">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['wms:shippingDetail:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['wms:shippingDetail:remove']" link type="danger" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改出货明细对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="35%" append-to-body>
      <el-form ref="shippingDetailFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item :label="$t('common.label.barcodeType')" prop="sfcType">
          <el-radio-group v-model="form.sfcType" @change="handleSfcTypeChange">
            <el-radio v-for="item in sfcTypeOptions" :key="item.value" :value="item.value" border>
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="sfcLabel" prop="sfc" style="width: 100%">
          <el-input v-model="form.sfc" :placeholder="$t('common.label.enterAValue') + sfcLabel" @keydown.enter.prevent="keyDownTab" />
        </el-form-item>
        <el-form-item v-if="form.id" :label="$t('common.label.scanTime')" prop="dateTime">
          <el-date-picker v-model="form.dateTime" clearable type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.scanTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
          <el-input v-model="form.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
          <el-input v-model="form.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.customerOrderNumber')" prop="customerNo">
          <el-input v-model="form.customerNo" :placeholder="$t('common.message.enter', { field: $t('common.label.customerOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.customerReference')" prop="customerRef">
          <el-input v-model="form.customerRef" :placeholder="$t('common.message.enter', { field: $t('wms.common.customerReference') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.destination')" prop="shipmentDestination">
          <el-input v-model="form.shipmentDestination" :placeholder="$t('wms.auto.pleaseEnterTheShipping_678ff9')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.material')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
          <el-input v-model="form.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" />
        </el-form-item>
        <el-form-item v-if="form.id" :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" maxlength="255" show-word-limit :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm(0)">{{ $t('common.action.save') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ShippingDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShippingDetail, getShippingDetail, delShippingDetail, addShippingDetail, updateShippingDetail } from '@/api/wms/shippingDetail';
import { getShippingNotice } from '@/api/wms/shippingNotice';
import { getShippingCustomerNotice } from '@/api/wms/shippingCustomerNotice';
import { ShippingDetailVO, ShippingDetailQuery, ShippingDetailForm } from '@/api/wms/shippingDetail/types';
import { ref } from 'vue';

/** 条码类型选项 */
const sfcTypeOptions = [
  { label: translateMessage('common.entity.productBarcode'), value: 1 },
  { label: translateMessage('wms.auto.palletBarcode_670722'), value: 2 }
];
/** 条码类型缓存键 */
const SFC_TYPE_CACHE_KEY = 'shippingDetail_sfcType';
/** 根据选中类型动态生成条码标签 */
const sfcLabel = computed(() => {
  const matched = sfcTypeOptions.find((item) => item.value === form.value.sfcType);
  return matched ? matched.label : '条码';
});
const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_shipping_detail_status } = toRefs<any>(proxy?.useDict('wms_shipping_detail_status'));
const shippingDetailList = ref<ShippingDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const multipleValues = ref<ShippingDetailVO[]>([]);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shippingDetailFormRef = ref<ElFormInstance>();
/** 当前出货通知的客户参考，新增时表单被重置后仍要传给后端 */
const shippingNoticeCustomerRef = ref<string>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const tableKey = ref(1);
// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.customerCode'), visible: true },
  { key: 2, label: translateMessage('common.fields.customerName'), visible: true },
  { key: 3, label: translateMessage('common.fields.barcode'), visible: true },
  { key: 4, label: translateMessage('common.fields.quantity'), visible: true },
  { key: 5, label: translateMessage('common.label.scanTime'), visible: true },
  { key: 6, label: translateMessage('common.fields.workOrderNumber'), visible: true },
  { key: 7, label: translateMessage('common.entity.material'), visible: true },
  { key: 8, label: translateMessage('common.fields.materialDescription'), visible: true },
  { key: 9, label: translateMessage('common.label.customerOrderNo'), visible: true },
  { key: 10, label: translateMessage('wms.common.customerReference'), visible: true },
  { key: 11, label: translateMessage('common.label.barcodeType'), visible: true },
  { key: 12, label: translateMessage('common.label.destination'), visible: true },
  { key: 13, label: translateMessage('common.fields.remark'), visible: true }
]);
watch(
  columns,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);
const initFormData: ShippingDetailForm = {
  id: undefined,
  shippingCustomerNoticeId: undefined,
  shippingNoticeId: undefined,
  customerCode: undefined,
  customerName: undefined,
  customerNo: undefined,
  customerRef: undefined,
  shipmentNo: undefined,
  shipmentDestination: undefined,
  item: undefined,
  itemDesc: undefined,
  sfc: undefined,
  dateTime: undefined,
  dateTimeRange: undefined,
  shopOrder: undefined,
  remark: undefined,
  sfcType: Number(localStorage.getItem(SFC_TYPE_CACHE_KEY) || '1')
};
const data = reactive<PageData<ShippingDetailForm, ShippingDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    shippingCustomerNoticeId: undefined,
    shippingNoticeId: undefined,
    customerCode: undefined,
    customerName: undefined,
    customerNo: undefined,
    shipmentNo: undefined,
    shipmentDestination: undefined,
    item: undefined,
    itemDesc: undefined,
    sfc: undefined,
    status: null,
    dateTime: undefined,
    dateTimeRange: [],
    sfcType: undefined,
    shopOrder: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('primaryKey'), trigger: 'blur' }],
    customerCode: [{ required: true, message: requiredFieldMessage('customerCode'), trigger: 'blur' }],
    customerName: [{ required: true, message: requiredFieldMessage('customerName'), trigger: 'blur' }],
    sfc: [{ required: true, message: requiredFieldMessage('barcode'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const shortcuts = [
  {
    text: translateMessage('wms.auto.today_17e83c'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate());
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.yesterday_59c4fc'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastTwoDays_25e5ce'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastThreeDays_a21e40'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 2);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.nearlyAWeek_23d551'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.nearlyAMonth_468bc9'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastThreeMonths_19244f'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  }
];
/** 查询出货明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShippingDetail(queryParams.value);
  shippingDetailList.value = res.rows;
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
  shippingDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ShippingDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
  multipleValues.value = selection;
};

/** 新增按钮操作 */
const handleAdd = async () => {
  reset();
  await getRouterParams();
  form.value.id = null;
  form.value.remark = '';
  dialog.visible = true;
  dialog.title = '添加出货明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShippingDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShippingDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改出货明细';
};

/** 新增出货明细时带上客户参考：优先用表单值，否则用出货通知上的客户参考 */
const buildAddPayload = (): ShippingDetailForm => {
  const customerRef = String(form.value.customerRef ?? '').trim() || shippingNoticeCustomerRef.value;
  return {
    ...form.value,
    customerRef
  };
};

/** 提交按钮 */
const submitForm = (ignoreError: number) => {
  shippingDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      form.value.ignoreError = ignoreError;
      if (form.value.id) {
        await updateShippingDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShippingDetail(buildAddPayload()).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};
/** 条码类型变更 - 缓存用户选择 */
const handleSfcTypeChange = (val: number) => {
  localStorage.setItem(SFC_TYPE_CACHE_KEY, String(val));
};
const keyDownTab = async () => {
  shippingDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (!form.value.id) {
        await addShippingDetail(buildAddPayload()).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
    }
  });
};
/** 删除按钮操作 */
const handleDelete = async (row?: ShippingDetailVO) => {
  const _ids = row?.id || ids.value;
  const sfcList = multipleValues.value.map((item) => item.sfc);
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteBarcode', { ids: sfcList })).finally(() => (loading.value = false));
  await delShippingDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/shippingDetail/export',
    {
      ...queryParams.value
    },
    `shippingDetail_${getExportTimestamp()}.xlsx`
  );
};
/** 获取路由数据 */
const getRouterParams = async () => {
  if (route.params && (route.params.shippingNoticeId as string)) {
    if (route.params.type === '1') {
      queryParams.value.shippingCustomerNoticeId = route.params.shippingNoticeId;
      form.value.shippingCustomerNoticeId = route.params.shippingNoticeId;
      const res = await getShippingCustomerNotice(queryParams.value.shippingCustomerNoticeId);
      form.value.customerCode = res.data.customerCode;
      form.value.customerName = res.data.customerName;
    }
    if (route.params.type === '2') {
      queryParams.value.shippingNoticeId = route.params.shippingNoticeId;
      form.value.shippingNoticeId = route.params.shippingNoticeId;
      const res = await getShippingNotice(queryParams.value.shippingNoticeId);
      form.value.customerCode = res.data.customerCode;
      form.value.customerName = res.data.customerName;
      form.value.customerNo = res.data.customerNo;
      form.value.shipmentDestination = res.data.shipmentDestination;
      form.value.item = res.data.item;
      form.value.itemDesc = res.data.itemDesc;
      form.value.shippingCustomerNoticeId = res.data.shippingCustomerNoticeId;
      shippingNoticeCustomerRef.value = res.data.customerRef;
      form.value.customerRef = res.data.customerRef;
    }
  }
  form.value.sfcType = Number(localStorage.getItem(SFC_TYPE_CACHE_KEY) || 1);
};
onMounted(() => {
  getRouterParams();
  getList();
});
</script>
<style lang="scss" scoped>
.el-popper.is-customized {
  /* Set padding to ensure the height is 32px */
  padding: 6px 12px;
  background: linear-gradient(90deg, rgb(159, 229, 151), rgb(204, 229, 129));
}

.el-popper.is-customized .el-popper__arrow::before {
  background: linear-gradient(45deg, #b2e68d, #bce689);
  right: 0;
}
</style>
