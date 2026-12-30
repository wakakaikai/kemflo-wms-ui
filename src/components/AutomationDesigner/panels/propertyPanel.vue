<template>
  <div class="property-panel-inner" :class="{ 'is-drawer': drawerMode }">
    <div v-if="!node" class="empty-hint">
      <el-icon style="font-size: 40px; color: #d6e4ff"><Collection /></el-icon>
      <p>{{ $t('automation.auto.selectANodeIn_2b5200') }}<br />{{ $t('automation.auto.editPropertyConfigurationHere_c92d33') }}</p>
    </div>
    <template v-else>
      <div v-if="!drawerMode" class="node-info-bar">
        <el-tag size="small" :color="nodeConfig?.color || '#1677ff'" effect="dark" disable-transitions>{{ nodeConfig?.label || nodeType }}</el-tag>
        <span style="font-size:12px;color:#86909c">ID: {{ nodeId }}</span>
      </div>
      <el-form :model="formData" label-position="top" size="default" class="property-form">
        <el-form-item :label="$t('automation.auto.nodeName_3de90b')">
          <el-input v-model="formData.name" :placeholder="$t('common.message.enter', { field: $t('common.fields.name') })" @change="handleChange" />
        </el-form-item>
        <el-form-item v-if="drawerMode" :label="$t('automation.auto.nodeAlias_fc60b9')">
          <el-input v-model="formData.alias" :placeholder="$t('common.label.optional')" @change="handleChange" />
        </el-form-item>
        <el-form-item v-if="drawerMode" :label="$t('automation.auto.nodeDescription_88a535')">
          <el-input v-model="formData.description" type="textarea" :rows="2" :placeholder="$t('common.label.optional')" @change="handleChange" />
        </el-form-item>
        <h4 class="section-title">{{ $t('automation.auto.nodeConfiguration_7eddbd') }}</h4>
        <template v-if="configFields.length > 0 && nodeType !== 'HTTP_CALL'">
          <el-form-item
            v-for="field in configFields"
            :key="field.key"
            :label="field.label"
            :required="field.required"
          >
            <el-input
              v-if="field.type === 'input'"
              v-model="formData[field.key]"
              :placeholder="field.placeholder"
              @change="handleChange"
            />
            <el-input-number
              v-else-if="field.type === 'number'"
              v-model="formData[field.key]"
              :min="0"
              controls-position="right"
              style="width: 100%"
              @change="handleChange"
            />
            <el-select
              v-else-if="field.type === 'select'"
              v-model="formData[field.key]"
              :placeholder="$t('common.label.select')"
              :multiple="false"
              style="width: 100%"
              @change="handleChange"
            >
              <el-option
                v-for="opt in field.options"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-radio-group
              v-else-if="field.type === 'radio'"
              v-model="formData[field.key]"
              class="http-method-group"
              @change="handleChange"
            >
              <el-radio-button
                v-for="opt in field.options"
                :key="opt.value"
                :label="opt.value"
              >{{ opt.label }}</el-radio-button>
            </el-radio-group>
            <el-input
              v-else-if="field.type === 'textarea'"
              v-model="formData[field.key]"
              type="textarea"
              :rows="3"
              :placeholder="field.placeholder"
              @change="handleChange"
            />
            <KeyValueListEditor
              v-else-if="field.type === 'keyValueList'"
              v-model="formData[field.key]"
              :key-placeholder="field.placeholder || $t('common.fields.name')"
              :value-placeholder="$t('common.fields.value')"
              add-label="+ header"
              @change="handleChange"
            />
            <el-input
              v-else-if="field.type === 'json'"
              v-model="formData[field.key]"
              type="textarea"
              :rows="4"
              :placeholder="field.placeholder || $t('automation.auto.jsonFormat_36273a')"
              @change="handleChange"
            />
            <el-switch
              v-else-if="field.type === 'switch'"
              v-model="formData[field.key]"
              @change="handleChange"
            />
          </el-form-item>
        </template>
        <div v-else class="no-config">{{ $t('automation.auto.noAdditionalConfigurationRequired_0f993f') }}</div>

        <h4 class="section-title">{{ $t('automation.auto.failureStrategy_d10d20') }}</h4>
        <el-form-item :label="$t('automation.auto.strategy_f3c498')">
          <el-select v-model="formData.failStrategy" style="width: 100%" @change="handleChange">
            <el-option :label="$t('common.label.stop')" value="STOP" />
            <el-option :label="$t('automation.designer.skipAndContinue')" value="CONTINUE" />
            <el-option :label="$t('common.label.retry')" value="RETRY" />
          </el-select>
        </el-form-item>

        <template v-if="formData.failStrategy === 'RETRY'">
          <el-form-item :label="$t('automation.auto.maximumNumberOfRetries_11b03b')">
            <el-input-number v-model="retry.maxRetryCount" :min="0" :max="10" @change="handleChange" />
          </el-form-item>
          <el-form-item :label="$t('automation.auto.retryIntervalSeconds_30358e')">
            <el-input-number v-model="retry.retryInterval" :min="1" :max="300" @change="handleChange" />
          </el-form-item>
        </template>

        <h4 class="section-title">{{ $t('automation.auto.timeoutSettings_f6709e') }}</h4>
        <el-form-item :label="$t('automation.auto.timeoutSeconds_caa570')">
          <el-input-number v-model="formData.timeout" :min="0" :max="86400" @change="handleChange" />
        </el-form-item>
      </el-form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { Node } from '@antv/x6';
import { Collection } from '@element-plus/icons-vue';
import { getNodeConfig } from '../types';
import { getConfigFormFields, FormField } from '../config/nodeConfig';
import KeyValueListEditor from './KeyValueListEditor.vue';
import { mapToKeyValueRows, keyValueRowsToMap } from './keyValueUtils';

const props = defineProps<{
  node: Node | null;
  drawerMode?: boolean;
}>();

const emit = defineEmits<{
  updateConfig: [config: Record<string, any>];
}>();

const formData = reactive<Record<string, any>>({});
const retry = reactive({ maxRetryCount: 3, retryInterval: 10 });
const configFields = ref<FormField[]>([]);
const nodeType = ref('');
const nodeId = ref('');

const nodeConfig = computed(() => getNodeConfig(nodeType.value));

function clearFormData() {
  Object.keys(formData).forEach((key) => {
    delete formData[key];
  });
}

function toFormValue(field: FormField, value: any) {
  if (field.type === 'keyValueList') {
    return mapToKeyValueRows(value);
  }
  if (field.type === 'radio' || field.type === 'select') {
    if (Array.isArray(value)) return value[0] ?? field.defaultValue ?? '';
    return value ?? field.defaultValue ?? '';
  }
  if (field.type === 'json') {
    if (value === undefined || value === null || value === '') return '';
    if (typeof value === 'string') return value;
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }
  return value;
}

function fromFormValue(field: FormField, value: any) {
  if (field.type === 'keyValueList') {
    return keyValueRowsToMap(Array.isArray(value) ? value : []);
  }
  if (field.type === 'radio' || field.type === 'select') {
    if (Array.isArray(value)) return value[0] ?? '';
    return value ?? '';
  }
  if (field.type !== 'json') return value;
  if (value === undefined || value === null || value === '') return value;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

watch(() => props.node, (newNode) => {
  if (!newNode) {
    clearFormData();
    configFields.value = [];
    nodeType.value = '';
    nodeId.value = '';
    return;
  }
  const data = newNode.getData() || {};
  nodeType.value = data.nodeType || '';
  nodeId.value = newNode.id;
  configFields.value = getConfigFormFields(nodeType.value);

  clearFormData();
  const config = data.config || {};
  const next: Record<string, any> = {
    name: data.label || newNode.attr('label/text') || '',
    alias: config.alias || '',
    description: config.description || '',
    failStrategy: config.failStrategy || 'STOP',
    timeout: config.timeout ?? 0,
  };
  configFields.value.forEach((field) => {
    const raw = config[field.key] !== undefined ? config[field.key] : field.defaultValue;
    next[field.key] = toFormValue(field, raw);
  });
  Object.assign(formData, next);
  Object.assign(retry, config.retry || { maxRetryCount: 3, retryInterval: 10 });
}, { immediate: true });

function handleChange() {
  if (!props.node) return;
  const config: Record<string, any> = {};
  configFields.value.forEach((f) => {
    config[f.key] = fromFormValue(f, formData[f.key]);
  });
  config.failStrategy = formData.failStrategy;
  config.timeout = formData.timeout;
  config.retry = { ...retry };
  if (formData.alias !== undefined) config.alias = formData.alias;
  if (formData.description !== undefined) config.description = formData.description;

  if (formData.name) {
    props.node.attr('label/text', formData.name);
    const data = props.node.getData() || {};
    props.node.setData({ ...data, label: formData.name });
  }

  emit('updateConfig', config);
}
</script>

<style scoped>
.property-panel-inner { padding: 0; }
.empty-hint {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 80px 24px; color: #c2c8d5;
  text-align: center;
}
.empty-hint .el-icon { font-size: 36px; color: #d6e4ff; }
.empty-hint p { margin-top: 12px; font-size: 13px; color: #8c8c8c; line-height: 1.5; }
.property-form { width: 100%; padding: 0 16px 16px; }
.section-title {
  font-size: 12px; font-weight: 600; color: #4e5969;
  padding: 12px 0 8px; margin: 0;
  border-top: 1px solid #f0f0f0;
}
.property-form :deep(.el-form-item) { margin-bottom: 12px; }
.property-form :deep(.el-form-item__label) { font-size: 12px; color: #4e5969; padding-bottom: 4px; }
.property-form :deep(.el-input__wrapper) { box-shadow: 0 0 0 1px #e5e6e8 inset; }
.property-form :deep(.el-input__wrapper:hover) { box-shadow: 0 0 0 1px #c9cdd4 inset; }
.property-form :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1px #1677ff inset; }
.node-info-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; border-bottom: 1px solid #f0f0f0; margin-bottom: 8px;
}
.no-config { font-size: 12px; color: #86909c; text-align: center; padding: 16px 0; }

.property-panel-inner.is-drawer .property-form {
  padding: 16px 20px 24px;
}
.property-panel-inner.is-drawer .section-title {
  font-size: 13px;
  color: #262626;
}
.property-panel-inner.is-drawer :deep(.el-form-item__label) {
  font-size: 13px;
  color: #595959;
}
.property-panel-inner.is-drawer :deep(.el-form-item.is-required .el-form-item__label::before) {
  color: #ff4d4f;
}
.http-test-block {
  padding: 0 0 8px;
}
.http-test-desc {
  font-size: 12px;
  color: #8c8c8c;
  margin: 0 0 10px;
}
.http-test-result {
  margin-top: 12px;
}
.http-test-meta {
  font-size: 12px;
  color: #52c41a;
  margin-bottom: 8px;
}
.http-test-body :deep(.el-textarea__inner) {
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  font-size: 12px;
  background: #fafafa;
}
.http-method-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  width: 100%;
}
.http-method-group :deep(.el-radio-button__inner) {
  min-width: 52px;
  padding: 8px 12px;
}
.property-form :deep(.kv-list) {
  margin-top: 2px;
}
</style>
