import request from '@/utils/request';
import type { AxiosPromise } from 'axios';
import type { SapAccountingPeriodQuery, SapAccountingPeriodVO } from '@/api/mes/sapAccountingPeriod/types';

export const listSapAccountingPeriod = (query?: SapAccountingPeriodQuery): AxiosPromise<SapAccountingPeriodVO[]> => {
  return request({
    url: '/mes/sapAccountingPeriod/list',
    method: 'get',
    params: query
  });
};

export const getCurrentSapAccountingPeriod = (): AxiosPromise<SapAccountingPeriodVO> => {
  return request({
    url: '/mes/sapAccountingPeriod/current',
    method: 'get'
  });
};

export const getSapAccountingPeriod = (id: string | number): AxiosPromise<SapAccountingPeriodVO> => {
  return request({
    url: `/mes/sapAccountingPeriod/${id}`,
    method: 'get'
  });
};
