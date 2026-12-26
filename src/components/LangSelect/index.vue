<template>
  <el-dropdown trigger="click" @command="handleLanguageChange">
    <button type="button" class="lang-select--style" :aria-label="$t('navbar.language')">
      <svg-icon icon-class="language" />
    </button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="option in languages" :key="option.value" :disabled="appStore.language === option.value" :command="option.value">
          {{ option.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { LanguageEnum } from '@/enums/LanguageEnum';
import { useAppStore } from '@/store/modules/app';
import SvgIcon from '@/components/SvgIcon/index.vue';

const appStore = useAppStore();
const languages = [
  { value: LanguageEnum.zh_CN, label: '中文' },
  { value: LanguageEnum.en_US, label: 'English' },
  { value: LanguageEnum.th_TH, label: 'ไทย' }
];
const handleLanguageChange = (language: LanguageEnum) => appStore.changeLanguage(language);
</script>

<style lang="scss" scoped>
.lang-select--style {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 18px;
  line-height: 50px;
}
</style>
