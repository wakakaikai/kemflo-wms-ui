import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { Qms352ExcelBizOption, Qms352ExcelBizType } from './types';

/**
 * Excel 模板统一下载地址（POST，query: bizType）。
 */
export const QMS352_EXCEL_TEMPLATE_URL = 'qms352/excel/importTemplate';

/**
 * 各业务类型模板文件名前缀。
 */
export const QMS352_TEMPLATE_NAME: Record<Qms352ExcelBizType, string> = {
  receiveCompleted: 'qms352_已完成检验归档模板',
  materialException: 'qms352_来料异常归档模板',
  faiArchive: 'qms352_首件检验完单归档模板',
  patArchive: 'qms352_巡检完单归档模板',
  fqcArchive: 'qms352_FQC完单归档模板',
  processIssue: 'qms352_制程异常归档模板',
  bftArchive: 'qms352_老化功能测试完单归档模板',
  productSnTrace: 'qms352_产品SN追溯模板',
  repairRecord: 'qms352_维修记录模板',
  productionYield: 'qms352_生产良率模板',
  materialDefect: 'qms352_关键物料不良统计模板'
};

/**
 * 页面可选业务类型。
 */
export const QMS352_EXCEL_BIZ_OPTIONS: Qms352ExcelBizOption[] = [
  { value: 'receiveCompleted', label: 'qms.qms352.biz.receiveCompleted', group: 'iqc' },
  { value: 'materialException', label: 'qms.qms352.biz.materialException', group: 'iqc' },
  { value: 'faiArchive', label: 'qms.qms352.biz.faiArchive', group: 'pq' },
  { value: 'patArchive', label: 'qms.qms352.biz.patArchive', group: 'pq' },
  { value: 'fqcArchive', label: 'qms.qms352.biz.fqcArchive', group: 'pq' },
  { value: 'processIssue', label: 'qms.qms352.biz.processIssue', group: 'pq' },
  { value: 'bftArchive', label: 'qms.qms352.biz.bftArchive', group: 'pq' },
  { value: 'productSnTrace', label: 'qms.qms352.biz.productSnTrace', group: 'pq' },
  { value: 'repairRecord', label: 'qms.qms352.biz.repairRecord', group: 'pq' },
  { value: 'productionYield', label: 'qms.qms352.biz.productionYield', group: 'pq' },
  { value: 'materialDefect', label: 'qms.qms352.biz.materialDefect', group: 'pq' }
];

/**
 * 拼装带网关前缀的 Excel 导入完整 URL（query: bizType）。
 */
export const buildQms352ImportUrl = (bizType: Qms352ExcelBizType) =>
  `${import.meta.env.VITE_APP_BASE_API}/qms352/excel/importData?bizType=${bizType}`;

/**
 * 上传附件到 QMS-352 文件接口。
 * Excel 业务数据不要走这个接口。
 */
export const uploadQms352Attachment = (data: FormData, fileModule?: string): AxiosPromise<any> => {
  return request({
    url: '/qms352/file/external/upload',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
      fileModule: fileModule || 'external',
      repeatSubmit: false
    }
  });
};
