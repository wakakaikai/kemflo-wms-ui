import { createI18n } from 'vue-i18n';
import { useStorage } from '@vueuse/core';
import { watch } from 'vue';
import { LanguageEnum } from '@/enums/LanguageEnum';
import zh_CN from '@/lang/zh_CN';
import en_US from '@/lang/en_US';
import th_TH from '@/lang/th_TH';

const savedLanguage = useStorage<LanguageEnum>('language', LanguageEnum.zh_CN);
const messages = { zh_CN, en_US, th_TH };

export const getLanguage = (): LanguageEnum =>
  Object.prototype.hasOwnProperty.call(messages, savedLanguage.value) ? savedLanguage.value : LanguageEnum.zh_CN;

export const setLanguage = (language: LanguageEnum): void => {
  savedLanguage.value = language;
};

export const getLanguageTag = (): string => getLanguage().replace('_', '-');

const i18n = createI18n({
  globalInjection: true,
  legacy: false,
  locale: getLanguage(),
  fallbackLocale: {
    th_TH: [LanguageEnum.en_US, LanguageEnum.zh_CN],
    default: [LanguageEnum.zh_CN]
  },
  messages
});

watch(
  getLanguage,
  (language) => {
    i18n.global.locale.value = language;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = getLanguageTag();
    }
  },
  { immediate: true, flush: 'sync' }
);

export default i18n;
export type LanguageType = typeof zh_CN;
