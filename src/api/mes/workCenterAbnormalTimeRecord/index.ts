import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { WorkCenterAbnormalTimeRecordVO, WorkCenterAbnormalTimeRecordForm, WorkCenterAbnormalTimeRecordQuery } from '@/api/mes/workCenterAbnormalTimeRecord/types';

export interface ShopOrderAbnormalTimeBatchForm extends WorkCenterAbnormalTimeRecordForm {
  shopOrderBo: string;
  resource?: string;
  resourceBo?: string;
}

/**
 * 查询产线异常时间登记列表
 * @param query
 * @returns {*}
 */

export const listWorkCenterAbnormalTimeRecord = (query?: WorkCenterAbnormalTimeRecordQuery): AxiosPromise<WorkCenterAbnormalTimeRecordVO[]> => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询产线异常时间登记详细
 * @param id
 */
export const getWorkCenterAbnormalTimeRecord = (id: string | number): AxiosPromise<WorkCenterAbnormalTimeRecordVO> => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord/' + id,
    method: 'get'
  });
};

/**
 * 新增产线异常时间登记
 * @param data
 */
export const addWorkCenterAbnormalTimeRecord = (data: WorkCenterAbnormalTimeRecordForm) => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord',
    method: 'post',
    data: data
  });
};

/** 批量登记多个工单的异常工时。 */
export const batchAddShopOrderAbnormalTimeRecord = (data: ShopOrderAbnormalTimeBatchForm[]) => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord/batch',
    method: 'post',
    data
  });
};

/**
 * 修改产线异常时间登记
 * @param data
 */
export const updateWorkCenterAbnormalTimeRecord = (data: WorkCenterAbnormalTimeRecordForm) => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord',
    method: 'put',
    data: data
  });
};

/**
 * 删除产线异常时间登记
 * @param id
 */
export const delWorkCenterAbnormalTimeRecord = (id: string | number | Array<string | number>) => {
  return request({
    url: '/mes/workCenterAbnormalTimeRecord/' + id,
    method: 'delete'
  });
};
