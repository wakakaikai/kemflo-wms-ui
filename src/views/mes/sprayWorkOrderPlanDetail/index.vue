<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enterWorkOrderNumber')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.previousItemNumber')" prop="oldMaterialCode">
              <el-input v-model="queryParams.oldMaterialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.previousItemNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:sprayWorkOrderPlanDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:sprayWorkOrderPlanDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:sprayWorkOrderPlanDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:sprayWorkOrderPlanDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="sprayWorkOrderPlanDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.taskId')" align="center" prop="taskId" />
        <!--        <el-table-column label="排程序号" align="center" prop="seq" />-->
        <el-table-column :label="$t('mes.sprayWorkOrderPlanDetail.originalOrder')" align="center" prop="originSeq" />
        <el-table-column :label="$t('mes.common.plannedDate')" align="center" prop="planDate" />
        <el-table-column :label="$t('mes.common.line')" align="center" prop="line" />
        <el-table-column :label="$t('mes.common.shift')" align="center" prop="shift" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.materialNumber')" align="center" prop="materialCode" />
        <el-table-column :label="$t('common.fields.previousItemNumber')" align="center" prop="oldMaterialCode" />
        <el-table-column :label="$t('common.fields.materialDescription')" align="center" prop="materialName" />
        <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" prop="planQty" />
        <el-table-column :label="$t('common.fields.standardCapacity')" align="center" prop="standardCapacity" />
        <el-table-column :label="$t('mes.common.theoreticalTime')" align="center" prop="theoryTime" />
        <el-table-column :label="$t('common.label.operations')" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlanDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlanDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改涂装工单计划明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="sprayWorkOrderPlanDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.taskId')" prop="taskId">
          <el-input v-model="form.taskId" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskId') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.sprayWorkOrderPlanDetail.scheduleSequence')" prop="seq">
          <el-input v-model="form.seq" :placeholder="$t('common.message.enter', { field: $t('mes.sprayWorkOrderPlanDetail.scheduleSequence') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.sprayWorkOrderPlanDetail.originalOrder')" prop="originSeq">
          <el-input v-model="form.originSeq" :placeholder="$t('common.message.enter', { field: $t('mes.sprayWorkOrderPlanDetail.originalOrder') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.plannedDate')" prop="planDate">
          <el-input v-model="form.planDate" :placeholder="$t('common.message.enter', { field: $t('mes.common.plannedDate') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.line')" prop="line">
          <el-input v-model="form.line" :placeholder="$t('common.message.enter', { field: $t('mes.common.line') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.shift')" prop="shift">
          <el-input v-model="form.shift" :placeholder="$t('common.message.enter', { field: $t('mes.common.shift') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enterWorkOrderNumber')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.previousItemNumber')" prop="oldMaterialCode">
          <el-input v-model="form.oldMaterialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.previousItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="materialName">
          <el-input v-model="form.materialName" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedQuantity')" prop="planQty">
          <el-input v-model="form.planQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.standardCapacity')" prop="standardCapacity">
          <el-input v-model="form.standardCapacity" :placeholder="$t('common.message.enter', { field: $t('common.fields.standardCapacity') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.theoreticalTime')" prop="theoryTime">
          <el-input v-model="form.theoryTime" :placeholder="$t('common.message.enter', { field: $t('mes.common.theoreticalTime') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.sprayWorkOrderPlanDetail.actualHours')" prop="actualTime">
          <el-input v-model="form.actualTime" :placeholder="$t('common.message.enter', { field: $t('mes.sprayWorkOrderPlanDetail.actualHours') })" />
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

<script setup name="SprayWorkOrderPlanDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { requiredFieldMessage, translateDialogTitle, translateMessage, translateRouteTitle } from '@/utils/i18n';
import { useRoute } from 'vue-router';
import { addSprayWorkOrderPlanDetail, delSprayWorkOrderPlanDetail, getSprayWorkOrderPlanDetail, listSprayWorkOrderPlanDetail, updateSprayWorkOrderPlanDetail } from '@/api/mes/sprayWorkOrderPlanDetail';
import { SprayWorkOrderPlanDetailForm, SprayWorkOrderPlanDetailQuery, SprayWorkOrderPlanDetailVO } from '@/api/mes/sprayWorkOrderPlanDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const sprayWorkOrderPlanDetailList = ref<SprayWorkOrderPlanDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const sprayWorkOrderPlanDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SprayWorkOrderPlanDetailForm = {
  id: undefined,
  taskId: undefined,
  reportId: undefined,
  seq: undefined,
  originSeq: undefined,
  planDate: undefined,
  line: undefined,
  shift: undefined,
  workOrderNo: undefined,
  materialCode: undefined,
  oldMaterialCode: undefined,
  materialName: undefined,
  planQty: undefined,
  standardCapacity: undefined,
  theoryTime: undefined,
  actualTime: undefined,
  startTime: undefined,
  endTime: undefined,
  weight: undefined,
  oee: undefined,
  kind: undefined,
  isManual: undefined,
  goodQty: undefined,
  defectQty: undefined,
  calcType: undefined
};
const data = reactive<PageData<SprayWorkOrderPlanDetailForm, SprayWorkOrderPlanDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    taskId: undefined,
    reportId: undefined,
    seq: undefined,
    originSeq: undefined,
    planDate: undefined,
    line: undefined,
    shift: undefined,
    workOrderNo: undefined,
    materialCode: undefined,
    oldMaterialCode: undefined,
    materialName: undefined,
    planQty: undefined,
    standardCapacity: undefined,
    theoryTime: undefined,
    actualTime: undefined,
    startTime: undefined,
    endTime: undefined,
    weight: undefined,
    oee: undefined,
    kind: undefined,
    isManual: undefined,
    goodQty: undefined,
    defectQty: undefined,
    calcType: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('primaryKey'), trigger: 'blur' }],
    taskId: [{ required: true, message: requiredFieldMessage('taskId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const route = useRoute();

/** 查询涂装工单计划明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSprayWorkOrderPlanDetail(queryParams.value);
  sprayWorkOrderPlanDetailList.value = res.rows;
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
  sprayWorkOrderPlanDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: SprayWorkOrderPlanDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加涂装工单计划明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: SprayWorkOrderPlanDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getSprayWorkOrderPlanDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改涂装工单计划明细';
};

/** 提交按钮 */
const submitForm = () => {
  sprayWorkOrderPlanDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSprayWorkOrderPlanDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addSprayWorkOrderPlanDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: SprayWorkOrderPlanDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDelete', { entity: translateRouteTitle('涂装工单计划明细'), ids: String(_ids) })).finally(() => (loading.value = false));
  await delSprayWorkOrderPlanDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/sprayWorkOrderPlanDetail/export',
    {
      ...queryParams.value
    },
    `sprayWorkOrderPlanDetail_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  const taskId = route.query.taskId;
  if (taskId) {
    queryParams.value.taskId = String(taskId);
  }
  getList();
});
</script>
