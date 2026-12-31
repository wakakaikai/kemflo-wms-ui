<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.configurationKey')" prop="configKey">
              <el-input v-model="queryParams.configKey" :placeholder="$t('common.fields.configurationKey')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.bucketName')" prop="bucketName">
              <el-input v-model="queryParams.bucketName" :placeholder="$t('common.message.enter', { field: $t('common.fields.bucketName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('system.auto.defaultOrNot_8f91be')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable>
                <el-option key="0" :label="$t('common.label.yes')" value="0" />
                <el-option key="1" :label="$t('common.label.no')" value="1" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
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
            <el-button v-hasPermi="['system:ossConfig:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:ossConfig:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()"
              >{{ $t('common.action.edit') }}</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:ossConfig:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              {{ $t('common.action.delete') }}
            </el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="ossConfigList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('system.auto.primaryKey_611fe5')" align="center" prop="ossConfigId" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.configurationKey')" align="center" prop="configKey" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.site')" align="center" prop="endpoint" width="200" />
        <el-table-column v-if="columns[3].visible" :label="$t('system.auto.customDomainName_5e1973')" align="center" prop="domain" width="200" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.bucketName')" align="center" prop="bucketName" />
        <el-table-column v-if="columns[5].visible" :label="$t('system.auto.prefix_969de5')" align="center" prop="prefix" />
        <el-table-column v-if="columns[6].visible" :label="$t('system.auto.domain_e7083a')" align="center" prop="region" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.bucketPermissionType')" align="center" prop="accessPolicy">
          <template #default="scope">
            <el-tag v-if="scope.row.accessPolicy === '0'" type="warning">private</el-tag>
            <el-tag v-if="scope.row.accessPolicy === '1'" type="success">public</el-tag>
            <el-tag v-if="scope.row.accessPolicy === '2'" type="info">custom</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[8].visible" :label="$t('system.auto.defaultOrNot_8f91be')" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" fixed="right" align="center" width="150" class-name="small-padding">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['system:ossConfig:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['system:ossConfig:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改对象存储配置对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="800px" append-to-body>
      <el-form ref="ossConfigFormRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item :label="$t('common.fields.configurationKey')" prop="configKey">
          <el-input v-model="form.configKey" :placeholder="$t('common.message.enter', { field: $t('common.fields.configurationKey') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.site')" prop="endpoint">
          <el-input v-model="form.endpoint" :placeholder="$t('common.message.enter', { field: $t('common.fields.site') })">
            <template #prefix>
              <span style="color: #999">{{ protocol }}</span>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('system.auto.customDomainName_5e1973')" prop="domain">
          <el-input v-model="form.domain" :placeholder="$t('system.auto.pleaseEnterACustom_4f3685')">
            <template #prefix>
              <span style="color: #999">{{ protocol }}</span>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="accessKey" prop="accessKey">
          <el-input v-model="form.accessKey" :placeholder="$t('common.message.enter', { field: $t('common.fields.accesskey') })" />
        </el-form-item>
        <el-form-item label="secretKey" prop="secretKey">
          <el-input v-model="form.secretKey" :placeholder="$t('system.auto.pleaseEnterTheSecret_0ef0e8')" show-password />
        </el-form-item>
        <el-form-item :label="$t('common.fields.bucketName')" prop="bucketName">
          <el-input v-model="form.bucketName" :placeholder="$t('common.message.enter', { field: $t('common.fields.bucketName') })" />
        </el-form-item>
        <el-form-item :label="$t('system.auto.prefix_969de5')" prop="prefix">
          <el-input v-model="form.prefix" :placeholder="$t('system.auto.pleaseEnterThePrefix_6a42c3')" />
        </el-form-item>
        <el-form-item :label="$t('system.auto.isItHttps_09c2ac')">
          <el-radio-group v-model="form.isHttps">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.fields.bucketPermissionType')">
          <el-radio-group v-model="form.accessPolicy">
            <el-radio value="0">private</el-radio>
            <el-radio value="1">public</el-radio>
            <el-radio value="2">custom</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('system.auto.domain_e7083a')" prop="region">
          <el-input v-model="form.region" :placeholder="$t('system.auto.pleaseEnterTheDomain_63d034')" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.label.enterText')" />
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

<script setup name="OssConfig" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listOssConfig, getOssConfig, delOssConfig, addOssConfig, updateOssConfig, changeOssConfigStatus } from '@/api/system/ossConfig';
import { OssConfigForm, OssConfigQuery, OssConfigVO } from '@/api/system/ossConfig/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_yes_no } = toRefs<any>(proxy?.useDict('sys_yes_no'));

const ossConfigList = ref<OssConfigVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const ossConfigFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('system.auto.primaryKey_611fe5'), visible: false },
  { key: 1, label: translateMessage('common.fields.configurationKey'), visible: true },
  { key: 2, label: translateMessage('common.fields.site'), visible: true },
  { key: 3, label: translateMessage('system.auto.customDomainName_5e1973'), visible: true },
  { key: 4, label: translateMessage('common.fields.bucketName'), visible: true },
  { key: 5, label: translateMessage('system.auto.prefix_969de5'), visible: true },
  { key: 6, label: translateMessage('system.auto.domain_e7083a'), visible: true },
  { key: 7, label: translateMessage('common.fields.bucketPermissionType'), visible: true },
  { key: 8, label: translateMessage('common.fields.status'), visible: true }
]);

const initFormData: OssConfigForm = {
  ossConfigId: undefined,
  configKey: '',
  accessKey: '',
  secretKey: '',
  bucketName: '',
  prefix: '',
  endpoint: '',
  domain: '',
  isHttps: 'N',
  accessPolicy: '1',
  region: '',
  status: '1',
  remark: ''
};
const data = reactive<PageData<OssConfigForm, OssConfigQuery>>({
  form: { ...initFormData },
  // 查询参数
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    configKey: '',
    bucketName: '',
    status: ''
  },
  rules: {
    configKey: [{ required: true, message: requiredFieldMessage('configkey'), trigger: 'blur' }],
    accessKey: [
      { required: true, message: requiredFieldMessage('accesskey'), trigger: 'blur' },
      {
        min: 2,
        max: 200,
        message: validationMessage('common.validation.accesskeyMustBe2To'),
        trigger: 'blur'
      }
    ],
    secretKey: [
      { required: true, message: requiredFieldMessage('secretkey'), trigger: 'blur' },
      {
        min: 2,
        max: 100,
        message: validationMessage('common.validation.secretkeyMustBe2To'),
        trigger: 'blur'
      }
    ],
    bucketName: [
      { required: true, message: requiredFieldMessage('bucketname'), trigger: 'blur' },
      {
        min: 2,
        max: 100,
        message: validationMessage('common.validation.bucketnameMustBe2To'),
        trigger: 'blur'
      }
    ],
    endpoint: [
      { required: true, message: requiredFieldMessage('endpoint'), trigger: 'blur' },
      {
        min: 2,
        max: 100,
        message: validationMessage('common.validation.endpointMustBe2To'),
        trigger: 'blur'
      }
    ],
    accessPolicy: [{ required: true, message: requiredFieldMessage('accesspolicy'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const protocol = computed(() => (form.value.isHttps === 'Y' ? 'https://' : 'http://'));

/** 查询对象存储配置列表 */
const getList = async () => {
  loading.value = true;
  const res = await listOssConfig(queryParams.value);
  ossConfigList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};
/** 取消按钮 */
const cancel = () => {
  dialog.visible = false;
  reset();
};
/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  ossConfigFormRef.value?.resetFields();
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
/** 选择条数  */
const handleSelectionChange = (selection: OssConfigVO[]) => {
  ids.value = selection.map((item) => item.ossConfigId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};
/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加对象存储配置';
};
/** 修改按钮操作 */
const handleUpdate = async (row?: OssConfigVO) => {
  reset();
  const ossConfigId = row?.ossConfigId || ids.value[0];
  const res = await getOssConfig(ossConfigId);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改对象存储配置';
};
/** 提交按钮 */
const submitForm = () => {
  ossConfigFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.ossConfigId) {
        await updateOssConfig(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addOssConfig(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.added'));
      dialog.visible = false;
      await getList();
    }
  });
};
/** 状态修改  */
const handleStatusChange = async (row: OssConfigVO) => {
  const text = translateMessage(row.status === '0' ? 'common.action.enable' : 'common.action.disable');
  try {
    await proxy?.$modal.confirm(translateMessage('common.message.confirmConfigAction', { action: text, key: row.configKey }));
    await changeOssConfigStatus(row.ossConfigId, row.status, row.configKey);
    await getList();
    proxy?.$modal.msgSuccess(translateMessage('common.message.actionSuccessful', { action: text }));
  } catch {
    return;
  } finally {
    row.status = row.status === '0' ? '1' : '0';
  }
};
/** 删除按钮操作 */
const handleDelete = async (row?: OssConfigVO) => {
  const ossConfigIds = row?.ossConfigId || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('ossConfiguration', ossConfigIds));
  loading.value = true;
  await delOssConfig(ossConfigIds).finally(() => (loading.value = false));
  await getList();
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
};

onMounted(() => {
  getList();
});
</script>
