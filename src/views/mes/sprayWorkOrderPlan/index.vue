<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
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
              <el-date-picker clearable v-model="queryParams.planDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('mes.common.plannedDate') })" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:sprayWorkOrderPlan:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:sprayWorkOrderPlan:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:sprayWorkOrderPlan:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Upload" @click="openImportDialog" v-hasPermi="['mes:sprayWorkOrderPlan:add']">{{ $t('common.action.import') }}</el-button>
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:sprayWorkOrderPlan:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="sprayWorkOrderPlanList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.taskId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.taskName')" align="center" prop="name">
          <template #default="scope">
            <el-link type="primary" :underline="false" @click="openTaskDetail(scope.row)">{{ scope.row.name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column :label="$t('mes.common.line')" align="center" prop="line" />
        <el-table-column :label="$t('mes.common.shift')" align="center" prop="shift" />
        <el-table-column :label="$t('mes.common.plannedDate')" align="center" prop="planDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.planDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlan:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlan:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改涂装工单计划任务对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="sprayWorkOrderPlanFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.taskName')" prop="name">
          <el-input v-model="form.name" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskName') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.line')" prop="line">
          <el-input v-model="form.line" :placeholder="$t('common.message.enter', { field: $t('mes.common.line') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.shift')" prop="shift">
          <el-input v-model="form.shift" :placeholder="$t('common.message.enter', { field: $t('mes.common.shift') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.plannedDate')" prop="planDate">
          <el-date-picker clearable v-model="form.planDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('mes.common.plannedDate') })"> </el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Excel 导入 -->
    <el-dialog :title="$t('mes.sprayWorkOrderPlan.importCoatingWorkOrderPlan')" v-model="importDialog.visible" width="560px" append-to-body destroy-on-close>
      <el-alert v-if="importDialog.errorMessage" :title="$t('common.message.failed')" :description="importDialog.errorMessage" type="error" show-icon :closable="false" class="mb-[12px]" />
      <el-upload ref="importUploadRef" drag :auto-upload="false" :limit="1" :show-file-list="true" accept=".xlsx,.xls" :on-change="handleImportFileChange" :on-remove="handleImportFileRemove" :on-exceed="handleImportFileExceed">
        <el-icon class="el-icon--upload">
          <UploadFilled />
        </el-icon>
        <div class="el-upload__text">{{ $t('mes.sprayWorkOrderPlan.clickToSelectAnExcelFileOrDragItHere') }}</div>
        <template #tip>
          <div class="text-center el-upload__tip">
            <span>{{ $t('common.label.onlyXlsAndXlsxFilesAreSupported') }}</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">{{ $t('common.label.downloadTemplate') }}</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="closeImportDialog">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="importDialog.loading" :disabled="!importDialog.file" @click="submitImport">{{ $t('mes.sprayWorkOrderPlan.confirmImport') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="SprayWorkOrderPlan" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { addSprayWorkOrderPlan, delSprayWorkOrderPlan, getSprayWorkOrderPlan, importSprayWorkOrderPlanExcel, listSprayWorkOrderPlan, updateSprayWorkOrderPlan } from '@/api/mes/sprayWorkOrderPlan';
import { SprayWorkOrderPlanForm, SprayWorkOrderPlanQuery, SprayWorkOrderPlanVO } from '@/api/mes/sprayWorkOrderPlan/types';
import { UploadFilled } from '@element-plus/icons-vue';
import { formatApiErrorMessage } from '@/utils/formatApiErrorMessage';
import { useRouter } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const sprayWorkOrderPlanList = ref<SprayWorkOrderPlanVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const sprayWorkOrderPlanFormRef = ref<ElFormInstance>();
const importUploadRef = ref<any>();
const importDialog = reactive<{ visible: boolean; loading: boolean; file: File | null; errorMessage: string }>({
  visible: false,
  loading: false,
  file: null,
  errorMessage: ''
});

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SprayWorkOrderPlanForm = {
  id: undefined,
  name: undefined,
  line: undefined,
  shift: undefined,
  planDate: undefined
};
const data = reactive<PageData<SprayWorkOrderPlanForm, SprayWorkOrderPlanQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: undefined,
    line: undefined,
    shift: undefined,
    planDate: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('taskId'), trigger: 'blur' }],
    name: [{ required: true, message: requiredFieldMessage('taskName'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 点击任务名称进入涂装工单计划明细。 */
const openTaskDetail = (row: SprayWorkOrderPlanVO) => {
  if (!row?.id) return;
  router.push({
    path: '/mes/sprayWorkOrderPlanDetail',
    query: { taskId: String(row.id) }
  });
};

/** 查询涂装工单计划任务列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSprayWorkOrderPlan(queryParams.value);
  sprayWorkOrderPlanList.value = res.rows;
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
  sprayWorkOrderPlanFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: SprayWorkOrderPlanVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加涂装工单计划任务';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: SprayWorkOrderPlanVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getSprayWorkOrderPlan(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改涂装工单计划任务';
};

/** 提交按钮 */
const submitForm = () => {
  sprayWorkOrderPlanFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSprayWorkOrderPlan(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addSprayWorkOrderPlan(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: SprayWorkOrderPlanVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('coatingPlanTask', _ids)).finally(() => (loading.value = false));
  await delSprayWorkOrderPlan(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/sprayWorkOrderPlan/export',
    {
      ...queryParams.value
    },
    `sprayWorkOrderPlan_${getExportTimestamp()}.xlsx`
  );
};

/** 下载导入模板。 */
const importTemplate = () => {
  const name = translateMessage('mes.sprayWorkOrderPlan.importTemplateName');
  proxy?.download('mes/sprayWorkOrderPlan/importTemplate', {}, `${name}_${getExportTimestamp()}.xlsx`);
};

/** 打开 Excel 导入弹窗。 */
const openImportDialog = () => {
  importDialog.visible = true;
  importDialog.file = null;
  importDialog.errorMessage = '';
  importUploadRef.value?.clearFiles?.();
};

const closeImportDialog = () => {
  importDialog.visible = false;
  importDialog.file = null;
  importDialog.errorMessage = '';
  importUploadRef.value?.clearFiles?.();
};

const handleImportFileChange = (uploadFile: any) => {
  const file = uploadFile?.raw as File;
  if (!file) return;
  importDialog.file = file;
  importDialog.errorMessage = '';
};

const handleImportFileRemove = () => {
  importDialog.file = null;
  importDialog.errorMessage = '';
};

const handleImportFileExceed = (files: File[]) => {
  importUploadRef.value?.clearFiles?.();
  const file = files[0];
  if (!file) return;
  importUploadRef.value?.handleStart?.(file);
  importDialog.file = file;
  importDialog.errorMessage = '';
};

const submitImport = async () => {
  if (!importDialog.file) return;
  importDialog.loading = true;
  importDialog.errorMessage = '';
  try {
    const res: any = await importSprayWorkOrderPlanExcel(importDialog.file);
    if (res?.code !== undefined && Number(res.code) !== 200) {
      importDialog.errorMessage = formatApiErrorMessage(res?.msg) || translateMessage('common.message.failed');
      return;
    }
    const data = res?.data || res;
    proxy?.$modal.msgSuccess(translateMessage('mes.sprayWorkOrderPlan.importedOrders', { count: data?.order_count || 0 }));
    closeImportDialog();
    queryParams.value.pageNum = 1;
    await getList();
  } catch (error: any) {
    importDialog.errorMessage = formatApiErrorMessage(error?.response?.data?.msg || error?.msg || error?.message) || translateMessage('common.message.failed');
  } finally {
    importDialog.loading = false;
  }
};

onMounted(() => {
  getList();
});
</script>
