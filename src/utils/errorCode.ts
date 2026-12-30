import i18n from '@/lang';

const statusKeys: Readonly<Partial<Record<number, string>>> = {
  401: 'common.request.unauthorized',
  403: 'common.request.forbidden',
  404: 'common.request.notFound'
};

export const getApiErrorMessage = (code?: number, message?: string): string =>
  String(message ?? '').trim() || i18n.global.t((code === undefined ? undefined : statusKeys[code]) ?? 'common.request.unknown');
