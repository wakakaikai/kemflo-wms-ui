<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderId">
              <el-input v-model="queryParams.receiptOrderId" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedQuantity')" prop="planQuantity">
              <el-input v-model="queryParams.planQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receivedQuantity')" prop="realQuantity">
              <el-input v-model="queryParams.realQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.receivedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.unitOfMeasure')" prop="unit">
              <el-input v-model="queryParams.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unitOfMeasure') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receiptStatus')" prop="receiptOrderStatus">
              <el-select v-model="queryParams.receiptOrderStatus" :placeholder="$t('common.message.choose', { field: $t('common.fields.receiptStatus') })" clearable >
                <el-option v-for="dict in wms_receipt_order_status" :key="dict.value" :label="dict.label" :value="dict.value"/>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.assignedWarehouse')" prop="warehouseId">
              <el-input v-model="queryParams.warehouseId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedWarehouse') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.assignedStorageArea')" prop="areaId">
              <el-input v-model="queryParams.areaId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedStorageArea') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.assignedShelf')" prop="rackId">
              <el-input v-model="queryParams.rackId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedShelf') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:receiptOrderDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:receiptOrderDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:receiptOrderDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:receiptOrderDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="receiptOrderDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.receiptNumber')" align="center" prop="receiptOrderId" />
        <el-table-column :label="$t('common.fields.material')" align="center" prop="item" />
        <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" prop="planQuantity" />
        <el-table-column :label="$t('common.fields.receivedQuantity')" align="center" prop="realQuantity" />
        <el-table-column :label="$t('common.fields.unitOfMeasure')" align="center" prop="unit" />
        <el-table-column :label="$t('common.fields.receiptStatus')" align="center" prop="receiptOrderStatus">
          <template #default="scope">
            <dict-tag :options="wms_receipt_order_status" :value="scope.row.receiptOrderStatus"/>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.assignedWarehouse')" align="center" prop="warehouseId" />
        <el-table-column :label="$t('common.fields.assignedStorageArea')" align="center" prop="areaId" />
        <el-table-column :label="$t('common.fields.assignedShelf')" align="center" prop="rackId" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:receiptOrderDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:receiptOrderDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改入库单详情对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="receiptOrderDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderId">
          <el-input v-model="form.receiptOrderId" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.material')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedQuantity')" prop="planQuantity">
          <el-input v-model="form.planQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.receivedQuantity')" prop="realQuantity">
          <el-input v-model="form.realQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.receivedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unitOfMeasure')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unitOfMeasure') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.receiptStatus')" prop="receiptOrderStatus">
          <el-radio-group v-model="form.receiptOrderStatus">
            <el-radio
              v-for="dict in wms_receipt_order_status"
              :key="dict.value"
              :value="parseInt(dict.value)"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.fields.assignedWarehouse')" prop="warehouseId">
          <el-input v-model="form.warehouseId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedWarehouse') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.assignedStorageArea')" prop="areaId">
          <el-input v-model="form.areaId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedStorageArea') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.assignedShelf')" prop="rackId">
          <el-input v-model="form.rackId" :placeholder="$t('common.message.enter', { field: $t('common.fields.assignedShelf') })" />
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

<script setup name="ReceiptOrderDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listReceiptOrderDetail, getReceiptOrderDetail, delReceiptOrderDetail, addReceiptOrderDetail, updateReceiptOrderDetail } from '@/api/wms/receiptOrderDetail';
import { ReceiptOrderDetailVO, ReceiptOrderDetailQuery, ReceiptOrderDetailForm } from '@/api/wms/receiptOrderDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_receipt_order_status } = toRefs<any>(proxy?.useDict('wms_receipt_order_status'));

const receiptOrderDetailList = ref<ReceiptOrderDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const receiptOrderDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ReceiptOrderDetailForm = {
  id: undefined,
  receiptOrderId: undefined,
  item: undefined,
  planQuantity: undefined,
  realQuantity: undefined,
  unit: undefined,
  receiptOrderStatus: undefined,
  warehouseId: undefined,
  areaId: undefined,
  rackId: undefined,
  remark: undefined
}
const data = reactive<PageData<ReceiptOrderDetailForm, ReceiptOrderDetailQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    receiptOrderId: undefined,
    item: undefined,
    planQuantity: undefined,
    realQuantity: undefined,
    unit: undefined,
    receiptOrderStatus: undefined,
    warehouseId: undefined,
    areaId: undefined,
    rackId: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    receiptOrderId: [
      { required: true, message: requiredFieldMessage('receiptNumber'), trigger: "blur" }
    ],
    item: [
      { required: true, message: requiredFieldMessage('material'), trigger: "blur" }
    ],
    planQuantity: [
      { required: true, message: requiredFieldMessage('plannedQuantity'), trigger: "blur" }
    ],
    realQuantity: [
      { required: true, message: requiredFieldMessage('receivedQuantity'), trigger: "blur" }
    ],
    unit: [
      { required: true, message: requiredFieldMessage('unitOfMeasure'), trigger: "blur" }
    ],
    receiptOrderStatus: [
      { required: true, message: requiredFieldMessage('receiptStatus'), trigger: "change" }
    ],
    warehouseId: [
      { required: true, message: requiredFieldMessage('assignedWarehouse'), trigger: "blur" }
    ],
    areaId: [
      { required: true, message: requiredFieldMessage('assignedStorageArea'), trigger: "blur" }
    ],
    rackId: [
      { required: true, message: requiredFieldMessage('assignedShelf'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询入库单详情列表 */
const getList = async () => {
  loading.value = true;
  const res = await listReceiptOrderDetail(queryParams.value);
  receiptOrderDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
}

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  receiptOrderDetailFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: ReceiptOrderDetailVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加入库单详情";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: ReceiptOrderDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getReceiptOrderDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改入库单详情";
}

/** 提交按钮 */
const submitForm = () => {
  receiptOrderDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateReceiptOrderDetail(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addReceiptOrderDetail(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: ReceiptOrderDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('receiptLine', _ids)).finally(() => loading.value = false);
  await delReceiptOrderDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/receiptOrderDetail/export', {
    ...queryParams.value
  }, `receiptOrderDetail_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
