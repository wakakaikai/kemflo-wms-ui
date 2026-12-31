<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.purchaseOrderNumberAlt')" prop="poNumber">
              <el-input v-model="queryParams.poNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.lineItemNumber_701334')" prop="itemNumber">
              <el-input v-model="queryParams.itemNumber" :placeholder="$t('wms.auto.pleaseEnterTheLine_363f7b')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDescription')" prop="materialDesc">
              <el-input v-model="queryParams.materialDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode">
              <el-input v-model="queryParams.supplierCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierName')" prop="supplierName">
              <el-input v-model="queryParams.supplierName" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.deliveryDate')" prop="deliveryDate">
              <el-date-picker
                v-model="queryParams.dateTimeRange"
                type="daterange"
                :shortcuts="shortcuts"
                value-format="YYYY-MM-DD"
                range-separator="-"
                :start-placeholder="$t('common.message.choose', { field: $t('common.label.startDate') })"
                :end-placeholder="$t('common.message.choose', { field: $t('common.label.endDate') })"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
              />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:purchaseOrderDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:purchaseOrderDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:purchaseOrderDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:purchaseOrderDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="purchaseOrderDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('wms.common.purchaseOrder')" align="center" prop="poNumber" min-width="120" />
        <el-table-column :label="$t('common.fields.supplierCode')" align="center" prop="supplierCode" min-width="120" />
        <el-table-column :label="$t('common.fields.supplierName')" align="center" prop="supplierName" min-width="160" show-overflow-tooltip />
        <el-table-column :label="$t('wms.auto.deliveryStatus_bea9f6')" align="center" width="100">
          <template #default="scope">
            <el-tooltip :content="getEarlyDeliveryTooltip(scope.row)" placement="top">
              <el-tag :type="getEarlyDeliveryTagType(scope.row)">
                {{ getEarlyDeliveryText(scope.row) }}
              </el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.lineItem')" align="center" prop="itemNumber" />
        <el-table-column :label="$t('wms.auto.scheduling_76d6bc')" align="center" prop="scheduleNumber" />
        <el-table-column :label="$t('common.fields.materialNumber')" align="center" prop="materialCode" min-width="140" />
        <el-table-column :label="$t('common.fields.materialDescription')" align="left" prop="materialDesc" show-overflow-tooltip min-width="300" />
        <el-table-column :label="$t('wms.auto.shortText_16a1a3')" align="center" prop="shortText" />
        <el-table-column :label="$t('common.fields.deliveryDate')" align="center" prop="deliveryDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.orderQuantity')" align="center" prop="orderQuantity" min-width="100" />
        <el-table-column :label="$t('wms.common.receivedQuantity')" align="center" prop="receivedQuantity" min-width="100" />
        <el-table-column :label="$t('wms.common.openQuantity')" align="center" prop="openQuantity" min-width="100" />
        <el-table-column :label="$t('common.fields.orderUnit')" align="center" prop="orderUnit" />
        <el-table-column :label="$t('common.fields.stockUnit')" align="center" prop="inventoryUnit" />
        <el-table-column :label="$t('common.fields.conversionRatio')" align="center" prop="conversionRatio" />
        <el-table-column :label="$t('common.fields.deletionFlag')" align="center" prop="itemDeleteFlag" />
        <el-table-column :label="$t('wms.auto.returnIndicator_5e3b04')" align="center" prop="returnFlag" />
        <el-table-column :label="$t('wms.auto.completedIndicator_7d674a')" align="center" prop="completedFlag" min-width="100" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:purchaseOrderDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:purchaseOrderDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改采购订单明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="purchaseOrderDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.purchaseOrderNumberAlt')" prop="poNumber">
          <el-input v-model="form.poNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.purchaseOrderNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.lineItemNumber_701334')" prop="itemNumber">
          <el-input v-model="form.itemNumber" :placeholder="$t('wms.auto.pleaseEnterTheLine_363f7b')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="materialDesc">
          <el-input v-model="form.materialDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.shortText_16a1a3')" prop="shortText">
          <el-input v-model="form.shortText" :placeholder="$t('wms.auto.pleaseEnterShortText_cae8cc')" />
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
        <el-form-item :label="$t('wms.auto.returnIndicator_5e3b04')" prop="returnFlag">
          <el-input v-model="form.returnFlag" :placeholder="$t('wms.auto.pleaseEnterTheReturn_0fae58')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.quantityReceived_539f1c')" prop="receivedQuantity">
          <el-input v-model="form.receivedQuantity" :placeholder="$t('wms.auto.pleaseEnterTheQuantity_4c04b5')" />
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
        <el-form-item :label="$t('wms.auto.deleteFlagLDelete_2f379a')" prop="itemDeleteFlag">
          <el-input v-model="form.itemDeleteFlag" :placeholder="$t('wms.auto.pleaseEnterTheDeletion_1060e3')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.completedIndicatorXCompleted_772aee')" prop="completedFlag">
          <el-input v-model="form.completedFlag" :placeholder="$t('wms.auto.pleaseEnterTheCompletion_32def9')" />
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

<script setup name="PurchaseOrderDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPurchaseOrderDetail, getPurchaseOrderDetail, delPurchaseOrderDetail, addPurchaseOrderDetail, updatePurchaseOrderDetail } from '@/api/wms/purchaseOrderDetail';
import { PurchaseOrderDetailVO, PurchaseOrderDetailQuery, PurchaseOrderDetailForm } from '@/api/wms/purchaseOrderDetail/types';
const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const purchaseOrderDetailList = ref<PurchaseOrderDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const purchaseOrderDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PurchaseOrderDetailForm = {
  id: undefined,
  poNumber: undefined,
  itemNumber: undefined,
  materialCode: undefined,
  materialDesc: undefined,
  shortText: undefined,
  deliveryDate: undefined,
  orderQuantity: undefined,
  orderUnit: undefined,
  returnFlag: undefined,
  receivedQuantity: undefined,
  openQuantity: undefined,
  inventoryUnit: undefined,
  conversionRatio: undefined,
  itemDeleteFlag: undefined,
  completedFlag: undefined,
  remark: undefined
};
const data = reactive<PageData<PurchaseOrderDetailForm, PurchaseOrderDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    poNumber: undefined,
    itemNumber: undefined,
    materialCode: undefined,
    materialDesc: undefined,
    supplierCode: undefined,
    supplierName: undefined,
    shortText: undefined,
    deliveryDate: undefined,
    orderQuantity: undefined,
    orderUnit: undefined,
    returnFlag: undefined,
    receivedQuantity: undefined,
    openQuantity: undefined,
    inventoryUnit: undefined,
    conversionRatio: undefined,
    itemDeleteFlag: undefined,
    completedFlag: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    poNumber: [{ required: true, message: requiredFieldMessage('purchaseOrderNumberAlt'), trigger: 'blur' }],
    materialCode: [{ required: true, message: requiredFieldMessage('materialNumber'), trigger: 'blur' }],
    deliveryDate: [{ required: true, message: requiredFieldMessage('deliveryDate'), trigger: 'blur' }]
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

// 获取提前交货标识的文本
const getEarlyDeliveryText = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return '禁止';
  }
  return '允许';
};

// 获取提前交货标识的类型 (red表示禁止, green表示允许)
const getEarlyDeliveryTagType = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return 'danger'; // 红色
  }
  return 'success'; // 绿色
};

// 获取提前交货的提示信息
const getEarlyDeliveryTooltip = (row) => {
  if (isEarlyDeliveryForbidden(row)) {
    return '禁止厂商提前三个工作日交货';
  }
  return '允许提前交货';
};

// 判断是否禁止提前交货
const isEarlyDeliveryForbidden = (row) => {
  // 条件1: 供应商 != 'TWZ0'
  const isSupplierNotTWZ0 = row.supplierCode !== 'TWZ0';

  // 条件2: 项目类别 != '2'
  const isProjectCategoryNot2 = row.projectCategory !== '2';

  // 条件3: 存在交货日期 && 存在最早交货日期
  if (!row.deliveryDate || !row.earlyDeliveryDate) {
    return false;
  }

  // 条件4: 最早交货日期小于当前时间
  const earlyDeliveryDate = new Date(row.earlyDeliveryDate);
  const isPostingTooEarly = earlyDeliveryDate > new Date();

  // 所有条件都满足时，禁止提前交货
  return isSupplierNotTWZ0 && isProjectCategoryNot2 && isPostingTooEarly;
};

/** 查询采购订单明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPurchaseOrderDetail(queryParams.value);
  purchaseOrderDetailList.value = res.rows;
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
  purchaseOrderDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PurchaseOrderDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加采购订单明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PurchaseOrderDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPurchaseOrderDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改采购订单明细';
};

/** 提交按钮 */
const submitForm = () => {
  purchaseOrderDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePurchaseOrderDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPurchaseOrderDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PurchaseOrderDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('purchaseOrderLine', _ids)).finally(() => (loading.value = false));
  await delPurchaseOrderDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/purchaseOrderDetail/export',
    {
      ...queryParams.value
    },
    `purchaseOrderDetail_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  if (route.query && (route.query.poNumber as string)) {
    queryParams.value.poNumber = route.query.poNumber;
  }
  getList();
});
</script>
