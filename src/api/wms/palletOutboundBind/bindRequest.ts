import axios from 'axios';
import type { AxiosPromise } from 'axios';
import { HttpStatus } from '@/enums/RespEnum';
import { getLanguageTag } from '@/lang';
import { getToken } from '@/utils/auth';
import { getApiErrorMessage } from '@/utils/errorCode';
import { formatApiErrorMessage } from '@/utils/formatApiErrorMessage';
import type { PalletOutboundBindVO } from './types';

interface ApiResponseBody<T = unknown> {
  code?: number;
  msg?: string;
  data?: T;
}

const resolveApiMessage = (body: ApiResponseBody) => {
  const code = body.code ?? HttpStatus.SUCCESS;
  return formatApiErrorMessage(getApiErrorMessage(code, body.msg)) || getApiErrorMessage(code);
};

const postBindPalletSilent = (url: string, bindId: string | number, palletNo: string): AxiosPromise<PalletOutboundBindVO> => {
  return axios
    .post<ApiResponseBody<PalletOutboundBindVO>>(
      url,
      { bindId, palletNo },
      {
        timeout: 120000,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          clientid: import.meta.env.VITE_APP_CLIENT_ID,
          Authorization: `Bearer ${getToken()}`,
          'Accept-Language': getLanguageTag()
        }
      }
    )
    .then((res) => {
      const body = res.data;
      const code = body.code ?? HttpStatus.SUCCESS;
      if (code !== HttpStatus.SUCCESS) {
        return Promise.reject(new Error(resolveApiMessage(body)));
      }
      return body as ApiResponseBody<PalletOutboundBindVO>;
    })
    .catch((error: unknown) => {
      const body = axios.isAxiosError<ApiResponseBody>(error) ? error.response?.data : undefined;
      if (body) {
        return Promise.reject(new Error(resolveApiMessage(body)));
      }
      return Promise.reject(error);
    }) as AxiosPromise<PalletOutboundBindVO>;
};

/**
 * 栈板绑定专用请求：错误由页面 el-alert 展示，不经过全局 request 拦截器的 ElMessage。
 */
export const bindOutboundPalletSilent = (bindId: string | number, palletNo: string): AxiosPromise<PalletOutboundBindVO> =>
  postBindPalletSilent(`${import.meta.env.VITE_APP_BASE_API}/wms/palletOutboundBind/bindPallet`, bindId, palletNo);

/**
 * 小米专用栈板绑定请求
 */
export const bindOutboundPalletMiSilent = (bindId: string | number, palletNo: string): AxiosPromise<PalletOutboundBindVO> =>
  postBindPalletSilent(`${import.meta.env.VITE_APP_BASE_API}/wms/palletOutboundBind/mi/bindPallet`, bindId, palletNo);
