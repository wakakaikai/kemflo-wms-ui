import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
/* Layout */
import Layout from '@/layout/index.vue';

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
 noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
 title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
 icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
 breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
 activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
 }
 */

// 公共路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/social-callback',
    hidden: true,
    component: () => import('@/layout/components/SocialCallback/index.vue')
  },
  {
    path: '/login',
    component: () => import('@/views/login.vue'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register.vue'),
    hidden: true
  },
  {
    path: '/wms/license-manage',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'index',
        component: () => import('@/views/wms/license/index.vue'),
        name: 'WmsLicenseManage',
        meta: { title: 'licenseManage', icon: 'lock' }
      }
    ]
  },
  {
    path: '/wms/print-template',
    component: Layout,
    hidden: true,
    redirect: '/wms/print-template/index',
    children: [
      {
        path: 'index',
        component: () => import('@/views/wms/printTemplate/index.vue'),
        name: 'PrintTemplateIndex',
        meta: { title: 'printTemplateManage', icon: 'documentation' }
      },
      {
        path: 'designer',
        component: () => import('@/views/wms/printTemplate/designer.vue'),
        name: 'PrintTemplateDesigner',
        meta: { title: 'printTemplateDesign', activeMenu: '/wms/print-template/index', icon: '' }
      }
    ]
  },
  {
    path: '/automation/designer/index/:definitionId?',
    component: () => import('@/views/automation/designer/index.vue'),
    name: 'AutomationDesigner',
    hidden: true,
    meta: { title: '流程设计', activeMenu: '/automation/definition', noCache: true }
  },
  {
    path: '/iot/injection-display',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/iot/injection/index.vue'),
        name: 'IotInjectionDisplay',
        meta: { title: '射出设备显示', activeMenu: '/iot/device', noCache: true }
      }
    ]
  },
  {
    path: '/mes/workpanel/work-start',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/mes/workpanel/lineLeader/components/workStart.vue'),
        name: 'MesWorkPanelWorkStart',
        meta: { title: '开工登记', noCache: true }
      }
    ]
  },
  {
    path: '/mes/workpanel/work-complete',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/mes/workpanel/lineLeader/components/workComplete.vue'),
        name: 'MesWorkPanelWorkComplete',
        meta: { title: '完工汇报', noCache: true }
      }
    ]
  },
  {
    // 涂装工单计划明细使用前端固定路由，不依赖后端菜单返回的路径。
    path: '/mes/sprayWorkOrderPlanDetail',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/mes/sprayWorkOrderPlanDetail/index.vue'),
        name: 'MesSprayWorkOrderPlanDetailStandalone',
        meta: { title: '涂装工单计划明细', activeMenu: '/mes/sprayWorkOrderPlan', noCache: true }
      }
    ]
  },
  {
    path: '/lowcode/form/designer/index/:formId',
    component: () => import('@/views/lowcode/form/designer/index.vue'),
    name: 'LowcodeFormDesigner',
    hidden: true,
    meta: { title: '表单设计', activeMenu: '/lowcode/form', noCache: true }
  },
  {
    path: '/lowcode/form/data/index/:formId',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/lowcode/form/data/index.vue'),
        name: 'LowcodeFormData',
        meta: { title: '表单数据', activeMenu: '/lowcode/form', noCache: true }
      }
    ]
  },
  {
    path: '/lowcode/form/fill/index/:formCode',
    component: () => import('@/views/lowcode/form/fill/index.vue'),
    name: 'LowcodeFormFill',
    hidden: true,
    meta: { title: '表单填报', activeMenu: '/lowcode/form', noCache: true }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/error/404.vue'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401.vue'),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/index.vue'),
        name: 'Index',
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index.vue'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  },
  {
    path: '/wms/issueTaskDemand',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'detail/:demandNo',
        component: () => import('@/views/wms/issueTask/detail.vue'),
        name: 'IssueTaskDemandDetail',
        meta: { title: '发料任务明细', activeMenu: '/wms/issueTask', noCache: true },
        hidden: true
      }
    ]
  },
  {
    path: '/workOrderPrepDemandLine',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/wms/workOrderPrepDemandLine/index.vue'),
        name: 'WorkOrderPrepDemandLine',
        meta: { title: '工单备料需求明细', activeMenu: '/wms/workOrderPrepDemand', noCache: true }
      }
    ]
  },
  {
    path: '/scada/shortageTask',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '',
        component: () => import('@/views/scada/shortageTask/index.vue'),
        name: 'ShortageTaskScada',
        meta: { title: '缺料看板', noCache: true }
      }
    ]
  }
];

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes: RouteRecordRaw[] = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole.vue'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user', icon: '' }
      }
    ]
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser.vue'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role', icon: '' }
      }
    ]
  },
  {
    path: '/system/oss-config',
    component: Layout,
    hidden: true,
    permissions: ['system:ossConfig:list'],
    children: [
      {
        path: 'index',
        component: () => import('@/views/system/oss/config.vue'),
        name: 'OssConfig',
        meta: { title: '配置管理', activeMenu: '/system/oss', icon: '' }
      }
    ]
  },
  {
    path: '/tool/gen-edit',
    component: Layout,
    hidden: true,
    permissions: ['tool:gen:edit'],
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable.vue'),
        name: 'GenEdit',
        meta: { title: '修改生成配置', activeMenu: '/tool/gen', icon: '', noCache: true }
      }
    ]
  },
  {
    path: '/workflow/leaveEdit',
    component: Layout,
    hidden: true,
    permissions: ['workflow:leave:edit'],
    children: [
      {
        path: 'index',
        component: () => import('@/views/workflow/leave/leaveEdit.vue'),
        name: 'leaveEdit',
        meta: { title: '请假申请', activeMenu: '/workflow/leave', noCache: true }
      }
    ]
  },
  {
    path: '/wms/shipping-notice',
    component: Layout,
    hidden: true,
    permissions: ['wms:shippingNotice:list'],
    children: [
      {
        path: 'index/:type(\\d+)/:shippingNoticeId(\\d+)',
        component: () => import('@/views/wms/shippingNotice/index.vue'),
        name: 'shippingNotice',
        meta: { title: '出货通知明细', activeMenu: '/wms/shipping/shippingCustomerNotice', icon: '' }
      }
    ]
  },
  {
    path: '/wms/shipping-notice-detail',
    component: Layout,
    hidden: true,
    permissions: ['wms:shippingDetail:list'],
    children: [
      {
        path: 'index/:type(\\d+)/:shippingNoticeId(\\d+)',
        component: () => import('@/views/wms/shippingDetail/index.vue'),
        name: 'shippingNoticeDetail',
        meta: { title: '出货扫码明细', activeMenu: '/wms/shipping/shippingDetail', icon: '' }
      }
    ]
  },
  {
    path: '/wms/shipping-notice',
    component: Layout,
    hidden: true,
    permissions: ['wms:shippingNotice:print'],
    children: [
      {
        path: 'print',
        component: () => import('@/views/wms/shippingNotice/components/print.vue'),
        name: 'shippingNoticePrint',
        meta: { title: '出货通知打印', activeMenu: '/wms/shipping/shippingNotice', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/wms/check/checkDetail',
    component: Layout,
    hidden: true,
    permissions: ['wms:recCheckDetail:list'],
    children: [
      {
        path: 'index/:checkNo(\\d+)',
        component: () => import('@/views/wms/recCheckDetail/index.vue'),
        name: 'RecCheckDetail',
        meta: { title: '检验单详情', activeMenu: '/wms/check/recCheck', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/warehouse/storage',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    permissions: ['locates:locate:list'],
    children: [
      {
        path: 'index/:warehouseLocateIds(\\d+)',
        component: () => import('@/views/wms/warehouseLocation/index.vue'),
        name: 'storage',
        meta: { title: '库区管理' }
      }
    ]
  },
  {
    path: '/warehouse/shelf',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    permissions: ['locates:locate:list'],
    children: [
      {
        path: 'index/:warehouseLocateIds(\\d+)',
        component: () => import('@/views/wms/warehouseLocation/index.vue'),
        name: 'shelf',
        meta: { title: '货架管理' }
      }
    ]
  },
  {
    path: '/warehouse/location',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    permissions: ['locates:locate:list'],
    children: [
      {
        path: 'index/:warehouseLocateIds(\\d+)',
        component: () => import('@/views/wms/warehouseLocation/index.vue'),
        name: 'location',
        meta: { title: '库位管理' }
      }
    ]
  },
  {
    path: '/warehouse/workOrder',
    component: Layout,
    hidden: true,
    permissions: ['wms:workOrder:list'],
    children: [
      {
        path: 'detail/:workOrderNo',
        component: () => import('@/views/wms/workOrder/components/workOrderDetail.vue'),
        name: 'workOrderDetail',
        meta: { title: '工单明细', activeMenu: '/basic/warehouse/workOrder', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/warehouse/costCenter',
    component: Layout,
    hidden: true,
    permissions: ['wms:costCenter:list'],
    children: [
      {
        path: 'detail/:costCenter',
        component: () => import('@/views/wms/costCenter/components/CostCenterDetail.vue'),
        name: 'costCenterDetail',
        meta: { title: '成本中心明细', activeMenu: '/basic/warehouse/costCenter', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/warehouse/warehouseManage',
    component: Layout,
    hidden: true,
    permissions: ['wms:warehouse:list'],
    children: [
      {
        path: 'storageArea',
        component: () => import('@/views/wms/warehouse/components/storageArea.vue'),
        name: 'storageArea',
        permissions: ['wms:storageArea:list'],
        meta: { title: '库区管理', activeMenu: '/basic/warehouse/warehouse', icon: '' },
        hidden: true
      },
      {
        path: 'storageLocation',
        component: () => import('@/views/wms/warehouse/components/storageLocation.vue'),
        name: 'storageLocation',
        permissions: ['wms:storageLocation:list'],
        meta: { title: '库位管理', activeMenu: '/basic/warehouse/storageLocation', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/warehouse/item',
    component: Layout,
    hidden: true,
    permissions: ['wms:workOrder:list'],
    children: [
      {
        path: 'itemDetail/:materialCode',
        component: () => import('@/views/wms/item/components/itemDetail.vue'),
        name: 'itemDetail',
        meta: { title: '物料明细', activeMenu: '/basic/warehouse/item', icon: '' },
        hidden: true
      }
    ]
  },
  {
    path: '/mes/router/edit',
    component: Layout,
    hidden: true,
    permissions: ['mes:router:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/router/edit.vue'),
        name: 'MesRouterEdit',
        meta: { title: '编辑工艺路线', activeMenu: '/mes/router', noCache: true }
      }
    ]
  },
  {
    path: '/mes/shopOrder/change-router',
    component: Layout,
    hidden: true,
    permissions: ['mes:shopOrder:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/shopOrder/changeRouter.vue'),
        name: 'MesShopOrderChangeRouter',
        meta: { title: '修改工艺路线', activeMenu: '/mes/shopOrder', noCache: true }
      }
    ]
  },
  {
    path: '/mes/router/create',
    component: Layout,
    hidden: true,
    permissions: ['mes:router:add'],
    children: [
      {
        path: '',
        component: () => import('@/views/mes/router/edit.vue'),
        name: 'MesRouterCreate',
        meta: { title: '新增工艺路线', activeMenu: '/mes/router', noCache: true }
      }
    ]
  },
  {
    path: '/mes/number/edit',
    component: Layout,
    hidden: true,
    permissions: ['mes:number:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/number/edit.vue'),
        name: 'MesNumberEdit',
        meta: { title: '编辑编号规则', activeMenu: '/mes/number', noCache: true }
      }
    ]
  },
  {
    path: '/mes/number/create',
    component: Layout,
    hidden: true,
    permissions: ['mes:number:add'],
    children: [
      {
        path: '',
        component: () => import('@/views/mes/number/edit.vue'),
        name: 'MesNumberCreate',
        meta: { title: '新增编号规则', activeMenu: '/mes/number', noCache: true }
      }
    ]
  },
  {
    path: '/mes/hiddenCode/edit',
    component: Layout,
    hidden: true,
    permissions: ['mes:hiddenCode:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/hiddenCode/edit.vue'),
        name: 'MesHiddenCodeEdit',
        meta: { title: '隐码变量编辑', activeMenu: '/mes/hiddenCode', noCache: true }
      }
    ]
  },
  {
    path: '/mes/hiddenCode/create',
    component: Layout,
    hidden: true,
    permissions: ['mes:hiddenCode:add'],
    children: [
      {
        path: '',
        component: () => import('@/views/mes/hiddenCode/edit.vue'),
        name: 'MesHiddenCodeCreate',
        meta: { title: '新增隐码变量', activeMenu: '/mes/hiddenCode', noCache: true }
      }
    ]
  },
  {
    path: '/mes/ncGroup/edit',
    component: Layout,
    hidden: true,
    permissions: ['mes:group:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/ncGroup/edit.vue'),
        name: 'MesNcGroupEdit',
        meta: { title: '不合格组编辑', activeMenu: '/mes/ncGroup', noCache: true }
      }
    ]
  },
  {
    path: '/mes/ncGroup/create',
    component: Layout,
    hidden: true,
    permissions: ['mes:group:add'],
    children: [
      {
        path: '',
        component: () => import('@/views/mes/ncGroup/edit.vue'),
        name: 'MesNcGroupCreate',
        meta: { title: '新增不合格组', activeMenu: '/mes/ncGroup', noCache: true }
      }
    ]
  },
  {
    path: '/mes/ncCode/edit',
    component: Layout,
    hidden: true,
    permissions: ['mes:ncCode:edit'],
    children: [
      {
        path: ':id',
        component: () => import('@/views/mes/ncCode/edit.vue'),
        name: 'MesNcCodeEdit',
        meta: { title: '不合格代码编辑', activeMenu: '/mes/ncCode', noCache: true }
      }
    ]
  },
  {
    path: '/mes/ncCode/create',
    component: Layout,
    hidden: true,
    permissions: ['mes:ncCode:add'],
    children: [
      {
        path: '',
        component: () => import('@/views/mes/ncCode/edit.vue'),
        name: 'MesNcCodeCreate',
        meta: { title: '新增不合格代码', activeMenu: '/mes/ncCode', noCache: true }
      }
    ]
  }
];

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_CONTEXT_PATH),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  }
});

export default router;
