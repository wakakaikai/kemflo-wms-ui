<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
              <el-input v-model="queryParams.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.hookPoint')" prop="hookPoint">
              <el-input v-model="queryParams.hookPoint" :placeholder="$t('common.message.enter', { field: $t('common.fields.hookPoint') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.linkedObjectLine')" prop="contextGbo">
              <el-input v-model="queryParams.contextGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.linkedObjectLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
              <el-input v-model="queryParams.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.enabled')" prop="enabled">
              <el-input v-model="queryParams.enabled" :placeholder="$t('common.message.enter', { field: $t('common.fields.enabled') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.userParameters')" prop="userArgument">
              <el-input v-model="queryParams.userArgument" :placeholder="$t('common.message.enter', { field: $t('common.fields.userParameters') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.activityLine')" prop="activityBo">
              <el-input v-model="queryParams.activityBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.activityLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.creatorId')" prop="createUserId">
              <el-input v-model="queryParams.createUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.creatorId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.recordCreator')" prop="creator">
              <el-input v-model="queryParams.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.recordCreator') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastEditorId')" prop="modifyUserId">
              <el-input v-model="queryParams.modifyUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditorId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastEditor')" prop="updater">
              <el-input v-model="queryParams.updater" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditor') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastUpdateTime')" prop="modifyTime">
              <el-date-picker clearable
                v-model="queryParams.modifyTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })"
              />
            </el-form-item>
            <el-form-item :label="$t('common.fields.deletionFlagField')" prop="deleteFlag">
              <el-input v-model="queryParams.deleteFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.deletionFlagField') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lockVersion')" prop="auditDataVersion">
              <el-input v-model="queryParams.auditDataVersion" :placeholder="$t('common.message.enter', { field: $t('common.fields.lockVersion') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerOrganizationId')" prop="secBuId">
              <el-input v-model="queryParams.secBuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerOrganizationId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerEmployeeId')" prop="secUserId">
              <el-input v-model="queryParams.secUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerEmployeeId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerCompanyId')" prop="secOuId">
              <el-input v-model="queryParams.secOuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerCompanyId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
              <el-input v-model="queryParams.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
              <el-input v-model="queryParams.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:hook:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:hook:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:hook:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:hook:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="hookList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.dataRowIndex')" align="center" prop="handle" />
        <el-table-column :label="$t('common.fields.hookPoint')" align="center" prop="hookPoint" />
        <el-table-column :label="$t('common.fields.linkedObjectLine')" align="center" prop="contextGbo" />
        <el-table-column :label="$t('common.fields.sequenceNumberAlt')" align="center" prop="sequence" />
        <el-table-column :label="$t('common.fields.enabled')" align="center" prop="enabled" />
        <el-table-column :label="$t('common.fields.userParameters')" align="center" prop="userArgument" />
        <el-table-column :label="$t('common.fields.activityLine')" align="center" prop="activityBo" />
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
        <el-table-column :label="$t('common.fields.deletionFlagField')" align="center" prop="deleteFlag" />
        <el-table-column :label="$t('common.fields.lockVersion')" align="center" prop="auditDataVersion" />
        <el-table-column :label="$t('common.fields.ownerOrganizationId')" align="center" prop="secBuId" />
        <el-table-column :label="$t('common.fields.ownerEmployeeId')" align="center" prop="secUserId" />
        <el-table-column :label="$t('common.fields.ownerCompanyId')" align="center" prop="secOuId" />
        <el-table-column :label="$t('common.fields.organizationId')" align="center" prop="belongOrgId" />
        <el-table-column :label="$t('common.fields.tenantOrganizationId')" align="center" prop="tenantOrgId" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:hook:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:hook:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改Hook关联对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="hookFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.hookPoint')" prop="hookPoint">
          <el-input v-model="form.hookPoint" :placeholder="$t('common.message.enter', { field: $t('common.fields.hookPoint') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.linkedObjectLine')" prop="contextGbo">
          <el-input v-model="form.contextGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.linkedObjectLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.enabled')" prop="enabled">
          <el-input v-model="form.enabled" :placeholder="$t('common.message.enter', { field: $t('common.fields.enabled') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.userParameters')" prop="userArgument">
          <el-input v-model="form.userArgument" :placeholder="$t('common.message.enter', { field: $t('common.fields.userParameters') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.activityLine')" prop="activityBo">
          <el-input v-model="form.activityBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.activityLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.creatorId')" prop="createUserId">
          <el-input v-model="form.createUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.creatorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.recordCreator')" prop="creator">
          <el-input v-model="form.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.recordCreator') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditorId')" prop="modifyUserId">
          <el-input v-model="form.modifyUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditor')" prop="updater">
          <el-input v-model="form.updater" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditor') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastUpdateTime')" prop="modifyTime">
          <el-date-picker clearable
            v-model="form.modifyTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.deletionFlagField')" prop="deleteFlag">
          <el-input v-model="form.deleteFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.deletionFlagField') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lockVersion')" prop="auditDataVersion">
          <el-input v-model="form.auditDataVersion" :placeholder="$t('common.message.enter', { field: $t('common.fields.lockVersion') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerOrganizationId')" prop="secBuId">
          <el-input v-model="form.secBuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerOrganizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerEmployeeId')" prop="secUserId">
          <el-input v-model="form.secUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerEmployeeId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerCompanyId')" prop="secOuId">
          <el-input v-model="form.secOuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerCompanyId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
          <el-input v-model="form.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
          <el-input v-model="form.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" />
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

<script setup name="Hook" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listHook, getHook, delHook, addHook, updateHook } from '@/api/mes/hook';
import { HookVO, HookQuery, HookForm } from '@/api/mes/hook/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const hookList = ref<HookVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const hookFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: HookForm = {
  id: undefined,
  handle: undefined,
  hookPoint: undefined,
  contextGbo: undefined,
  sequence: undefined,
  enabled: undefined,
  userArgument: undefined,
  activityBo: undefined,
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
const data = reactive<PageData<HookForm, HookQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    hookPoint: undefined,
    contextGbo: undefined,
    sequence: undefined,
    enabled: undefined,
    userArgument: undefined,
    activityBo: undefined,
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
    hookPoint: [
      { required: true, message: requiredFieldMessage('hookPoint'), trigger: "blur" }
    ],
    contextGbo: [
      { required: true, message: requiredFieldMessage('linkedObjectLine'), trigger: "blur" }
    ],
    sequence: [
      { required: true, message: requiredFieldMessage('sequenceNumberAlt'), trigger: "blur" }
    ],
    enabled: [
      { required: true, message: requiredFieldMessage('enabled'), trigger: "blur" }
    ],
    userArgument: [
      { required: true, message: requiredFieldMessage('userParameters'), trigger: "blur" }
    ],
    activityBo: [
      { required: true, message: requiredFieldMessage('activityLine'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ],
    createUserId: [
      { required: true, message: requiredFieldMessage('creatorId'), trigger: "blur" }
    ],
    creator: [
      { required: true, message: requiredFieldMessage('recordCreator'), trigger: "blur" }
    ],
    modifyUserId: [
      { required: true, message: requiredFieldMessage('lastEditorId'), trigger: "blur" }
    ],
    updater: [
      { required: true, message: requiredFieldMessage('lastEditor'), trigger: "blur" }
    ],
    modifyTime: [
      { required: true, message: requiredFieldMessage('lastUpdateTime'), trigger: "blur" }
    ],
    deleteFlag: [
      { required: true, message: requiredFieldMessage('deletionFlagField'), trigger: "blur" }
    ],
    auditDataVersion: [
      { required: true, message: requiredFieldMessage('lockVersion'), trigger: "blur" }
    ],
    secBuId: [
      { required: true, message: requiredFieldMessage('ownerOrganizationId'), trigger: "blur" }
    ],
    secUserId: [
      { required: true, message: requiredFieldMessage('ownerEmployeeId'), trigger: "blur" }
    ],
    secOuId: [
      { required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: "blur" }
    ],
    belongOrgId: [
      { required: true, message: requiredFieldMessage('organizationId'), trigger: "blur" }
    ],
    tenantOrgId: [
      { required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询Hook关联列表 */
const getList = async () => {
  loading.value = true;
  const res = await listHook(queryParams.value);
  hookList.value = res.rows;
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
  hookFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: HookVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加Hook关联";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: HookVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getHook(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改Hook关联";
}

/** 提交按钮 */
const submitForm = () => {
  hookFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateHook(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addHook(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: HookVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('hookLink', _ids)).finally(() => loading.value = false);
  await delHook(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('mes/hook/export', {
    ...queryParams.value
  }, `hook_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
