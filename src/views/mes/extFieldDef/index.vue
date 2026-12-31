<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
              <el-input v-model="queryParams.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.extensionFieldTable')" prop="tableName">
              <el-input v-model="queryParams.tableName" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldTable') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.extensionFieldCode')" prop="fieldName">
              <el-input v-model="queryParams.fieldName" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.extensionFieldDescription')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldDescription') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:extFieldDef:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:extFieldDef:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:extFieldDef:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:extFieldDef:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="extFieldDefList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.dataRowIndex')" align="center" prop="handle" />
        <el-table-column :label="$t('common.fields.extensionFieldTable')" align="center" prop="tableName" />
        <el-table-column :label="$t('common.fields.extensionFieldCode')" align="center" prop="fieldName" />
        <el-table-column :label="$t('common.fields.extensionFieldDescription')" align="center" prop="description" />
        <el-table-column :label="$t('common.fields.sequenceNumberAlt')" align="center" prop="sequence" />
        <el-table-column :label="$t('common.fields.requiredFlag')" align="center" prop="required" />
        <el-table-column :label="$t('common.fields.extensionFieldType')" align="center" prop="fieldType" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:extFieldDef:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:extFieldDef:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改主数据扩展字段定义对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="extFieldDefFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.extensionFieldTable')" prop="tableName">
          <el-input v-model="form.tableName" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldTable') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.extensionFieldCode')" prop="fieldName">
          <el-input v-model="form.fieldName" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.extensionFieldDescription')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.extensionFieldDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.requiredFlag')" prop="required">
          <el-input v-model="form.required" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredFlag') })" />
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

<script setup name="ExtFieldDef" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listExtFieldDef, getExtFieldDef, delExtFieldDef, addExtFieldDef, updateExtFieldDef } from '@/api/mes/extFieldDef';
import { ExtFieldDefVO, ExtFieldDefQuery, ExtFieldDefForm } from '@/api/mes/extFieldDef/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const extFieldDefList = ref<ExtFieldDefVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const extFieldDefFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ExtFieldDefForm = {
  id: undefined,
  handle: undefined,
  tableName: undefined,
  fieldName: undefined,
  description: undefined,
  sequence: undefined,
  required: undefined,
  fieldType: undefined,
  remark: undefined,
  createUserId: undefined,
  creator: undefined,
  modifyUserId: undefined,
  updater: undefined,
  modifyTime: undefined,
  deleteFlag: undefined,
  auditDataVersion: undefined,
  secBuId: undefined,
  secUserId: undefined,
  secOuId: undefined,
  belongOrgId: undefined,
  tenantOrgId: undefined
}
const data = reactive<PageData<ExtFieldDefForm, ExtFieldDefQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    tableName: undefined,
    fieldName: undefined,
    description: undefined,
    sequence: undefined,
    required: undefined,
    fieldType: undefined,
    createUserId: undefined,
    creator: undefined,
    modifyUserId: undefined,
    updater: undefined,
    modifyTime: undefined,
    deleteFlag: undefined,
    auditDataVersion: undefined,
    secBuId: undefined,
    secUserId: undefined,
    secOuId: undefined,
    belongOrgId: undefined,
    tenantOrgId: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: "blur" }
    ],
    handle: [
      { required: true, message: requiredFieldMessage('dataRowIndex'), trigger: "blur" }
    ],
    tableName: [
      { required: true, message: requiredFieldMessage('extensionFieldTable'), trigger: "blur" }
    ],
    fieldName: [
      { required: true, message: requiredFieldMessage('extensionFieldCode'), trigger: "blur" }
    ],
    description: [
      { required: true, message: requiredFieldMessage('extensionFieldDescription'), trigger: "blur" }
    ],
    sequence: [
      { required: true, message: requiredFieldMessage('sequenceNumberAlt'), trigger: "blur" }
    ],
    required: [
      { required: true, message: requiredFieldMessage('requiredFlag'), trigger: "blur" }
    ],
    fieldType: [
      { required: true, message: requiredFieldMessage('extensionFieldType'), trigger: "change" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询主数据扩展字段定义列表 */
const getList = async () => {
  loading.value = true;
  const res = await listExtFieldDef(queryParams.value);
  extFieldDefList.value = res.rows;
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
  extFieldDefFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ExtFieldDefVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加主数据扩展字段定义";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: ExtFieldDefVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getExtFieldDef(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改主数据扩展字段定义";
}

/** 提交按钮 */
const submitForm = () => {
  extFieldDefFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateExtFieldDef(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addExtFieldDef(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: ExtFieldDefVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('masterDataExtensionDefinition', _ids)).finally(() => loading.value = false);
  await delExtFieldDef(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('mes/extFieldDef/export', {
    ...queryParams.value
  }, `extFieldDef_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
