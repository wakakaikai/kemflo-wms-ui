<template>
  <el-alert v-if="notice" :key="notice.text" :type="notice.type" show-icon class="mes-feedback" @close="notice = undefined">
    <template #title>
      <span class="mes-feedback-text">{{ notice.text }}</span>
    </template>
  </el-alert>
</template>

<script setup lang="ts">
import type { MesNotice } from './useMesAlert';

const notice = defineModel<MesNotice>();
</script>

<style scoped>
.mes-feedback {
  margin-bottom: 10px;
  align-items: center;
}
.mes-feedback :deep(.el-alert__content) {
  flex: 1;
  min-width: 0;
  padding-right: 22px;
}
.mes-feedback-text {
  display: block;
  line-height: 20px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
  max-height: 28vh;
  overflow-y: auto;
}
</style>
