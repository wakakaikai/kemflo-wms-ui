<template>
  <div class="form-designer-page">
    <header class="designer-header">
      <div class="header-left">
        <h1>{{ formMeta.formName || $t('lowcode.auto.formDesigner_5424a3') }}</h1>
      </div>
      <el-tabs v-model="activeMode" class="designer-mode">
        <el-tab-pane :label="$t('lowcode.form.designForm')" name="design" />
        <el-tab-pane :label="$t('lowcode.auto.formSettings_4498f2')" name="settings" />
      </el-tabs>
      <div class="header-actions">
        <el-button link type="primary" icon="Clock">{{ $t('lowcode.form.history') }}</el-button>
        <el-button link type="primary" icon="MagicStick">{{ $t('lowcode.auto.aiFieldSuggestions_b6bd1d') }}</el-button>
        <el-button link type="primary" icon="Operation" @click="quickLayoutVisible = true">{{ $t('lowcode.common.quickLayout') }}</el-button>
        <el-button link type="primary" icon="View" @click="previewVisible = true">{{ $t('common.label.preview') }}</el-button>
        <el-button link type="primary" icon="DocumentChecked" :loading="saving" @click="handleSave">{{ $t('common.action.save') }}</el-button>
        <el-button link type="danger" icon="Close" @click="goBack">{{ $t('common.action.close') }}</el-button>
      </div>
    </header>

    <main class="designer-main">
      <FormDesigner v-show="activeMode === 'design'" ref="designerRef" v-model="schemaJson" />
      <div v-show="activeMode === 'settings'" class="setting-placeholder">
        <el-empty :description="$t('lowcode.auto.pleaseConfigureTheForm_8504f3')" />
      </div>
    </main>

    <el-dialog v-model="previewVisible" :title="$t('lowcode.auto.formPreview_dbf923')" width="720px" append-to-body destroy-on-close>
      <div :class="['preview-wrap', previewDeviceClass]">
        <FormRenderer :schema="previewSchema" />
      </div>
    </el-dialog>

    <QuickLayoutDialog v-model="quickLayoutVisible" @apply="handleQuickLayout" />
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { FormDesigner, FormRenderer, parseSchema } from '@/components/FormDesigner';
import QuickLayoutDialog from '@/components/FormDesigner/components/QuickLayoutDialog.vue';
import { getForm, saveFormDesign } from '@/api/lowcode/form';
import type { FormVO } from '@/api/lowcode/form/types';

const route = useRoute();
const router = useRouter();
const formId = computed(() => String(route.params.formId || ''));
const designerRef = ref<InstanceType<typeof FormDesigner>>();
const saving = ref(false);
const previewVisible = ref(false);
const quickLayoutVisible = ref(false);
const activeMode = ref('design');
const schemaJson = ref('');
const formMeta = ref<FormVO>({});

const previewSchema = computed(() => parseSchema(schemaJson.value));
const previewDeviceClass = computed(() => {
  const deviceRef = designerRef.value?.deviceType as { value?: string } | string | undefined;
  const device = typeof deviceRef === 'string' ? deviceRef : deviceRef?.value || 'adaptive';
  return device === 'mobile' ? 'preview-mobile' : device === 'desktop' ? 'preview-desktop' : 'preview-adaptive';
});

async function loadForm() {
  if (!formId.value) {
    ElMessage.error(translateMessage('lowcode.form.missingFormId'));
    return;
  }
  try {
    const res = await getForm(formId.value);
    formMeta.value = res.data;
    schemaJson.value = res.data.formConfigJson || '';
    designerRef.value?.resetSchema(schemaJson.value);
  } catch {
    ElMessage.error(translateMessage('lowcode.form.cannotLoadFormCheckPermissionsOrServer'));
  }
}

async function handleSave() {
  if (!formId.value) return;
  saving.value = true;
  try {
    await saveFormDesign({ id: formId.value, formConfigJson: schemaJson.value || JSON.stringify(parseSchema()) });
    ElMessage.success(translateMessage('common.message.saved'));
  } finally {
    saving.value = false;
  }
}

function handleQuickLayout(spans: number[]) {
  designerRef.value?.applyQuickLayout(spans);
  ElMessage.success(translateMessage('lowcode.form.quickLayoutApplied'));
}

function goBack() {
  router.push('/lowcode/form');
}

onMounted(loadForm);
</script>

<style scoped lang="scss">
.form-designer-page {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}
.designer-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 46px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid var(--el-border-color-light);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  h1 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: #303133;
  }
}
.designer-mode {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
}
.designer-mode :deep(.el-tabs__header) {
  margin: 0;
}
.designer-mode :deep(.el-tabs__nav-wrap::after) {
  display: none;
}
.designer-mode :deep(.el-tabs__item) {
  height: 46px;
  line-height: 46px;
  font-size: 13px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}
.header-actions :deep(.el-button) {
  padding: 0 4px;
  font-size: 13px;
}
.designer-main {
  flex: 1;
  min-height: 0;
}
.setting-placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.preview-wrap {
  padding: 8px;
}
.preview-mobile {
  max-width: 375px;
  margin: 0 auto;
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  padding: 12px;
}
.preview-desktop {
  max-width: 960px;
  margin: 0 auto;
}
</style>
