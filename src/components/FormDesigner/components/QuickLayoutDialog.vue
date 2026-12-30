<template>
  <el-dialog v-model="visible" :title="$t('lowcode.common.quickLayout')" width="560px" append-to-body>
    <p class="hint">{{ $t('lowcode.auto.afterSelectingAColumn_169020') }}</p>
    <div class="preset-grid">
      <button v-for="item in presets" :key="item.key" type="button" class="preset-card" @click="choose(item.spans)">
        <div class="preset-preview" :style="{ gridTemplateColumns: item.template }">
          <span v-for="n in item.spans.length" :key="n" />
        </div>
        <span class="preset-label">{{ item.label }}</span>
      </button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
const visible = defineModel<boolean>({ default: false });
const emit = defineEmits<{ apply: [spans: number[]] }>();

const presets = [
  { key: '1', label: translateMessage('lowcode.auto.singleColumn_f870e1'), spans: [24], template: '1fr' },
  { key: '2', label: translateMessage('lowcode.auto.twoColumns_6e051d'), spans: [12, 12], template: '1fr 1fr' },
  { key: '3', label: translateMessage('lowcode.auto.threeColumns_75cb02'), spans: [8, 8, 8], template: '1fr 1fr 1fr' },
  { key: '4', label: translateMessage('lowcode.auto.fourColumns_eae6b7'), spans: [6, 6, 6, 6], template: '1fr 1fr 1fr 1fr' },
  { key: '1-2', label: translateMessage('lowcode.auto.narrowOnTheLeft_c088a8'), spans: [8, 16], template: '1fr 2fr' },
  { key: '2-1', label: translateMessage('lowcode.auto.wideOnTheLeft_89e437'), spans: [16, 8], template: '2fr 1fr' }
];

function choose(spans: number[]) {
  emit('apply', spans);
  visible.value = false;
}
</script>

<style scoped>
.hint {
  margin: 0 0 16px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  line-height: 1.5;
}
.preset-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.preset-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  color: var(--el-text-color-primary);
}
.preset-card:hover {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.preset-preview {
  display: grid;
  gap: 6px;
  height: 52px;
}
.preset-preview span {
  display: block;
  border-radius: 3px;
  background: #c6d8f5;
}
.preset-label {
  font-size: 13px;
  text-align: center;
}
</style>
