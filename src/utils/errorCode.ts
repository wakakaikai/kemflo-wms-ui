import i18n from '@/lang';

const statusKeys: Readonly<Partial<Record<number, string>>> = {
  401: 'request.unauthorized',
  403: 'request.forbidden',
  404: 'request.notFound'
};

export const getApiErrorMessage = (code?: number, message?: string): string =>
  String(message ?? '').trim() || i18n.global.t((code === undefined ? undefined : statusKeys[code]) ?? 'request.unknown');
