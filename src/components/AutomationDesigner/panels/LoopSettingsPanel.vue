<template>
  <div class="node-settings-panel loop-settings">
    <section class="settings-section">
      <div class="section-title">{{ $t('automation.designer.inputVariables') }}</div>
      <InputMappingEditor v-model="inputMapping" :node="node" @change="emitChange" />
    </section>

    <section class="settings-section">
      <div class="section-title">{{ $t('automation.auto.loopType_e5318b') }}</div>
      <el-radio-group v-model="form.loopType" class="loop-type-group" @change="emitChange">
        <el-radio value="infinite">{{ $t('automation.auto.infiniteLoop_fbf8fa') }}</el-radio>
        <el-radio value="counted">{{ $t('automation.auto.timesLoop_cff7fd') }}</el-radio>
        <el-radio value="array">{{ $t('automation.auto.iterativeLoop_48378e') }}</el-radio>
      </el-radio-group>
      <div v-if="form.loopType === 'counted'" class="loop-extra">
        <label class="field-label">{{ $t('automation.auto.numberOfCycles_1037bc') }}</label>
        <el-input-number v-model="form.maxLoopTimes" :min="1" :max="1000" controls-position="right" class="full-width" @change="emitChange" />
      </div>
      <div v-if="form.loopType === 'array'" class="loop-extra">
        <label class="field-label">{{ $t('automation.auto.iterateOverArrayVariables_006586') }}</label>
        <el-select v-model="form.collectionExpression" filterable allow-create clearable :placeholder="$t('automation.auto.selectObjectVariable_37d281')" class="full-width" @change="emitChange">
          <el-option v-for="opt in arrayOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>
      <p v-if="form.loopType === 'infinite'" class="section-desc">{{ $t('automation.auto.infiniteLoopsRequirePlacing_a3331c') }}</p>
    </section>

    <section class="settings-section">
      <div class="section-title">{{ $t('automation.auto.loopVariable_55dc63') }}</div>
      <p class="section-desc">{{ $t('automation.auto.systemVariablesCurrentlooptimesAnd_d19ef2') }}</p>
      <KeyValueListEditor
        v-model="loopParamsList"
        :key-placeholder="$t('automation.designer.variableName')"
        :value-placeholder="$t('automation.auto.variableValueOr_e15e9b')"
        :add-label="$t('automation.auto.addLoopVariable_cd24cf')"
        show-header
        :key-column-label="$t('automation.designer.variableName')"
        :value-column-label="$t('common.label.variableValue')"
        @change="emitChange"
      />
    </section>

    <section class="settings-section">
      <div class="section-title">{{ $t('automation.designer.outputVariables') }}</div>
      <el-input v-model="form.outputVar" placeholder="loopResult" @change="emitChange" />
      <p class="section-desc">{{ $t('automation.auto.pleaseConfigureTheVariables_6e65ac') }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { Node } from '@antv/x6';
import InputMappingEditor from './InputMappingEditor.vue';
import KeyValueListEditor from './KeyValueListEditor.vue';
import { mapToKeyValueRows, keyValueRowsToMap, type KeyValueRow } from './keyValueUtils';
import { collectUpstreamVariables } from './useUpstreamVariables';
import { getDefaultConfig } from '../config/nodeConfig';
import './settingsShared.css';

const props = defineProps<{ node: Node }>();
const emit = defineEmits<{ updateConfig: [config: Record<string, any>] }>();

const inputMapping = ref<Record<string, string>>({});
const loopParamsList = ref<KeyValueRow[]>([{ key: '', value: '' }]);
const form = reactive({
  loopType: 'counted',
  maxLoopTimes: 3,
  collectionExpression: '',
  variableName: 'item',
  outputVar: 'loopResult',
});

const arrayOptions = computed(() =>
  collectUpstreamVariables(props.node).map((opt) => ({
    label: opt.label,
    value: opt.value,
  })),
);

watch(
  () => props.node,
  (node) => {
    if (!node) return;
    const data = node.getData() || {};
    const cfg = { ...getDefaultConfig('LOOP'), ...(data.config || {}) };
    inputMapping.value = { ...(cfg.inputMapping || {}) };
    form.loopType = cfg.loopType || cfg.type || 'counted';
    form.maxLoopTimes = cfg.maxLoopTimes || cfg.maxIterations || 3;
    form.collectionExpression = cfg.collectionExpression || '';
    form.variableName = cfg.variableName || 'item';
    form.outputVar = cfg.outputVar || 'loopResult';
    loopParamsList.value = mapToKeyValueRows(cfg.loopParams);
  },
  { immediate: true },
);

function buildConfig() {
  return {
    inputMapping: { ...inputMapping.value },
    loopType: form.loopType,
    maxLoopTimes: form.maxLoopTimes,
    maxIterations: form.maxLoopTimes,
    collectionExpression: form.collectionExpression,
    variableName: form.variableName,
    loopParams: keyValueRowsToMap(loopParamsList.value),
    outputVar: form.outputVar,
  };
}

function emitChange() {
  if (!props.node) return;
  const config = buildConfig();
  const data = props.node.getData() || {};
  props.node.setData({ ...data, config: { ...data.config, ...config } });
  emit('updateConfig', config);
}

defineExpose({ emitChange });
</script>

<style scoped>
.loop-type-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.loop-extra {
  margin-top: 12px;
}
</style>
