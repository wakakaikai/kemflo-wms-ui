<template>
  <el-dialog v-model="visible" :title="title" width="900px" append-to-body>
    <MesFeedbackAlert v-model="notice" />
    <el-card shadow="never">
      <template #header>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true">
          <el-form-item :label="$t('common.fields.taskName')" prop="name">
            <el-input v-model="queryParams.name" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskName') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('mes.common.line')" prop="line">
            <el-input v-model="queryParams.line" :placeholder="$t('common.message.enter', { field: $t('mes.common.line') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('mes.common.shift')" prop="shift">
            <el-input v-model="queryParams.shift" :placeholder="$t('common.message.enter', { field: $t('mes.common.shift') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('mes.common.plannedDate')" prop="planDate">
            <el-date-picker v-model="queryParams.planDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.label.selectDate')" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>
      </template>
      <el-table v-loading="loading" :data="planList" border stripe height="400" highlight-current-row @current-change="handleSelectionChange" @row-dblclick="handleDblclick">
        <!-- 单选列（通过高亮行实现） -->
        <el-table-column width="55">
          <template #default="scope">
            <el-radio v-model="selectedRow.id" :label="scope.row?.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.taskName')" align="center" prop="name" min-width="220" show-overflow-tooltip />
        <el-table-column :label="$t('mes.common.plannedDate')" align="center" prop="planDate" width="120" />
        <el-table-column :label="$t('mes.common.line')" align="center" prop="line" width="100" />
        <el-table-column :label="$t('mes.common.shift')" align="center" prop="shift" width="100" />
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SprayWorkOrderPlan" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { listSprayWorkOrderPlan } from '@/api/mes/sprayWorkOrderPlan';
import { SprayWorkOrderPlanVO, SprayWorkOrderPlanQuery, SprayWorkOrderPlanForm } from '@/api/mes/sprayWorkOrderPlan/types';
import useDialog from '@/hooks/useDialog';
import MesFeedbackAlert from '@/views/mes/components/MesFeedbackAlert.vue';
import { useMesAlert } from '@/views/mes/components/useMesAlert';

const { notice, feedback } = useMesAlert();

const planList = ref<SprayWorkOrderPlanVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(false);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const initFormData: SprayWorkOrderPlanForm = {
  id: undefined,
  name: undefined,
  line: undefined,
  shift: undefined,
  planDate: undefined
};

const initQueryParams = (): SprayWorkOrderPlanQuery => ({
  pageNum: 1,
  pageSize: 10,
  name: undefined,
  line: undefined,
  shift: undefined,
  planDate: undefined,
  params: {}
});

const queryParams = ref<SprayWorkOrderPlanQuery>(initQueryParams());

const emit = defineEmits(['planSelectCallBack']);
const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('mes.shopOrderReport.selectProductionPlan')
});

/** 单选框选中数据 */
const selectedRow = ref<SprayWorkOrderPlanForm>({ ...initFormData });

/** 打开弹框：重置查询条件与选中行 */
const handleOpen = () => {
  notice.value = undefined;
  queryParams.value = initQueryParams();
  selectedRow.value = { ...initFormData };
  openDialog();
};

/** 查询涂装工单计划任务列表 */
const getList = async () => {
  notice.value = undefined;
  loading.value = true;
  try {
    const res = await listSprayWorkOrderPlan(queryParams.value, false);
    planList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    feedback.error(error);
  } finally {
    loading.value = false;
  }
};

/** 取消按钮 */
const cancel = () => {
  reset();
  closeDialog();
};

/** 表单重置 */
const reset = () => {
  selectedRow.value = { ...initFormData };
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.pageNum = 1;
  getList();
};

/** 单选选中数据 */
const handleSelectionChange = (selection: any) => {
  if (selection?.id) notice.value = undefined;
  selectedRow.value = selection || { ...initFormData };
};

/** 双击行直接选中 */
const handleDblclick = (row: SprayWorkOrderPlanVO) => {
  selectedRow.value = row;
  submitForm();
};

/** 提交按钮 */
const submitForm = () => {
  if (!selectedRow.value?.id) {
    feedback.warning(translateMessage('mes.common.selectWorkOrderPlan'));
    return;
  }
  emit('planSelectCallBack', selectedRow.value);
  closeDialog();
};

defineExpose({
  openDialog: handleOpen,
  closeDialog,
  handleQuery
});
</script>
<style lang="scss" scoped>
.radio-no-label {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: -12px;
  .el-radio__label {
    display: none;
  }
}
</style>
