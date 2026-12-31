<template>
  <div v-loading="loading" class="hidden-code-editor">
    <div class="action-bar">
      <el-button icon="ArrowLeft" @click="goBack">{{ $t('common.action.back') }}</el-button>
      <el-button type="primary" icon="Check" @click="handleSave">{{ $t('common.action.save') }}</el-button>
    </div>

    <el-card shadow="never" class="section-card">
      <template #header><div class="section-title">{{ $t('common.label.generalInformation') }}</div></template>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-row :gutter="28">
          <el-col :xs="24" :sm="12" :lg="6">
            <el-form-item :label="$t('common.fields.type')" prop="groupType">
              <el-select v-model="form.groupType" :placeholder="$t('common.message.choose', { field: $t('common.fields.type') })" class="w-full">
                <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="6">
            <el-form-item :label="$t('common.fields.hiddenCodeVariable')" prop="hiddenCodeGroup">
              <el-input v-model="form.hiddenCodeGroup" :disabled="isEdit" :placeholder="$t('common.message.enter', { field: $t('common.fields.hiddenCodeVariable') })" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="6">
            <el-form-item :label="$t('common.fields.description')" prop="description">
              <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" maxlength="200" clearable />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="6">
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="form.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" class="w-full">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="section-card detail-card">
      <template #header><div class="section-title">{{ $t('mes.auto.details_b6e664') }}</div></template>
      <div class="detail-toolbar">
        <el-button icon="Plus" @click="handleAddDetail">{{ $t('common.action.add') }}</el-button>
        <el-button icon="Delete" :disabled="selectedDetails.length === 0" @click="handleDeleteDetail">{{ $t('common.action.delete') }}</el-button>
      </div>
      <el-table :data="detailList" border @selection-change="handleDetailSelectionChange">
        <el-table-column type="selection" width="54" align="center" />
        <el-table-column :label="$t('mes.common.sequence')" min-width="180" align="center">
          <template #default="scope">
            <el-input-number v-model="scope.row.sequence" :min="1" :max="999999" :controls="false" class="cell-input" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.actualValue')" min-width="260" align="center">
          <template #default="scope">
            <el-input v-model="scope.row.plainCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.actualValue') })" maxlength="100" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('mes.common.hiddenCodeValue')" min-width="260" align="center">
          <template #default="scope">
            <el-input v-model="scope.row.hiddenCode" :placeholder="$t('common.message.enter', { field: $t('mes.common.hiddenCodeValue') })" maxlength="100" />
          </template>
        </el-table-column>
      </el-table>
      <div class="detail-footer">{{ $t('common.label.total') }}{{ detailList.length }}{{ $t('mes.auto.records_69d28a') }}</div>
    </el-card>
  </div>
</template>

<script setup lang="ts" name="MesHiddenCodeEdit">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { addHiddenCode, getHiddenCode, listHiddenCode, updateHiddenCode } from '@/api/mes/hiddenCode';
import type { HiddenCodeForm } from '@/api/mes/hiddenCode/types';
import { addHiddenCodeDetail, delHiddenCodeDetail, listHiddenCodeDetail, updateHiddenCodeDetail } from '@/api/mes/hiddenCodeDetail';
import type { HiddenCodeDetailForm, HiddenCodeDetailVO } from '@/api/mes/hiddenCodeDetail/types';

type DetailRow = HiddenCodeDetailForm & { rowKey: string };

const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const loading = ref(false);
const formRef = ref<ElFormInstance>();
const selectedDetails = ref<DetailRow[]>([]);
const detailList = ref<DetailRow[]>([]);
const deletedDetailIds = ref<Array<number | string>>([]);
const isEdit = computed(() => Boolean(route.params.id));

const typeOptions = [
  { label: translateMessage('mes.auto.yearOfHiddenCode_9c7362'), value: 'YEAR' },
  { label: translateMessage('mes.auto.hiddenCodeMonth_1d9984'), value: 'MONTH' },
  { label: translateMessage('mes.auto.hiddenCodeDay_b94954'), value: 'DAY' }
];

const statusOptions = [
  { label: translateMessage('automation.definition.enabled'), value: 'ENABLED' },
  { label: translateMessage('mes.auto.disabled_0fe5a9'), value: 'DISABLED' }
];

const form = reactive<HiddenCodeForm>({
  id: undefined,
  handle: undefined,
  hiddenCodeGroup: '',
  description: '',
  groupType: 'YEAR',
  status: 'ENABLED'
});

const rules: ElFormRules = {
  groupType: [{ required: true, message: requiredFieldMessage('type', 'choose'), trigger: 'change' }],
  hiddenCodeGroup: [{ required: true, message: requiredFieldMessage('hiddenCodeVariable', 'enter'), trigger: 'blur' }],
  description: [{ required: true, message: requiredFieldMessage('description', 'enter'), trigger: 'blur' }],
  status: [{ required: true, message: requiredFieldMessage('status', 'choose'), trigger: 'change' }]
};

const createDetailRow = (sequence?: number): DetailRow => ({
  rowKey: `${Date.now()}_${Math.random()}`,
  sequence: sequence ?? detailList.value.length + 1,
  plainCode: '',
  hiddenCode: ''
});

const loadDetails = async (hiddenCodeGroupBo: string) => {
  const res = await listHiddenCodeDetail({
    pageNum: 1,
    pageSize: 1000,
    hiddenCodeGroupBo
  });
  detailList.value = res.rows.map((item: HiddenCodeDetailVO) => ({ ...item, rowKey: String(item.id) }));
};

const loadData = async () => {
  if (!isEdit.value) {
    detailList.value = [createDetailRow(10)];
    return;
  }
  loading.value = true;
  try {
    const res = await getHiddenCode(route.params.id as string);
    Object.assign(form, res.data);
    if (form.handle) await loadDetails(form.handle);
  } finally {
    loading.value = false;
  }
};

const handleAddDetail = () => detailList.value.push(createDetailRow());

const handleDetailSelectionChange = (selection: DetailRow[]) => {
  selectedDetails.value = selection;
};

const handleDeleteDetail = () => {
  const selectedKeys = new Set(selectedDetails.value.map((item) => item.rowKey));
  selectedDetails.value.forEach((item) => {
    if (item.id) deletedDetailIds.value.push(item.id);
  });
  detailList.value = detailList.value.filter((item) => !selectedKeys.has(item.rowKey));
  selectedDetails.value = [];
};

const validateDetails = () => {
  if (detailList.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('mes.hiddenCode.addAtLeastOneDetailLine'));
    return false;
  }
  const invalidIndex = detailList.value.findIndex((item) => !item.sequence || item.plainCode === undefined || item.plainCode === '' || item.hiddenCode === undefined || item.hiddenCode === '');
  if (invalidIndex >= 0) {
    proxy?.$modal.msgWarning(translateMessage('common.message.rowIncomplete', { index: invalidIndex + 1 }));
    return false;
  }
  return true;
};

const resolveCreatedMaster = async () => {
  const res = await listHiddenCode({ pageNum: 1, pageSize: 10, hiddenCodeGroup: form.hiddenCodeGroup });
  const master = res.rows.find((item) => item.hiddenCodeGroup === form.hiddenCodeGroup);
  if (!master) throw new Error(translateMessage('mes.auto.theNewlyCreatedImplicit_4f4463'));
  form.id = master.id;
  form.handle = master.handle;
};

const saveDetails = async () => {
  if (deletedDetailIds.value.length > 0) {
    await delHiddenCodeDetail(deletedDetailIds.value.join(','));
  }
  await Promise.all(
    detailList.value.map((item) => {
      const detail: HiddenCodeDetailForm = {
        id: item.id,
        hiddenCodeGroupBo: form.handle,
        sequence: item.sequence,
        plainCode: item.plainCode,
        hiddenCode: item.hiddenCode
      };
      return item.id ? updateHiddenCodeDetail(detail) : addHiddenCodeDetail(detail);
    })
  );
};

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid || !validateDetails()) return;

  loading.value = true;
  try {
    if (isEdit.value) {
      await updateHiddenCode(form);
    } else {
      await addHiddenCode(form);
      await resolveCreatedMaster();
    }
    await saveDetails();
    proxy?.$modal.msgSuccess(translateMessage('common.message.saved'));
    goBack();
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  if (proxy?.$tab?.closePage) {
    proxy.$tab.closePage();
  } else {
    router.back();
  }
};

onMounted(loadData);
</script>

<style scoped lang="scss">
.hidden-code-editor {
  min-height: calc(100vh - 84px);
  padding: 12px;
  background: #f3f4f7;
}

.action-bar {
  padding: 10px 14px;
  margin-bottom: 10px;
  background: #fff;
}

.section-card {
  margin-bottom: 10px;
  border: 0;
}

.section-title {
  padding-left: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #244a90;
  border-left: 4px solid #315eb5;
}

.detail-toolbar {
  margin-bottom: 8px;
}

.detail-footer {
  padding: 10px 8px 0;
  color: #303133;
}

.cell-input {
  width: 100%;
}

:deep(.el-card__header) {
  padding: 10px 14px;
}

:deep(.detail-card .el-card__body) {
  padding: 10px 14px 14px;
}

:deep(.el-table th.el-table__cell) {
  background-color: #f1f4fa;
  color: #303133;
}

:deep(.el-table .el-input__wrapper),
:deep(.el-table .el-input-number .el-input__wrapper) {
  box-shadow: none;
}
</style>
