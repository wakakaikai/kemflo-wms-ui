import { shallowRef } from 'vue';
import { translateMessage } from '@/utils/i18n';

export type MesNotice = { type: 'success' | 'warning' | 'error'; text: string };

export function useMesAlert() {
  const notice = shallowRef<MesNotice>();
  const show = (type: MesNotice['type'], text: string) => {
    notice.value = { type, text };
  };
  const feedback = {
    success: (text: string) => show('success', text),
    warning: (text: string) => show('warning', text),
    error: (error: any) => show('error', error?.msg || error?.message || String(error || translateMessage('common.message.failed')))
  };
  return { notice, feedback };
}
