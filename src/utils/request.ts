import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useUserStore } from '@/store/modules/user';
import { getToken } from '@/utils/auth';
import { blobValidate, tansParams } from '@/utils/ruoyi';
import cache from '@/plugins/cache';
import { HttpStatus } from '@/enums/RespEnum';
import { getApiErrorMessage } from '@/utils/errorCode';
import FileSaver from 'file-saver';
import i18n, { getLanguageTag } from '@/lang';
import { decryptBase64, decryptWithAes, encryptBase64, encryptWithAes, generateAesKey } from '@/utils/crypto';
import { decrypt, encrypt } from '@/utils/jsencrypt';
import router from '@/router';
import { formatApiErrorMessage } from '@/utils/formatApiErrorMessage';

const encryptHeader = 'encrypt-key';
// 是否显示重新登录
export const isRelogin = { show: false };
export const globalHeaders = () => {
  return {
    Authorization: 'Bearer ' + getToken(),
    clientid: import.meta.env.VITE_APP_CLIENT_ID,
    'Accept-Language': getLanguageTag()
  };
};

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8';
axios.defaults.headers['clientid'] = import.meta.env.VITE_APP_CLIENT_ID;
// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 120000,
  transitional: {
    // 超时错误更明确
    clarifyTimeoutError: true
  }
});

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers['Accept-Language'] = getLanguageTag();

    const isToken = config.headers?.isToken === false;
    // 是否需要防止数据重复提交
    const isRepeatSubmit = config.headers?.repeatSubmit === false;
    // 是否需要加密
    const isEncrypt = config.headers?.isEncrypt === 'true';

    if (getToken() && !isToken) {
      config.headers['Authorization'] = 'Bearer ' + getToken(); // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      let url = config.url + '?' + tansParams(config.params);
      url = url.slice(0, -1);
      config.params = {};
      config.url = url;
    }

    if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
      const requestObj = {
        url: config.url,
        data: typeof config.data === 'object' ? JSON.stringify(config.data) : config.data,
        time: new Date().getTime()
      };
      const sessionObj = cache.session.getJSON('sessionObj');
      if (sessionObj === undefined || sessionObj === null || sessionObj === '') {
        cache.session.setJSON('sessionObj', requestObj);
      } else {
        const s_url = sessionObj.url; // 请求地址
        const s_data = sessionObj.data; // 请求数据
        const s_time = sessionObj.time; // 请求时间
        const interval = 500; // 间隔时间(ms)，小于此时间视为重复提交
        if (s_data === requestObj.data && requestObj.time - s_time < interval && s_url === requestObj.url) {
          const message = i18n.global.t('common.request.repeat');
          console.warn(`[${s_url}]: ` + message);
          return Promise.reject(new Error(message));
        } else {
          cache.session.setJSON('sessionObj', requestObj);
        }
      }
    }
    if (import.meta.env.VITE_APP_ENCRYPT === 'true') {
      // 当开启参数加密
      if (isEncrypt && (config.method === 'post' || config.method === 'put')) {
        // 生成一个 AES 密钥
        const aesKey = generateAesKey();
        config.headers[encryptHeader] = encrypt(encryptBase64(aesKey));
        config.data = typeof config.data === 'object' ? encryptWithAes(JSON.stringify(config.data), aesKey) : encryptWithAes(config.data, aesKey);
      }
    }
    // FormData数据去请求头Content-Type
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (res: AxiosResponse) => {
    if (import.meta.env.VITE_APP_ENCRYPT === 'true') {
      // 加密后的 AES 秘钥
      const keyStr = res.headers[encryptHeader];
      // 加密
      if (keyStr != null && keyStr != '') {
        const data = res.data;
        // 请求体 AES 解密
        const base64Str = decrypt(keyStr);
        // base64 解码 得到请求头的 AES 秘钥
        const aesKey = decryptBase64(base64Str.toString());
        // aesKey 解码 data
        const decryptData = decryptWithAes(data, aesKey);
        // 将结果 (得到的是 JSON 字符串) 转为 JSON
        res.data = JSON.parse(decryptData);
      }
    }
    // 未设置状态码则默认成功状态
    const code = res.data.code || HttpStatus.SUCCESS;
    // 获取错误信息
    const msg = formatApiErrorMessage(getApiErrorMessage(code, res.data.msg)) || getApiErrorMessage(code);
    const showError = (res.config.headers as Record<string, unknown>)?.isShowError !== false;
    // 二进制数据则直接返回
    if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
      return res.data;
    }
    if (code === 401) {
      // prettier-ignore
      if (!isRelogin.show) {
        isRelogin.show = true;
        ElMessageBox.confirm(i18n.global.t('common.request.sessionExpired'), i18n.global.t('common.message.prompt'), {
          confirmButtonText: i18n.global.t('common.request.signInAgain'),
          cancelButtonText: i18n.global.t('common.action.cancel'),
          type: 'warning'
        }).then(() => {
          isRelogin.show = false;
          useUserStore().logout().then(() => {
            router.replace({
              path: '/login',
              query: {
                redirect: encodeURIComponent(router.currentRoute.value.fullPath || '/')
              }
            });
          });
        }).catch(() => {
          isRelogin.show = false;
        });
      }
      return Promise.reject(i18n.global.t('common.request.invalidSession'));
    } else if (code === HttpStatus.SERVER_ERROR) {
      if (showError) {
        ElMessage({ message: msg, type: 'error' });
      }
      return Promise.reject({ msg, code });
    } else if (code === HttpStatus.WARN) {
      if (showError) {
        ElMessage({ message: msg, type: 'warning' });
      }
      return Promise.reject({ msg, code });
    } else if (code == HttpStatus.PARAM_ERROR) {
      return Promise.resolve(res.data);
    } else if (code !== HttpStatus.SUCCESS) {
      if (showError) {
        ElNotification.error({ title: msg });
      }
      return Promise.reject({ msg, code });
    } else {
      return Promise.resolve(res.data);
    }
  },
  (error: any) => {
    const showError = (error?.config?.headers as Record<string, unknown> | undefined)?.isShowError !== false;
    let message = error?.message || getApiErrorMessage();
    if (message == 'Network Error') {
      message = i18n.global.t('common.request.network');
    } else if (message.includes('timeout')) {
      message = i18n.global.t('common.request.timeout');
    } else if (message.includes('Request failed with status code')) {
      message = i18n.global.t('common.request.httpError', { status: error.response?.status ?? message.slice(-3) });
    }
    if (showError) {
      ElMessage({ message: formatApiErrorMessage(message) || message, type: 'error', duration: 5 * 1000 });
    }
    return Promise.reject(error);
  }
);

// 通用下载方法
export function download(url: string, params: any, fileName: string) {
  const downloadLoadingInstance = ElLoading.service({ text: i18n.global.t('common.request.downloading'), background: 'rgba(0, 0, 0, 0.7)' });
  // prettier-ignore
  return service.post(url, params, {
    transformRequest: [
      (params: any) => {
        return tansParams(params);
      }
    ],
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob',
    timeout: 300000
  }).then(async (resp: any) => {
    const isLogin = blobValidate(resp);
    if (isLogin) {
      const blob = new Blob([resp]);
      FileSaver.saveAs(blob, fileName);
      return true;
    } else {
      const blob = new Blob([resp]);
      const resText = await blob.text();
      const rspObj = JSON.parse(resText);
      const errMsg = getApiErrorMessage(rspObj.code, rspObj.msg);
      ElMessage.error(errMsg);
      return false;
    }
  }).catch((r: any) => {
    console.error(r);
    ElMessage.error(i18n.global.t('common.request.downloadFailed'));
    return false;
  }).finally(() => {
    downloadLoadingInstance.close();
  });
}

// 导出 axios 实例
export default service;
