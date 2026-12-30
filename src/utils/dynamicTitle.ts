import i18n from '@/lang';
import defaultSettings from '@/settings';
import { useSettingsStore } from '@/store/modules/settings';

/**
 * 动态修改标题
 */
export const useDynamicTitle = () => {
  const settingsStore = useSettingsStore();
  const translated = i18n.global.locale.value === 'zh_CN' ? '' : i18n.global.t('auth.login.title');
  if (settingsStore.dynamicTitle) {
    document.title = settingsStore.title + ' - ' + (translated || import.meta.env.VITE_APP_TITLE);
  } else {
    document.title = translated || (defaultSettings.title as string);
  }
};
