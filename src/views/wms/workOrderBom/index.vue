<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.componentItemNumber')" prop="componentMaterial">
              <el-input v-model="queryParams.componentMaterial" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:workOrderBom:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:workOrderBom:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:workOrderBom:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:workOrderBom:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workOrderBomList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.componentItemNumber')" align="center" prop="componentMaterial" />
        <el-table-column :label="$t('common.fields.componentQuantity')" align="center" prop="componentQty" />
        <el-table-column :label="$t('common.fields.issueQuantity')" align="center" prop="issuedQty" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:workOrderBom:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:workOrderBom:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单BOM对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workOrderBomFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentItemNumber')" prop="componentMaterial">
          <el-input v-model="form.componentMaterial" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentQuantity')" prop="componentQty">
          <el-input v-model="form.componentQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.issueQuantity')" prop="issuedQty">
          <el-input v-model="form.issuedQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.issueQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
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

<script setup name="WorkOrderBom" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateDialogTitle, translateMessage } from '@/utils/i18n';
import { addWorkOrderBom, delWorkOrderBom, getWorkOrderBom, listWorkOrderBom, updateWorkOrderBom } from '@/api/wms/workOrderBom';
import { WorkOrderBomForm, WorkOrderBomQuery, WorkOrderBomVO } from '@/api/wms/workOrderBom/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workOrderBomList = ref<WorkOrderBomVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workOrderBomFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WorkOrderBomForm = {
  id: undefined,
  workOrderNo: undefined,
  componentMaterial: undefined,
  componentQty: undefined,
  issuedQty: undefined,
  unit: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderBomForm, WorkOrderBomQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    componentMaterial: undefined,
    componentQty: undefined,
    issuedQty: undefined,
    unit: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工单BOM列表 */
const getList = async () => {
  loading.value = true;
  const res = await listWorkOrderBom(queryParams.value);
  workOrderBomList.value = res.rows;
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
  workOrderBomFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkOrderBomVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单BOM';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkOrderBomVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkOrderBom(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单BOM';
};

/** 提交按钮 */
const submitForm = () => {
  workOrderBomFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkOrderBom(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkOrderBom(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkOrderBomVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderBom', _ids)).finally(() => (loading.value = false));
  await delWorkOrderBom(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workOrderBom/export',
    {
      ...queryParams.value
    },
    `workOrderBom_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
