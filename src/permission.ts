import { watch } from 'vue';
import i18n, { getLanguage } from '@/lang';
import { to as tos } from 'await-to-js';
import router from './router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { getToken } from '@/utils/auth';
import { isHttp, isPathMatch } from '@/utils/validate';
import { isRelogin } from '@/utils/request';
import { useUserStore } from '@/store/modules/user';
import { useSettingsStore } from '@/store/modules/settings';
import { usePermissionStore } from '@/store/modules/permission';
import { translateRouteTitle } from '@/utils/i18n';
import { formatApiErrorMessage } from '@/utils/formatApiErrorMessage';

NProgress.configure({ showSpinner: false });
const whiteList = ['/login', '/register', '/social-callback', '/register*', '/register/*'];

const isWhiteList = (path: string) => {
  return whiteList.some((pattern) => isPathMatch(pattern, path));
};

watch(getLanguage, () => {
  const title = router.currentRoute.value.meta.title;
  if (title) useSettingsStore().setTitle(translateRouteTitle(String(title)));
});

/** 从字符串、Error 或 { msg, code } 响应对象中安全提取错误文案 */
const resolveErrorMessage = (err: any): string => {
  if (typeof err === 'string') return formatApiErrorMessage(err) || err;
  if (err instanceof Error) return formatApiErrorMessage(err.message) || err.message;
  const raw = err?.msg || err?.message;
  return formatApiErrorMessage(raw) || i18n.global.t('common.request.unknown');
};

/** 仅识别真正的登录态失效，避免把网络、业务或前端异常误判为会话过期 */
const isSessionInvalid = (err: any): boolean => err?.code === 401 || err?.status === 401 || err?.response?.status === 401 || err === i18n.global.t('common.request.invalidSession') || err === i18n.global.t('common.request.unauthorized');

/** 拉取用户信息并注册动态路由；错误由调用方统一处理，避免在此直接触发登出 */
const loadUserRoutes = async (): Promise<{ ok: true } | { ok: false; error: unknown }> => {
  const [err] = await tos(useUserStore().getInfo());
  if (err) {
    return { ok: false, error: err };
  }
  try {
    const accessRoutes = await usePermissionStore().generateRoutes();
    accessRoutes.forEach((route) => {
      if (!isHttp(route.path)) {
        router.addRoute(route); // 动态添加可访问路由表
      }
    });
    return { ok: true };
  } catch (routeErr) {
    return { ok: false, error: routeErr };
  }
};

router.beforeEach(async (to, from, next) => {
  NProgress.start();
  if (getToken()) {
    to.meta.title && useSettingsStore().setTitle(translateRouteTitle(to.meta.title as string));
    /* has token*/
    if (to.path === '/login') {
      next({ path: '/' });
      NProgress.done();
    } else if (isWhiteList(to.path)) {
      next();
    } else {
      if (useUserStore().roles.length === 0) {
        // 判断当前用户是否已拉取完user_info信息
        const result = await loadUserRoutes();
        if (result.ok === false) {
          const userStore = useUserStore();
          // 只清理本地会话，不自动调用 /auth/logout：避免 getInfo 任意异常都发出登出请求
          userStore.clearSession();
          isRelogin.show = false;
          console.error('[permission] 初始化用户会话失败:', result.error);
          if (isSessionInvalid(result.error)) {
            ElMessage.warning(i18n.global.t('common.request.invalidSession'));
          } else {
            ElMessage.error(resolveErrorMessage(result.error));
          }
          next({ path: '/login', query: { redirect: encodeURIComponent(to.fullPath || '/') } });
          NProgress.done();
          return;
        }
        // @ts-expect-error hack方法 确保addRoutes已完成
        next({ path: to.path, replace: true, params: to.params, query: to.query, hash: to.hash, name: to.name as string }); // hack方法 确保addRoutes已完成
      } else {
        next();
      }
    }
  } else {
    // 没有token
    if (isWhiteList(to.path)) {
      // 在免登录白名单，直接进入
      next();
    } else {
      const redirect = encodeURIComponent(to.fullPath || '/');
      next(`/login?redirect=${redirect}`); // 否则全部重定向到登录页
      NProgress.done();
    }
  }
});

router.afterEach(() => {
  NProgress.done();
});
