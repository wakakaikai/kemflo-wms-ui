import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SprayWorkOrderPlanVO, SprayWorkOrderPlanForm, SprayWorkOrderPlanQuery } from '@/api/mes/sprayWorkOrderPlan/types';

/**
 * 查询涂装工单计划任务列表
 * @param query
 * @returns {*}
 */

export const listSprayWorkOrderPlan = (query?: SprayWorkOrderPlanQuery, showError = true): AxiosPromise<SprayWorkOrderPlanVO[]> => {
  return request({
    url: '/mes/sprayWorkOrderPlan/list',
    headers: showError ? undefined : { isShowError: false },
    method: 'get',
    params: query
  });
};

/**
 * 查询涂装工单计划任务详细
 * @param id
 */
export const getSprayWorkOrderPlan = (id: string | number): AxiosPromise<SprayWorkOrderPlanVO> => {
  return request({
    url: '/mes/sprayWorkOrderPlan/' + id,
    method: 'get'
  });
};

/**
 * 新增涂装工单计划任务
 * @param data
 */
export const addSprayWorkOrderPlan = (data: SprayWorkOrderPlanForm) => {
  return request({
    url: '/mes/sprayWorkOrderPlan',
    method: 'post',
    data: data
  });
};

/**
 * 修改涂装工单计划任务
 * @param data
 */
export const updateSprayWorkOrderPlan = (data: SprayWorkOrderPlanForm) => {
  return request({
    url: '/mes/sprayWorkOrderPlan',
    method: 'put',
    data: data
  });
};

/**
 * 删除涂装工单计划任务
 * @param id
 */
export const delSprayWorkOrderPlan = (id: string | number | Array<string | number>) => {
  return request({
    url: '/mes/sprayWorkOrderPlan/' + id,
    method: 'delete'
  });
};

/** 导入涂装工单计划 Excel。 */
export const importSprayWorkOrderPlanExcel = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return request({
    url: '/mes/sprayWorkOrderPlan/import',
    method: 'post',
    data: formData
  });
};
