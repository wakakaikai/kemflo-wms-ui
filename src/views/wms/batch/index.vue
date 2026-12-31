<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
              <el-input v-model="queryParams.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplierBatchNumber')" prop="supplierBatchNo">
              <el-input v-model="queryParams.supplierBatchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierBatchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.rootBatchNumber')" prop="rootBatchCode">
              <el-input v-model="queryParams.rootBatchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.rootBatchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receiptDate')" prop="receivedDate">
              <el-date-picker clearable v-model="queryParams.receivedDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptDate') })" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.expiryDate')" prop="expirationDate">
              <el-date-picker clearable v-model="queryParams.expirationDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.expiryDate') })" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
              <el-input v-model="queryParams.businessCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.sourceDocumentNumber')" prop="orderNo">
              <el-input v-model="queryParams.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.sourceDocumentNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
              <el-input v-model="queryParams.warehouseCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
              <el-input v-model="queryParams.areaCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:batch:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:batch:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:batch:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:batch:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="batchList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
<!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="itemCode" fixed="left" min-width="150" />
        <el-table-column :label="$t('common.fields.materialName')" align="center" prop="itemName" fixed="left" max-width="200" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.quantity')" align="center" prop="quantity" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column :label="$t('common.fields.supplierBatch')" align="center" prop="supplierBatchNo" min-width="110" />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" min-width="110" />
        <el-table-column :label="$t('common.fields.rootBatchNumber')" align="center" prop="rootBatchCode" min-width="110" />
        <el-table-column :label="$t('common.fields.sequenceNumber')" align="center" prop="sequence" />
        <el-table-column :label="$t('wms.auto.batchStatus_81f05c')" align="center" prop="batchStatus" />
        <el-table-column :label="$t('common.fields.receiptDate')" align="center" prop="receivedDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.receivedDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.expiryDate')" align="center" prop="expirationDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.expirationDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
        <el-table-column :label="$t('common.fields.partnerName')" align="center" prop="businessName" />
        <el-table-column :label="$t('wms.auto.orderNumberType_78e219')" align="center" prop="orderType" />
        <el-table-column :label="$t('common.fields.sourceDocumentNumber')" align="center" prop="orderNo" />
        <el-table-column :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column :label="$t('common.fields.warehouseName')" align="center" prop="warehouseName" />
        <el-table-column :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column :label="$t('common.fields.storageAreaName')" align="center" prop="areaName" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.locationName')" align="center" prop="locationName" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:batch:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:batch:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改批次对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="batchFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="quantity">
          <el-input v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.supplierBatchNumber')" prop="supplierBatchNo">
          <el-input v-model="form.supplierBatchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.supplierBatchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.rootBatchNumber')" prop="rootBatchCode">
          <el-input v-model="form.rootBatchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.rootBatchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumber')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.receiptDate')" prop="receivedDate">
          <el-date-picker clearable v-model="form.receivedDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.expiryDate')" prop="expirationDate">
          <el-date-picker clearable v-model="form.expirationDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.expiryDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
          <el-input v-model="form.businessCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.partnerName')" prop="businessName">
          <el-input v-model="form.businessName" :placeholder="$t('common.message.enter', { field: $t('common.fields.partnerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sourceDocumentNumber')" prop="orderNo">
          <el-input v-model="form.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.sourceDocumentNumber') })" />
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

<script setup name="Batch" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listBatch, getBatch, delBatch, addBatch, updateBatch } from '@/api/wms/batch';
import { BatchVO, BatchQuery, BatchForm } from '@/api/wms/batch/types';
import { dayjs } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const batchList = ref<BatchVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const batchFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: BatchForm = {
  id: undefined,
  itemCode: undefined,
  itemName: undefined,
  quantity: undefined,
  unit: undefined,
  supplierBatchNo: undefined,
  batchCode: undefined,
  rootBatchCode: undefined,
  sequence: undefined,
  batchStatus: undefined,
  receivedDate: undefined,
  expirationDate: undefined,
  businessCode: undefined,
  businessName: undefined,
  orderType: undefined,
  orderNo: undefined,
  warehouseCode: undefined,
  warehouseName: undefined,
  areaCode: undefined,
  areaName: undefined,
  locationCode: undefined,
  locationName: undefined,
  remark: undefined
};
const data = reactive<PageData<BatchForm, BatchQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    itemCode: undefined,
    itemName: undefined,
    quantity: undefined,
    unit: undefined,
    supplierBatchNo: undefined,
    batchCode: undefined,
    rootBatchCode: undefined,
    sequence: undefined,
    batchStatus: undefined,
    receivedDate: undefined,
    expirationDate: undefined,
    businessCode: undefined,
    businessName: undefined,
    orderType: undefined,
    orderNo: undefined,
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
    itemCode: [{ required: true, message: requiredFieldMessage('materialCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialName'), trigger: 'blur' }],
    quantity: [{ required: true, message: requiredFieldMessage('quantity'), trigger: 'blur' }],
    unit: [{ required: true, message: requiredFieldMessage('unit'), trigger: 'blur' }],
    supplierBatchNo: [{ required: true, message: requiredFieldMessage('supplierBatchNumber'), trigger: 'blur' }],
    batchCode: [{ required: true, message: requiredFieldMessage('batchNumber'), trigger: 'blur' }],
    rootBatchCode: [{ required: true, message: requiredFieldMessage('rootBatchNumber'), trigger: 'blur' }],
    sequence: [{ required: true, message: requiredFieldMessage('sequenceNumber'), trigger: 'blur' }],

    receivedDate: [{ required: true, message: requiredFieldMessage('receiptDate'), trigger: 'blur' }],
    expirationDate: [{ required: true, message: requiredFieldMessage('expiryDate'), trigger: 'blur' }],
    businessCode: [{ required: true, message: requiredFieldMessage('businessPartner'), trigger: 'blur' }],
    businessName: [{ required: true, message: requiredFieldMessage('partnerName'), trigger: 'blur' }],

    orderNo: [{ required: true, message: requiredFieldMessage('sourceDocumentNumber'), trigger: 'blur' }],
    warehouseCode: [{ required: true, message: requiredFieldMessage('warehouseCode'), trigger: 'blur' }],
    warehouseName: [{ required: true, message: requiredFieldMessage('warehouseName'), trigger: 'blur' }],
    areaCode: [{ required: true, message: requiredFieldMessage('storageAreaCode'), trigger: 'blur' }],
    areaName: [{ required: true, message: requiredFieldMessage('storageAreaName'), trigger: 'blur' }],
    locationCode: [{ required: true, message: requiredFieldMessage('locationCode'), trigger: 'blur' }],
    locationName: [{ required: true, message: requiredFieldMessage('locationName'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询批次列表 */
const getList = async () => {
  loading.value = true;
  if (queryParams.value.receivedDate) {
    queryParams.value.receivedDate = dayjs(queryParams.value.receivedDate).format('YYYY-MM-DD HH:mm:ss');
  }
  if (queryParams.value.expirationDate) {
    queryParams.value.expirationDate = dayjs(queryParams.value.expirationDate).format('YYYY-MM-DD HH:mm:ss');
  }
  const res = await listBatch(queryParams.value);
  batchList.value = res.rows;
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
  batchFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: BatchVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加批次';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: BatchVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getBatch(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改批次';
};

/** 提交按钮 */
const submitForm = () => {
  batchFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateBatch(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addBatch(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: BatchVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('batch', _ids)).finally(() => (loading.value = false));
  await delBatch(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/batch/export',
    {
      ...queryParams.value
    },
    `batch_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
