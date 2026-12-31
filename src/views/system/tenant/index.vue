<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.tenantNumber')" prop="tenantId">
              <el-input v-model="queryParams.tenantId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.contact')" prop="contactUserName">
              <el-input v-model="queryParams.contactUserName" :placeholder="$t('common.message.enter', { field: $t('common.fields.contact') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.contactNumber')" prop="contactPhone">
              <el-input v-model="queryParams.contactPhone" :placeholder="$t('common.message.enter', { field: $t('common.fields.contactNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.enterpriseName')" prop="companyName">
              <el-input v-model="queryParams.companyName" :placeholder="$t('common.message.enter', { field: $t('common.fields.enterpriseName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:tenant:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:tenant:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()"
              >{{ $t('common.action.edit') }}</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:tenant:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              {{ $t('common.action.delete') }}
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:tenant:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-if="userId === 1" type="success" plain icon="Refresh" @click="handleSyncTenantDict">{{ $t('system.tenant.syncTenantDictionaries') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-if="userId === 1" type="success" plain icon="Refresh" @click="handleSyncTenantConfig">{{ $t('system.tenant.syncTenantSettings') }}</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="tenantList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="id" align="center" prop="id" />
        <el-table-column :label="$t('common.fields.tenantNumber')" align="center" prop="tenantId" />
        <el-table-column :label="$t('common.fields.contact')" align="center" prop="contactUserName" />
        <el-table-column :label="$t('common.fields.contactNumber')" align="center" prop="contactPhone" />
        <el-table-column :label="$t('common.fields.enterpriseName')" align="center" prop="companyName">
          <template #default="{ row }">{{ translateTenantName(row.companyName) }}</template>
        </el-table-column>
        <el-table-column :label="$t('system.tenant.businessRegistrationCode')" align="center" prop="licenseNumber" />
        <el-table-column :label="$t('common.label.expirationTime')" align="center" prop="expireTime" width="180">
          <template #default="scope">
            <span>{{ proxy.parseTime(scope.row.expireTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('system.tenant.tenantStatus')" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column width="150" :label="$t('common.label.operations')" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['system:tenant:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('system.tenant.syncPlan')" placement="top">
              <el-button v-hasPermi="['system:tenant:edit']" link type="primary" icon="Refresh" @click="handleSyncTenantPackage(scope.row)">
              </el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['system:tenant:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改租户对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="500px" append-to-body>
      <el-form ref="tenantFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.enterpriseName')" prop="companyName">
          <el-input v-model="form.companyName" :placeholder="$t('common.message.enter', { field: $t('common.fields.enterpriseName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.contact')" prop="contactUserName">
          <el-input v-model="form.contactUserName" :placeholder="$t('common.message.enter', { field: $t('common.fields.contact') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.contactNumber')" prop="contactPhone">
          <el-input v-model="form.contactPhone" :placeholder="$t('common.message.enter', { field: $t('common.fields.contactNumber') })" />
        </el-form-item>
        <el-form-item v-if="!form.id" :label="$t('common.fields.username')" prop="username">
          <el-input v-model="form.username" :placeholder="$t('common.message.enter', { field: $t('system.tenant.systemUsername') })" maxlength="30" />
        </el-form-item>
        <el-form-item v-if="!form.id" :label="$t('common.fields.password')" prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('common.message.enter', { field: $t('system.tenant.systemPassword') })" maxlength="20" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.tenantPackage')" prop="packageId">
          <el-select v-model="form.packageId" :disabled="!!form.tenantId" :placeholder="$t('common.message.choose', { field: $t('common.fields.tenantPackage') })" clearable style="width: 100%">
            <el-option v-for="item in packageList" :key="item.packageId" :label="item.packageName" :value="item.packageId" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.label.expirationTime')" prop="expireTime">
          <el-date-picker v-model="form.expireTime" clearable type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.expirationTime') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('system.tenant.userCount')" prop="accountCount">
          <el-input v-model="form.accountCount" :placeholder="$t('common.message.enter', { field: $t('system.tenant.userCount') })" />
        </el-form-item>
        <el-form-item :label="$t('system.tenant.linkedDomain')" prop="domain">
          <el-input v-model="form.domain" :placeholder="$t('common.message.enter', { field: $t('system.tenant.linkedDomain') })" />
        </el-form-item>
        <el-form-item :label="$t('system.tenant.companyAddress')" prop="address">
          <el-input v-model="form.address" :placeholder="$t('common.message.enter', { field: $t('system.tenant.companyAddress') })" />
        </el-form-item>
        <el-form-item :label="$t('system.tenant.companyCode')" prop="licenseNumber">
          <el-input v-model="form.licenseNumber" :placeholder="$t('common.message.enter', { field: $t('system.tenant.unifiedSocialCreditCode') })" />
        </el-form-item>
        <el-form-item :label="$t('system.tenant.companyProfile')" prop="intro">
          <el-input v-model="form.intro" type="textarea" :placeholder="$t('common.message.enter', { field: $t('system.tenant.companyProfile') })" />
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

<script setup name="Tenant" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateTenantName, translateDialogTitle, translateRouteTitle, originalDisplayName } from '@/utils/i18n';
import {
  listTenant,
  getTenant,
  delTenant,
  addTenant,
  updateTenant,
  changeTenantStatus,
  syncTenantPackage,
  syncTenantDict,
  syncTenantConfig
} from '@/api/system/tenant';
import { selectTenantPackage } from '@/api/system/tenantPackage';
import { useUserStore } from '@/store/modules/user';
import { TenantForm, TenantQuery, TenantVO } from '@/api/system/tenant/types';
import { TenantPkgVO } from '@/api/system/tenantPackage/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const userStore = useUserStore();
const userId = ref(userStore.userId);
const tenantList = ref<TenantVO[]>([]);
const packageList = ref<TenantPkgVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const tenantFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: TenantForm = {
  id: undefined,
  tenantId: undefined,
  contactUserName: '',
  contactPhone: '',
  username: '',
  password: '',
  companyName: '',
  licenseNumber: '',
  domain: '',
  address: '',
  intro: '',
  remark: '',
  packageId: '',
  expireTime: '',
  accountCount: 0,
  status: '0'
};
const data = reactive<PageData<TenantForm, TenantQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    tenantId: '',
    contactUserName: '',
    contactPhone: '',
    companyName: ''
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('id'), trigger: 'blur' }],
    tenantId: [{ required: true, message: requiredFieldMessage('tenantNumber'), trigger: 'blur' }],
    contactUserName: [{ required: true, message: requiredFieldMessage('contact'), trigger: 'blur' }],
    contactPhone: [{ required: true, message: requiredFieldMessage('contactNumber'), trigger: 'blur' }],
    companyName: [{ required: true, message: requiredFieldMessage('enterpriseName'), trigger: 'blur' }],
    username: [
      { required: true, message: requiredFieldMessage('username'), trigger: 'blur' },
      { min: 2, max: 20, message: validationMessage('common.validation.accountLengthMustBe2'), trigger: 'blur' }
    ],
    password: [
      { required: true, message: requiredFieldMessage('password'), trigger: 'blur' },
      { min: 5, max: 20, message: validationMessage('common.validation.passwordMustBe5To'), trigger: 'blur' }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询所有租户套餐 */
const getTenantPackage = async () => {
  const res = await selectTenantPackage();
  packageList.value = res.data;
};

/** 查询租户列表 */
const getList = async () => {
  loading.value = true;
  const res = await listTenant({ ...queryParams.value, companyName: originalDisplayName(queryParams.value.companyName, 'tenant') });
  tenantList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

// 租户套餐状态修改
const handleStatusChange = async (row: TenantVO) => {
  const text = translateRouteTitle(row.status === '0' ? '启用' : '停用');
  try {
    await proxy?.$modal.confirm(translateMessage('system.tenant.toggleTenant', { action: text, name: translateTenantName(row.companyName) }));
    await changeTenantStatus(row.id, row.tenantId, row.status);
    proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
  } catch {
    row.status = row.status === '0' ? '1' : '0';
  }
};

// 取消按钮
const cancel = () => {
  reset();
  dialog.visible = false;
};

// 表单重置
const reset = () => {
  form.value = { ...initFormData };
  tenantFormRef.value?.resetFields();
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

// 多选框选中数据
const handleSelectionChange = (selection: TenantVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  getTenantPackage();
  dialog.visible = true;
  dialog.title = '添加租户';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: TenantVO) => {
  reset();
  await getTenantPackage();
  const _id = row?.id || ids.value[0];
  const res = await getTenant(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改租户';
};

/** 提交按钮 */
const submitForm = () => {
  tenantFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateTenant(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addTenant(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: TenantVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('tenant', _ids));
  loading.value = true;
  await delTenant(_ids).finally(() => (loading.value = false));
  await getList();
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
};

/** 同步租户套餐按钮操作 */
const handleSyncTenantPackage = async (row: TenantVO) => {
  try {
    await proxy?.$modal.confirm(translateMessage('system.tenant.syncPlanConfirm', { id: row.tenantId }));
    loading.value = true;
    await syncTenantPackage(row.tenantId, row.packageId);
    await getList();
    proxy?.$modal.msgSuccess(translateMessage('common.message.syncSuccessful'));
  } catch {
    return;
  } finally {
    loading.value = false;
  }
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'system/tenant/export',
    {
      ...queryParams.value
    },
    `tenant_${getExportTimestamp()}.xlsx`
  );
};

/**同步租户字典*/
const handleSyncTenantDict = async () => {
  await proxy?.$modal.confirm(translateMessage('system.tenant.syncDictionariesAcrossAllTenants'));
  const res = await syncTenantDict();
  proxy?.$modal.msgSuccess(res.msg);
};

/**同步租户参数配置*/
const handleSyncTenantConfig = async () => {
  await proxy?.$modal.confirm(translateMessage('system.tenant.syncParameterSettingsAcrossAllTenants'));
  const res = await syncTenantConfig();
  proxy?.$modal.msgSuccess(res.msg);
};

onMounted(() => {
  getList();
});
</script>
