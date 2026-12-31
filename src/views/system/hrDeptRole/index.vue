<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.organizationCode')" prop="orgCode">
              <el-input v-model="queryParams.orgCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.departmentId')" prop="departmentId">
              <el-input v-model="queryParams.departmentId" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.departmentDescription')" prop="departmentName">
              <el-input v-model="queryParams.departmentName" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.roleId')" prop="roleId">
              <el-input v-model="queryParams.roleId" :placeholder="$t('common.message.enter', { field: $t('common.fields.roleId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.departmentIdAlt')" prop="deptId">
              <el-input v-model="queryParams.deptId" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentIdAlt') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:hrDeptRole:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:hrDeptRole:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:hrDeptRole:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:hrDeptRole:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="hrDeptRoleList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.organizationCode')" align="center" prop="orgCode" />
        <el-table-column :label="$t('common.fields.departmentId')" align="center" prop="departmentId" />
        <el-table-column :label="$t('common.fields.departmentDescription')" align="center" prop="departmentName" />
        <el-table-column :label="$t('common.fields.roleId')" align="center" prop="roleId" />
        <el-table-column :label="$t('common.fields.departmentIdAlt')" align="center" prop="deptId" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:hrDeptRole:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:hrDeptRole:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改HR部门角色同步对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="hrDeptRoleFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.organizationCode')" prop="orgCode">
          <el-input v-model="form.orgCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.departmentId')" prop="departmentId">
          <el-input v-model="form.departmentId" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.departmentDescription')" prop="departmentName">
          <el-input v-model="form.departmentName" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.roleId')" prop="roleId">
          <el-input v-model="form.roleId" :placeholder="$t('common.message.enter', { field: $t('common.fields.roleId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.departmentIdAlt')" prop="deptId">
          <el-input v-model="form.deptId" :placeholder="$t('common.message.enter', { field: $t('common.fields.departmentIdAlt') })" />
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

<script setup name="HrDeptRole" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listHrDeptRole, getHrDeptRole, delHrDeptRole, addHrDeptRole, updateHrDeptRole } from '@/api/system/hrDeptRole';
import { HrDeptRoleVO, HrDeptRoleQuery, HrDeptRoleForm } from '@/api/system/hrDeptRole/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const hrDeptRoleList = ref<HrDeptRoleVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const hrDeptRoleFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: HrDeptRoleForm = {
  id: undefined,
  orgCode: undefined,
  departmentId: undefined,
  departmentName: undefined,
  roleId: undefined,
  deptId: undefined,
  remark: undefined
};
const data = reactive<PageData<HrDeptRoleForm, HrDeptRoleQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    orgCode: undefined,
    departmentId: undefined,
    departmentName: undefined,
    roleId: undefined,
    deptId: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    orgCode: [{ required: true, message: requiredFieldMessage('organizationCode'), trigger: 'blur' }],
    departmentId: [{ required: true, message: requiredFieldMessage('departmentId'), trigger: 'blur' }],
    departmentName: [{ required: true, message: requiredFieldMessage('departmentDescription'), trigger: 'blur' }],
    roleId: [{ required: true, message: requiredFieldMessage('roleId'), trigger: 'blur' }],
    deptId: [{ required: true, message: requiredFieldMessage('departmentIdAlt'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询HR部门角色同步列表 */
const getList = async () => {
  loading.value = true;
  const res = await listHrDeptRole(queryParams.value);
  hrDeptRoleList.value = res.rows;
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
  hrDeptRoleFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: HrDeptRoleVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加HR部门角色同步';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: HrDeptRoleVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getHrDeptRole(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改HR部门角色同步';
};

/** 提交按钮 */
const submitForm = () => {
  hrDeptRoleFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateHrDeptRole(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addHrDeptRole(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: HrDeptRoleVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('hrDepartmentRoleSync', _ids)).finally(() => (loading.value = false));
  await delHrDeptRole(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'system/hrDeptRole/export',
    {
      ...queryParams.value
    },
    `hrDeptRole_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
