<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.taskId')" prop="taskId">
              <el-input v-model="queryParams.taskId" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.pickingTaskDetail.taskNumber')" prop="taskNo">
              <el-input v-model="queryParams.taskNo" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.taskNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.planId')" prop="planId">
              <el-input v-model="queryParams.planId" :placeholder="$t('common.message.enter', { field: $t('wms.common.planId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.pickingTaskDetail.allocationDetailId')" prop="allocationDetailId">
              <el-input v-model="queryParams.allocationDetailId" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.allocationDetailId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
              <el-input v-model="queryParams.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.pickingTaskDetail.pickedQuantity')" prop="pickedQuantity">
              <el-input v-model="queryParams.pickedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.pickedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.pickingSequence')" prop="pickSequence">
              <el-input v-model="queryParams.pickSequence" :placeholder="$t('common.message.enter', { field: $t('wms.common.pickingSequence') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.pickingTaskDetail.pickerId')" prop="pickerId">
              <el-input v-model="queryParams.pickerId" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.pickerId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.pickingTaskDetail.pickingTime')" prop="pickTime">
              <el-date-picker clearable
                v-model="queryParams.pickTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('wms.pickingTaskDetail.pickingTime') })"
              />
            </el-form-item>
            <el-form-item :label="$t('wms.common.confirmationTime')" prop="confirmTime">
              <el-date-picker clearable
                v-model="queryParams.confirmTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('wms.common.confirmationTime') })"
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:pickingTaskDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:pickingTaskDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:pickingTaskDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:pickingTaskDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="pickingTaskDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.taskId')" align="center" prop="taskId" />
        <el-table-column :label="$t('wms.pickingTaskDetail.taskNumber')" align="center" prop="taskNo" />
        <el-table-column :label="$t('wms.common.planId')" align="center" prop="planId" />
        <el-table-column :label="$t('wms.pickingTaskDetail.allocationDetailId')" align="center" prop="allocationDetailId" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="materialCode" />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.requiredQuantity')" align="center" prop="requiredQuantity" />
        <el-table-column :label="$t('wms.pickingTaskDetail.pickedQuantity')" align="center" prop="pickedQuantity" />
        <el-table-column :label="$t('wms.common.pickingSequence')" align="center" prop="pickSequence" />
        <el-table-column :label="$t('wms.auto.pickingStatusPendingPending_1d7ee3')" align="center" prop="pickStatus" />
        <el-table-column :label="$t('wms.pickingTaskDetail.pickerId')" align="center" prop="pickerId" />
        <el-table-column :label="$t('wms.pickingTaskDetail.pickingTime')" align="center" prop="pickTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.pickTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.common.confirmationTime')" align="center" prop="confirmTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.confirmTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:pickingTaskDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:pickingTaskDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改拣货任务明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="pickingTaskDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.taskId')" prop="taskId">
          <el-input v-model="form.taskId" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskId') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.pickingTaskDetail.taskNumber')" prop="taskNo">
          <el-input v-model="form.taskNo" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.taskNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.planId')" prop="planId">
          <el-input v-model="form.planId" :placeholder="$t('common.message.enter', { field: $t('wms.common.planId') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.pickingTaskDetail.allocationDetailId')" prop="allocationDetailId">
          <el-input v-model="form.allocationDetailId" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.allocationDetailId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
          <el-input v-model="form.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.pickingTaskDetail.pickedQuantity')" prop="pickedQuantity">
          <el-input v-model="form.pickedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.pickedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.pickingSequence')" prop="pickSequence">
          <el-input v-model="form.pickSequence" :placeholder="$t('common.message.enter', { field: $t('wms.common.pickingSequence') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.pickingTaskDetail.pickerId')" prop="pickerId">
          <el-input v-model="form.pickerId" :placeholder="$t('common.message.enter', { field: $t('wms.pickingTaskDetail.pickerId') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.pickingTaskDetail.pickingTime')" prop="pickTime">
          <el-date-picker clearable
            v-model="form.pickTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('wms.pickingTaskDetail.pickingTime') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('wms.common.confirmationTime')" prop="confirmTime">
          <el-date-picker clearable
            v-model="form.confirmTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('wms.common.confirmationTime') })">
          </el-date-picker>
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

<script setup name="PickingTaskDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listPickingTaskDetail, getPickingTaskDetail, delPickingTaskDetail, addPickingTaskDetail, updatePickingTaskDetail } from '@/api/wms/pickingTaskDetail';
import { PickingTaskDetailVO, PickingTaskDetailQuery, PickingTaskDetailForm } from '@/api/wms/pickingTaskDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const pickingTaskDetailList = ref<PickingTaskDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const pickingTaskDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PickingTaskDetailForm = {
  id: undefined,
  taskId: undefined,
  taskNo: undefined,
  planId: undefined,
  allocationDetailId: undefined,
  workOrderNo: undefined,
  materialCode: undefined,
  batchCode: undefined,
  locationCode: undefined,
  requiredQuantity: undefined,
  pickedQuantity: undefined,
  pickSequence: undefined,
  pickStatus: undefined,
  pickerId: undefined,
  pickTime: undefined,
  confirmTime: undefined,
  remark: undefined,
}
const data = reactive<PageData<PickingTaskDetailForm, PickingTaskDetailQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    taskId: undefined,
    taskNo: undefined,
    planId: undefined,
    allocationDetailId: undefined,
    workOrderNo: undefined,
    materialCode: undefined,
    batchCode: undefined,
    locationCode: undefined,
    requiredQuantity: undefined,
    pickedQuantity: undefined,
    pickSequence: undefined,
    pickStatus: undefined,
    pickerId: undefined,
    pickTime: undefined,
    confirmTime: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    taskId: [
      { required: true, message: requiredFieldMessage('taskId'), trigger: "blur" }
    ],
    taskNo: [
      { required: true, message: validationMessage('common.validation.taskNumberRequired'), trigger: "blur" }
    ],
    planId: [
      { required: true, message: validationMessage('common.validation.planIdRequired'), trigger: "blur" }
    ],
    allocationDetailId: [
      { required: true, message: validationMessage('common.validation.allocationLineIdRequired'), trigger: "blur" }
    ],
    workOrderNo: [
      { required: true, message: requiredFieldMessage('workOrderNumber'), trigger: "blur" }
    ],
    materialCode: [
      { required: true, message: requiredFieldMessage('materialCode'), trigger: "blur" }
    ],
    batchCode: [
      { required: true, message: requiredFieldMessage('batchNumber'), trigger: "blur" }
    ],
    locationCode: [
      { required: true, message: requiredFieldMessage('locationCode'), trigger: "blur" }
    ],
    requiredQuantity: [
      { required: true, message: requiredFieldMessage('requiredQuantity'), trigger: "blur" }
    ],
    pickedQuantity: [
      { required: true, message: validationMessage('common.validation.pickedQuantityRequired'), trigger: "blur" }
    ],
    pickSequence: [
      { required: true, message: validationMessage('common.validation.pickingOrderRequired'), trigger: "blur" }
    ],
    pickStatus: [
      { required: true, message: validationMessage('common.validation.pickingStatusRequiredPendingPicking'), trigger: "change" }
    ],
    pickerId: [
      { required: true, message: validationMessage('common.validation.pickerIdRequired'), trigger: "blur" }
    ],
    pickTime: [
      { required: true, message: validationMessage('common.validation.pickingTimeRequired'), trigger: "blur" }
    ],
    confirmTime: [
      { required: true, message: validationMessage('common.validation.confirmationTimeRequired'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询拣货任务明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPickingTaskDetail(queryParams.value);
  pickingTaskDetailList.value = res.rows;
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
  pickingTaskDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PickingTaskDetailVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加拣货任务明细";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: PickingTaskDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getPickingTaskDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改拣货任务明细";
}

/** 提交按钮 */
const submitForm = () => {
  pickingTaskDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePickingTaskDetail(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addPickingTaskDetail(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: PickingTaskDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('pickingTaskLine', _ids)).finally(() => loading.value = false);
  await delPickingTaskDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/pickingTaskDetail/export', {
    ...queryParams.value
  }, `pickingTaskDetail_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
