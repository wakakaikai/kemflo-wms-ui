<template>
  <div v-loading="loading" class="nc-group-editor">
    <div class="action-bar"><el-button icon="ArrowLeft" :disabled="saving" @click="goBack">{{ $t('common.action.back') }}</el-button><el-button type="primary" icon="Check" :loading="saving" :disabled="!ready || loading" @click="handleSave">{{ $t('common.action.save') }}</el-button></div>
    <el-alert v-if="loadFailed" :title="$t('mes.auto.unqualifiedGroupInformationFailed_faf808')" type="error" :closable="false" show-icon><el-button type="primary" link @click="loadData">{{ $t('mes.common.reload') }}</el-button></el-alert>
    <template v-else>
      <el-card shadow="never" class="section-card">
        <template #header><div class="section-title">{{ $t('common.label.basicInformation') }}</div></template>
        <el-form ref="formRef" :model="form" :rules="rules" :disabled="saving" label-width="150px">
          <el-row :gutter="40">
            <el-col :xs="24" :lg="12"
              ><el-form-item :label="$t('common.fields.nonconformanceGroup')" prop="ncGroup"><el-input v-model="form.ncGroup" :disabled="isEdit" :placeholder="$t('common.message.enter', { field: $t('common.fields.nonconformanceGroup') })" maxlength="100" /></el-form-item
            ></el-col>
            <el-col :xs="24" :lg="12"
              ><el-form-item :label="$t('common.fields.description')" prop="description"><el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" maxlength="200" clearable /></el-form-item
            ></el-col>
            <el-col :xs="24" :lg="12"
              ><el-form-item :label="$t('mes.ncGroup.applyToAllOperations')" prop="validAtAllOperations"><el-switch v-model="form.validAtAllOperations" active-value="true" inactive-value="false" /></el-form-item
            ></el-col>
            <el-col :xs="24" :lg="12"
              ><el-form-item :label="$t('common.fields.filterPriority')" prop="priority"><el-input-number v-model="form.priority" :min="0" :max="2147483647" :precision="0" controls-position="right" /></el-form-item
            ></el-col>
            <el-col :span="24"
              ><el-form-item :label="$t('common.label.remark')"><el-input v-model="form.remark" type="textarea" :rows="3" maxlength="500" show-word-limit :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" /></el-form-item
            ></el-col>
          </el-row>
        </el-form>
      </el-card>
      <el-card shadow="never" class="section-card">
        <template #header><div class="section-title">{{ $t('common.label.nonconformanceCodes') }}</div></template>
        <div class="member-panel" :class="{ 'is-saving': saving }">
          <el-transfer v-model="form.ncCodeBoList" :data="transferOptions" :titles="[$t('mes.ncGroup.availableCodes'), $t('mes.ncGroup.assignedCodes')]" filterable :filter-placeholder="$t('mes.auto.searchCodeOrDescription_379732')" target-order="push">
            <template #default="{ option }"
              ><span :title="option.label">{{ option.label }}</span></template
            >
          </el-transfer>
        </div>
        <p class="member-tip">{{ $t('mes.auto.memberAssociationsAreUpdated_75af61') }}</p>
      </el-card>
    </template>
  </div>
</template>

<script setup name="NcGroupEdit" lang="ts">
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import { addNcGroup, getNcGroup, listNcGroupCodeOptions, updateNcGroup } from '@/api/mes/ncGroup';
import type { NcGroupForm } from '@/api/mes/ncGroup/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();
const isEdit = computed(() => Boolean(route.params.id));
const loading = ref(false);
const saving = ref(false);
const ready = ref(false);
const loadFailed = ref(false);
const formRef = ref<ElFormInstance>();
const codeOptions = ref<Array<{ key: string; label: string; disabled?: boolean }>>([]);
const transferOptions = computed(() => codeOptions.value.map((option) => ({ ...option, disabled: saving.value })));
const defaults = (): NcGroupForm => ({ id: undefined, ncGroup: '', description: '', validAtAllOperations: 'true', priority: 0, remark: '', ncCodeBoList: [] });
const form = reactive<NcGroupForm>(defaults());
const rules = {
  ncGroup: [
    { required: true, message: requiredFieldMessage('nonconformanceGroup'), trigger: 'blur' },
    { pattern: /^[^,:\s]+$/, message: validationMessage('common.validation.nonconformanceGroupCannotContainSpaces'), trigger: 'blur' }
  ],
  priority: [{ required: true, message: requiredFieldMessage('filterPriority'), trigger: 'change' }]
};

const loadData = async () => {
  loading.value = true;
  ready.value = false;
  loadFailed.value = false;
  try {
    const [codes, detail] = await Promise.all([listNcGroupCodeOptions(), isEdit.value ? getNcGroup(route.params.id as string) : Promise.resolve(undefined)]);
    const data = detail?.data;
    if (isEdit.value && !data) throw new Error(translateMessage('mes.auto.unqualifiedGroupDoesNot_58ce70'));
    Object.assign(
      form,
      defaults(),
      data
        ? {
            id: data.id,
            ncGroup: data.ncGroup || '',
            description: data.description || '',
            validAtAllOperations: data.validAtAllOperations || 'true',
            priority: data.priority ?? 0,
            remark: data.remark || '',
            ncCodeBoList: [...new Set(data.ncCodeBoList || [])]
          }
        : {}
    );
    const options = new Map<string, { key: string; label: string }>();
    for (const code of codes.data || []) {
      if (code.handle) options.set(code.handle, { key: code.handle, label: [code.ncCode || code.handle, code.description].filter(Boolean).join(' — ') });
    }
    // 历史成员对应的代码被删除时仍可展示、保留或移除，不因选项缺失丢失关联。
    for (const handle of form.ncCodeBoList) {
      if (!options.has(handle)) options.set(handle, { key: handle, label: `${handle}${translateMessage('mes.auto.codeInformationMissing_e4ac69')}` });
    }
    codeOptions.value = [...options.values()];
    ready.value = true;
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
};
const goBack = () => {
  if (proxy?.$tab) proxy.$tab.closeOpenPage({ path: '/mes/ncGroup' });
  else router.push('/mes/ncGroup');
};
const handleSave = async () => {
  if (!ready.value || loading.value || saving.value) return;
  saving.value = true;
  try {
    if (!(await formRef.value?.validate().catch(() => false))) return;
    const payload: NcGroupForm = { ...form, ncCodeBoList: [...form.ncCodeBoList] };
    if (isEdit.value) await updateNcGroup(payload);
    else await addNcGroup(payload);
    proxy?.$modal.msgSuccess(translateMessage('common.message.saved'));
    goBack();
  } finally {
    saving.value = false;
  }
};
onMounted(loadData);
</script>

<style scoped>
.nc-group-editor {
  padding: 12px;
  min-height: calc(100vh - 84px);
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
  border-left: 4px solid #315eb5;
  font-size: 18px;
  font-weight: 600;
  color: #244a90;
}
.member-panel {
  overflow-x: auto;
  padding: 8px 0;
}
.member-panel :deep(.el-transfer) {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 760px;
}
.member-panel :deep(.el-transfer-panel) {
  width: 320px;
}
.member-panel :deep(.el-transfer-panel__body),
.member-panel :deep(.el-transfer-panel__list.is-filterable) {
  height: 360px;
}
.member-panel :deep(.el-transfer-panel__item.el-checkbox) {
  display: flex;
}
.member-panel :deep(.el-checkbox__label) {
  overflow: hidden;
  text-overflow: ellipsis;
}
.is-saving {
  pointer-events: none;
  opacity: 0.7;
}
.member-tip {
  margin-bottom: 0;
  font-size: 13px;
  color: #909399;
}
</style>
