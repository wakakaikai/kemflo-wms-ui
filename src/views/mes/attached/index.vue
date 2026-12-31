<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.attachmentHeaderLine')" prop="attachmentBo">
              <el-input v-model="queryParams.attachmentBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachmentHeaderLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.attachmentDetailLine')" prop="attachedGbo">
              <el-input v-model="queryParams.attachedGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachmentDetailLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.attachedObjectCount')" prop="countTotal">
              <el-input v-model="queryParams.countTotal" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachedObjectCount') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:attached:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:attached:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:attached:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:attached:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="attachedList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.attachmentHeaderLine')" align="center" prop="attachmentBo" />
        <el-table-column :label="$t('common.fields.attachmentDetailLine')" align="center" prop="attachedGbo" />
        <el-table-column :label="$t('common.fields.attachedObjectCount')" align="center" prop="countTotal" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.creatorId')" align="center" prop="createUserId" />
        <el-table-column :label="$t('common.fields.recordCreator')" align="center" prop="creator" />
        <el-table-column :label="$t('common.fields.lastEditorId')" align="center" prop="modifyUserId" />
        <el-table-column :label="$t('common.fields.lastEditor')" align="center" prop="updater" />
        <el-table-column :label="$t('common.fields.lastUpdateTime')" align="center" prop="modifyTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.modifyTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:attached:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:attached:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改附加项明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="attachedFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.attachmentHeaderLine')" prop="attachmentBo">
          <el-input v-model="form.attachmentBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachmentHeaderLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.attachmentDetailLine')" prop="attachedGbo">
          <el-input v-model="form.attachedGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachmentDetailLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.attachedObjectCount')" prop="countTotal">
          <el-input v-model="form.countTotal" :placeholder="$t('common.message.enter', { field: $t('common.fields.attachedObjectCount') })" />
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

<script setup name="Attached" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listAttached, getAttached, delAttached, addAttached, updateAttached } from '@/api/mes/attached';
import { AttachedVO, AttachedQuery, AttachedForm } from '@/api/mes/attached/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const attachedList = ref<AttachedVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const attachedFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: AttachedForm = {
  id: undefined,
  attachmentBo: undefined,
  attachedGbo: undefined,
  countTotal: undefined,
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
const data = reactive<PageData<AttachedForm, AttachedQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    attachmentBo: undefined,
    attachedGbo: undefined,
    countTotal: undefined,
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
    attachmentBo: [{ required: true, message: requiredFieldMessage('attachmentHeaderLine'), trigger: 'blur' }],
    attachedGbo: [{ required: true, message: requiredFieldMessage('attachmentDetailLine'), trigger: 'blur' }],
    countTotal: [{ required: true, message: requiredFieldMessage('attachedObjectCount'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }],
    createUserId: [{ required: true, message: requiredFieldMessage('creatorId'), trigger: 'blur' }],
    creator: [{ required: true, message: requiredFieldMessage('recordCreator'), trigger: 'blur' }],
    modifyUserId: [{ required: true, message: requiredFieldMessage('lastEditorId'), trigger: 'blur' }],
    updater: [{ required: true, message: requiredFieldMessage('lastEditor'), trigger: 'blur' }],
    modifyTime: [{ required: true, message: requiredFieldMessage('lastUpdateTime'), trigger: 'blur' }],
    deleteFlag: [{ required: true, message: requiredFieldMessage('deletionFlagField'), trigger: 'blur' }],
    auditDataVersion: [{ required: true, message: requiredFieldMessage('lockVersion'), trigger: 'blur' }],
    secBuId: [{ required: true, message: requiredFieldMessage('ownerOrganizationId'), trigger: 'blur' }],
    secUserId: [{ required: true, message: requiredFieldMessage('ownerEmployeeId'), trigger: 'blur' }],
    secOuId: [{ required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: 'blur' }],
    belongOrgId: [{ required: true, message: requiredFieldMessage('organizationId'), trigger: 'blur' }],
    tenantOrgId: [{ required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询附加项明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listAttached(queryParams.value);
  attachedList.value = res.rows;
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
  attachedFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: AttachedVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加附加项明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: AttachedVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getAttached(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改附加项明细';
};

/** 提交按钮 */
const submitForm = () => {
  attachedFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateAttached(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addAttached(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: AttachedVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('attachmentLine', _ids)).finally(() => (loading.value = false));
  await delAttached(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/attached/export',
    {
      ...queryParams.value
    },
    `attached_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
