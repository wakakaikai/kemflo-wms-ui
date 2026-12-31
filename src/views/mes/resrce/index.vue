<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.resource')" prop="resrce">
              <el-input v-model="queryParams.resrce" :placeholder="$t('common.message.enter', { field: $t('common.fields.resource') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.resourceDescription')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.resourceDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.configurationStatus')" prop="setupState">
              <el-input v-model="queryParams.setupState" :placeholder="$t('common.message.enter', { field: $t('common.fields.configurationStatus') })" clearable @keyup.enter="handleQuery" />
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
            <el-button v-hasPermi="['mes:resrce:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:resrce:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:resrce:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:resrce:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="resrceList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.resource')" align="left" prop="resrce" width="200" />
        <el-table-column :label="$t('common.fields.resourceDescription')" align="left" prop="description" width="300" />
        <el-table-column :label="$t('common.label.status')" align="center" prop="status" />
        <el-table-column :label="$t('common.fields.configurationStatus')" align="center" prop="setupState" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['mes:resrce:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['mes:resrce:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改资源对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="500px" append-to-body>
      <el-form ref="resrceFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.resource')" prop="resrce">
          <el-input v-model="form.resrce" :placeholder="$t('common.message.enter', { field: $t('common.fields.resource') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.resourceDescription')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.resourceDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.processResources_ce124e')" prop="processResource">
          <el-input v-model="form.processResource" :placeholder="$t('mes.auto.pleaseEnterTheProcess_3ba0dc')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.validFrom')" prop="validFrom">
          <el-date-picker v-model="form.validFrom" clearable type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.validFrom') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.validUntil')" prop="validTo">
          <el-date-picker v-model="form.validTo" clearable type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.validUntil') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.configurationStatus')" prop="setupState">
          <el-input v-model="form.setupState" :placeholder="$t('common.message.enter', { field: $t('common.fields.configurationStatus') })" />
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

<script setup name="Resrce" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listResrce, getResrce, delResrce, addResrce, updateResrce } from '@/api/mes/resrce';
import { ResrceVO, ResrceQuery, ResrceForm } from '@/api/mes/resrce/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const resrceList = ref<ResrceVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const resrceFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ResrceForm = {
  id: undefined,
  handle: undefined,
  resrce: undefined,
  description: undefined,
  status: undefined,
  processResource: undefined,
  validFrom: undefined,
  validTo: undefined,
  setupState: undefined,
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
};
const data = reactive<PageData<ResrceForm, ResrceQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    resrce: undefined,
    description: undefined,
    status: undefined,
    processResource: undefined,
    validFrom: undefined,
    validTo: undefined,
    setupState: undefined,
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
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    resrce: [{ required: true, message: requiredFieldMessage('resource'), trigger: 'blur' }],
    description: [{ required: true, message: requiredFieldMessage('resourceDescription'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询资源列表 */
const getList = async () => {
  loading.value = true;
  const res = await listResrce(queryParams.value);
  resrceList.value = res.rows;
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
  resrceFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ResrceVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加资源';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ResrceVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getResrce(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改资源';
};

/** 提交按钮 */
const submitForm = () => {
  resrceFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateResrce(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addResrce(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ResrceVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('resource', _ids)).finally(() => (loading.value = false));
  await delResrce(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/resrce/export',
    {
      ...queryParams.value
    },
    `resrce_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
