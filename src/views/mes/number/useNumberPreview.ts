import { computed, nextTick, ref, watch, type Ref } from 'vue';
import { previewNumberParts } from '@/api/mes/number';
import type { NumberRuleLineVO } from '@/api/mes/number/types';

export const isDynamicPart = (line: NumberRuleLineVO) => line.partType === 'RANDOM_DIGIT' || line.partType === 'CRYPTIC_VARIABLE';

export function useNumberPreview(lines: Ref<NumberRuleLineVO[]>) {
  const pending = ref(false);
  const missing = ref(false);
  let request: Promise<void> | undefined;
  const parts = computed(() =>
    lines.value.filter(isDynamicPart).map((line) => ({
      line,
      partType: line.partType!,
      variableType: line.variableType || '',
      length: line.partType === 'RANDOM_DIGIT' ? Number(line.fixedValue || 1) : undefined
    }))
  );

  // 每次只批量解析动态段。固定值、序号和流水号编辑不重新抽取随机字符。
  watch(
    parts,
    (entries, _, onCleanup) => {
      let stale = false;
      onCleanup(() => {
        stale = true;
      });
      entries.forEach(({ line }) => {
        line.example1 = '';
      });
      const ready = entries.filter(({ variableType }) => variableType);
      pending.value = ready.length > 0;
      missing.value = false;
      if (!ready.length) {
        request = undefined;
        return;
      }
      request = previewNumberParts(ready.map(({ partType, variableType, length }) => ({ partType, variableType, length })))
        .then(({ data }) => {
          if (stale) return;
          ready.forEach(({ line }, index) => {
            line.example1 = data?.[index] || '';
          });
          missing.value = ready.some(({ line }) => !line.example1);
        })
        .catch(() => {
          if (!stale) missing.value = true;
        })
        .finally(() => {
          if (!stale) pending.value = false;
        });
    },
    { immediate: true }
  );

  const waitForPreview = async () => {
    await nextTick();
    let latest;
    do {
      latest = request;
      await latest;
    } while (latest !== request);
  };
  return { pending, missing, waitForPreview };
}
