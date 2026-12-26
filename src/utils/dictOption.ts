import type { DictDataVO } from '@/api/system/dict/data/types';
import { translateDictLabel } from '@/utils/i18n';

/** Both dictionary cache loaders use this adapter. Only the label follows the locale. */
export function toDictOption(row: DictDataVO): DictDataOption {
  const { dictLabel, dictValue, parentDictValue, listClass, cssClass } = row;
  return {
    get label() {
      return translateDictLabel(dictLabel);
    },
    value: dictValue,
    parentDictValue,
    elTagType: listClass,
    elTagClass: cssClass
  };
}
