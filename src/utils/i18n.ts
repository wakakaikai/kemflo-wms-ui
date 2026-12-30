import i18n from '@/lang/index';
import { menuNames, permissionActions, tenantNames } from '@/lang/displayNames';
import { dictionaryLabels } from '@/lang/dictionaryLabels';

function displayName(names: typeof menuNames, raw: string): string {
  const key = raw.trim();
  if (!Object.prototype.hasOwnProperty.call(names, key)) return raw;
  const locale = i18n.global.locale.value;
  if (locale === 'th_TH') return names[key][1];
  if (locale === 'en_US') return names[key][0];
  return raw;
}

export const translateTenantName = (name?: string | null) => displayName(tenantNames, name ?? '');

export function translateRouteTitle(title?: string | null): string {
  if (!title) return '';
  const key = 'common.route.' + title;
  if (i18n.global.te(key)) return i18n.global.t(key);
  const translated = displayName(menuNames, title);
  if (translated !== title || i18n.global.locale.value === 'zh_CN') return translated;
  for (const action of Object.keys(permissionActions)) {
    if (!title.endsWith(action)) continue;
    const entity = title.slice(0, -action.length);
    const label = displayName(menuNames, entity);
    if (label !== entity) return displayName(permissionActions, action) + ' · ' + label;
  }
  return title;
}

export const menuTreeLabel = (item: { menuName?: string; label?: string }) =>
  translateRouteTitle(item.menuName ?? item.label);

/** Resolve the message at validation time so open forms follow locale changes. */
export const requiredFieldMessage = (field: string, mode: 'enter' | 'choose' | 'required' = 'required') => () =>
  i18n.global.t('common.message.' + mode, { field: i18n.global.t('common.fields.' + field) });

export const translateMessage = (key: string, params: Record<string, string | number> = {}) => i18n.global.t(key, params);

export const confirmDeleteMessage = (entity: string, ids: unknown) =>
  i18n.global.t('common.message.confirmDelete', { entity: i18n.global.t('common.entity.' + entity), ids: String(ids) });

export const validationMessage = (key: string, values: Record<string, string> = {}) => () => i18n.global.t(key, values);

/** Translate dialog headings without changing the title used by the form's edit logic. */
export function translateDialogTitle(title?: string) {
  if (!title || i18n.global.locale.value === 'zh_CN') return title;
  const match = /^(添加|新增|修改)(.+)$/.exec(title);
  if (!match) return translateRouteTitle(title);
  const entity = displayName(menuNames, match[2]);
  if (entity === match[2]) return title;
  const action = match[1] === '修改' ? '修改' : '新增';
  return displayName(permissionActions, action) + ' · ' + entity;
}

export function originalDisplayName(value: string | undefined, kind: 'tenant' | 'menu' | 'dictionary') {
  if (!value) return value;
  const names = kind === 'tenant' ? tenantNames : kind === 'dictionary' ? dictionaryLabels : menuNames;
  const matches = Object.keys(names).filter((name) => names[name].includes(value.trim()));
  return matches.length === 1 ? matches[0] : value;
}

/** For display only. Never pass a dictionary value or a parent code here. */
export const translateDictLabel = (label?: string | null) => displayName(dictionaryLabels, label ?? '');
