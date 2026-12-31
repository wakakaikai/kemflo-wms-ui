<template>
  <el-dropdown trigger="click" @command="handleLanguageChange">
    <button type="button" class="lang-select--style" :aria-label="$t('layout.navbar.language')">
      <img v-if="currentLanguage?.flag" :src="currentLanguage.flag" :alt="currentLanguage.label" class="lang-select__flag" />
      <svg-icon v-else icon-class="language" />
    </button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="option in languages" :key="option.value" :disabled="appStore.language === option.value" :command="option.value">
          <span class="lang-select__option">
            <img :src="option.flag" :alt="option.label" class="lang-select__flag" />
            <span>{{ option.label }}</span>
          </span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { translateMessage } from '@/utils/i18n';
import { LanguageEnum } from '@/enums/LanguageEnum';
import { useAppStore } from '@/store/modules/app';
import SvgIcon from '@/components/SvgIcon/index.vue';
import zhCNFlag from '@/assets/images/language/cn.png';
import enUSFlag from '@/assets/images/language/us.png';
import thTHFlag from '@/assets/images/language/th.png';

const appStore = useAppStore();
const languages = [
  { value: LanguageEnum.zh_CN, label: translateMessage('layout.auto.chinese_7be2d2'), flag: zhCNFlag },
  { value: LanguageEnum.en_US, label: 'English', flag: enUSFlag },
  { value: LanguageEnum.th_TH, label: 'ไทย', flag: thTHFlag }
];
const currentLanguage = computed(() => languages.find((option) => option.value === appStore.language));
const handleLanguageChange = (language: LanguageEnum) => appStore.changeLanguage(language);
</script>

<style lang="scss" scoped>
.lang-select--style {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 18px;
  line-height: 50px;
}
.lang-select__option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.lang-select__flag {
  width: 20px;
  height: 14px;
  border-radius: 2px;
  object-fit: cover;
}
</style>
