import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SprayWorkOrderPlanDetailVO, SprayWorkOrderPlanDetailForm, SprayWorkOrderPlanDetailQuery } from '@/api/mes/sprayWorkOrderPlanDetail/types';

/**
 * 查询涂装工单计划明细列表
 * @param query
 * @returns {*}
 */

export const listSprayWorkOrderPlanDetail = (query?: SprayWorkOrderPlanDetailQuery): AxiosPromise<SprayWorkOrderPlanDetailVO[]> => {
  return request({
    url: '/mes/sprayWorkOrderPlanDetail/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询涂装工单计划明细详细
 * @param id
 */
export const getSprayWorkOrderPlanDetail = (id: string | number): AxiosPromise<SprayWorkOrderPlanDetailVO> => {
  return request({
    url: '/mes/sprayWorkOrderPlanDetail/' + id,
    method: 'get'
  });
};

/**
 * 新增涂装工单计划明细
 * @param data
 */
export const addSprayWorkOrderPlanDetail = (data: SprayWorkOrderPlanDetailForm) => {
  return request({
    url: '/mes/sprayWorkOrderPlanDetail',
    method: 'post',
    data: data
  });
};

/**
 * 修改涂装工单计划明细
 * @param data
 */
export const updateSprayWorkOrderPlanDetail = (data: SprayWorkOrderPlanDetailForm) => {
  return request({
    url: '/mes/sprayWorkOrderPlanDetail',
    method: 'put',
    data: data
  });
};

/**
 * 删除涂装工单计划明细
 * @param id
 */
export const delSprayWorkOrderPlanDetail = (id: string | number | Array<string | number>) => {
  return request({
    url: '/mes/sprayWorkOrderPlanDetail/' + id,
    method: 'delete'
  });
};
