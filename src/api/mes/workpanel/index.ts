import request from '@/utils/request';
import type { AxiosPromise } from 'axios';
import type { WorkCenterEmployeeBindingVO, WorkPanelCompleteForm, WorkPanelCompletePrepareForm, WorkPanelCompletePrepareVO, WorkPanelDataVO, WorkPanelEmployeeBatchCancelOnlineForm, WorkPanelEmployeeBatchOfflineForm, WorkPanelEmployeeBatchOnlineForm, WorkPanelEmployeeBatchOnlineVO, WorkPanelEmployeeForm, WorkPanelEmployeeFavoriteForm, WorkPanelEmployeeFavoriteVO, WorkPanelEmployeeOnlineStatusVO, WorkPanelProductionShiftVO, WorkPanelRouterStepVO, WorkPanelStartForm, WorkPanelStartTimeLimitVO } from '@/api/mes/workpanel/types';
import type { ShopOrderReportVO } from '@/api/mes/shopOrderReport/types';

export const replaceSfcComponent = (data: any) => {
  return request('/yst/mes-service/mng/sfcAssembly/custom/replaceComponent', {
    method: 'post',
    data
  });
};

export const disassemblyComponent = (data: any) => {
  return request('/yst/mes-service/api/replaceSfcAssembly/disassemblyComponent', {
    method: 'post',
    data
  });
};

export const querySfcQueueInfo = (data: any, config?: Record<string, any>) => {
  return request({
    url: '/mes/sfc/queue',
    method: 'post',
    data,
    ...config
  });
};

export const querySfcProcessList = (data: any, config?: Record<string, any>) => {
  return request({
    url: '/mes/sfc/process',
    method: 'post',
    data,
    ...config
  });
};

export const querySfcBomComponentList = (data: any) => {
  return request({
    url: '/mes/sfc/bomComponent/list',
    method: 'post',
    data
  });
};

export const querySfcShopOrderBomComponentList = (data: any, config?: Record<string, any>) => {
  return request({
    url: '/mes/sfc/shopOrderBomComponent/list',
    method: 'post',
    data,
    ...config
  });
};

export const validateSfcBomComponent = (data: any) => {
  return request({
    url: '/mes/sfc/bomComponent/validate',
    method: 'post',
    data
  });
};

export const saveSfcBomComponent = (data: any) => {
  return request({
    url: '/mes/sfc/bomComponent/save',
    method: 'post',
    data
  });
};

export const replaceSfcBomComponent = (data: any) => {
  return request({
    url: '/mes/sfc/bomComponent/replace',
    method: 'post',
    data
  });
};

export const queryDataCollectionBySfc = (data: any) => {
  return request({
    url: '/mes/dataCollection/sfc',
    method: 'post',
    data
  });
};

export const queryDataCollectionByShopOrder = (data: any) => {
  return request({
    url: '/mes/dataCollection/getDataCollectionByShopOrder',
    method: 'post',
    data
  });
};

export const saveShopOrderWeightNoSn = (data: any) => {
  return request({
    url: '/mes/dataCollection/saveShopOrderWeightNoSn',
    method: 'post',
    data,
    headers: {
      // 页面使用 el-alert 展示接口业务消息，避免全局 ElMessage 重复提示
      isShowError: false
    }
  });
};

export const getShopOrderWeightNoSnInfo = (data: any) => {
  return request({
    url: '/mes/dataCollection/getShopOrderWeightNoSnInfo',
    method: 'post',
    data
  });
};

export const getSfcWeightByOperation = (data: any) => {
  return request({
    url: '/mes/dataCollection/getSfcWeightByOperation',
    method: 'post',
    data
  });
};

export const sendMesWebSocket = (data: any) => {
  return request({
    url: '/mes/abnormalCall/send',
    method: 'post',
    data
  });
};

export const dataCollectPassSfc = (data: any) => {
  return request({
    url: '/mes/dataCollection/passSfc',
    method: 'post',
    data
  });
};

export const getProductionShiftList = (): AxiosPromise<WorkPanelProductionShiftVO[]> => {
  return request({
    url: '/mes/workpanel/shift-list',
    method: 'get'
  });
};

export const getWorkPanelStartTimeLimit = (): AxiosPromise<WorkPanelStartTimeLimitVO> => {
  return request({
    url: '/mes/workpanel/start-time-limit',
    method: 'get'
  });
};

export const getWorkPanelData = (params: { workCenter?: string; resrce?: string; shopOrder?: string; reportId?: string | number }): AxiosPromise<WorkPanelDataVO> => {
  return request({
    url: '/mes/workpanel/data',
    method: 'get',
    params
  });
};

export const getShopOrderRouterStep = (shopOrder: string): AxiosPromise<WorkPanelRouterStepVO[]> => {
  return request({
    url: '/mes/workpanel/router-step',
    method: 'get',
    params: { shopOrder }
  });
};

export const startWork = (data: WorkPanelStartForm): AxiosPromise<ShopOrderReportVO> => {
  return request({
    url: '/mes/workpanel/start',
    method: 'post',
    data
  });
};

export const deleteEmployeeFavorite = (id: string | number) => {
  return request({
    url: `/mes/workpanel/employee/favorite/${id}`,
    method: 'delete'
  });
};

export const saveEmployeeFavorite = (data: WorkPanelEmployeeFavoriteForm): AxiosPromise<WorkPanelEmployeeFavoriteVO> => {
  return request({
    url: '/mes/workpanel/employee/favorite',
    method: 'post',
    data
  });
};

export const listEmployeeFavorite = (type = 1): AxiosPromise<WorkPanelEmployeeFavoriteVO[]> => {
  return request({
    url: '/mes/workpanel/employee/favorite/list',
    method: 'get',
    params: { type }
  });
};

export const prepareCompleteWork = (data: WorkPanelCompletePrepareForm): AxiosPromise<WorkPanelCompletePrepareVO> => {
  return request({
    url: '/mes/workpanel/complete/prepare',
    method: 'post',
    data,
    headers: {
      repeatSubmit: false
    }
  });
};

export const completeWork = (data: WorkPanelCompleteForm): AxiosPromise<ShopOrderReportVO> => {
  return request({
    url: '/mes/workpanel/complete',
    method: 'post',
    data
  });
};

export const cancelWorkReport = (reportId: string | number): AxiosPromise<ShopOrderReportVO> => {
  return request({
    url: `/mes/workpanel/cancel/${reportId}`,
    method: 'post'
  });
};

/** SAP报工失败 / SAP已撤销后重新报工 */
export const retryWorkReport = (reportId: string | number): AxiosPromise<ShopOrderReportVO> => {
  return request({
    url: `/mes/workpanel/retry-report/${reportId}`,
    method: 'post'
  });
};

/** SAP撤销失败后重新取消 SAP 报工 */
export const retryCancelWorkReport = (reportId: string | number): AxiosPromise<ShopOrderReportVO> => {
  return request({
    url: `/mes/workpanel/retry-cancel/${reportId}`,
    method: 'post'
  });
};

export const checkEmployeeOnlineStatus = (data: WorkPanelEmployeeForm): AxiosPromise<WorkPanelEmployeeOnlineStatusVO> => {
  return request({
    url: '/mes/workpanel/employee/online/check',
    method: 'post',
    data
  });
};

export const employeeOnline = (data: WorkPanelEmployeeForm): AxiosPromise<WorkCenterEmployeeBindingVO> => {
  return request({
    url: '/mes/workpanel/employee/online',
    method: 'post',
    data
  });
};

export const employeeBatchOnline = (data: WorkPanelEmployeeBatchOnlineForm): AxiosPromise<WorkPanelEmployeeBatchOnlineVO> => {
  return request({
    url: '/mes/workpanel/employee/online/batch',
    method: 'post',
    data
  });
};

export const employeeOffline = (data: WorkPanelEmployeeForm): AxiosPromise<WorkCenterEmployeeBindingVO[]> => {
  return request({
    url: '/mes/workpanel/employee/offline',
    method: 'post',
    data
  });
};

export const employeeBatchOffline = (data: WorkPanelEmployeeBatchOfflineForm): AxiosPromise<WorkCenterEmployeeBindingVO[]> => {
  return request({
    url: '/mes/workpanel/employee/offline/batch',
    method: 'post',
    data
  });
};

export const employeeCancelOnline = (data: WorkPanelEmployeeForm): AxiosPromise<WorkCenterEmployeeBindingVO[]> => {
  return request({
    url: '/mes/workpanel/employee/online/cancel',
    method: 'post',
    data
  });
};

export const employeeBatchCancelOnline = (data: WorkPanelEmployeeBatchCancelOnlineForm): AxiosPromise<WorkCenterEmployeeBindingVO[]> => {
  return request({
    url: '/mes/workpanel/employee/online/cancel/batch',
    method: 'post',
    data
  });
};
