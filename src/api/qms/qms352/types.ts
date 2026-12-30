/**
 * QMS-352 附件上传记录，仅保存在当前页面。
 */
export interface Qms352AttachmentRecord {
  uid: string;
  fileName: string;
  fileModule: string;
  attachmentId: string;
  raw: unknown;
  uploadTime: string;
}

/**
 * Excel 业务数据类型（来料质量 + 制程质量）。
 */
export type Qms352ExcelBizType =
  | 'receiveCompleted'
  | 'materialException'
  | 'faiArchive'
  | 'patArchive'
  | 'fqcArchive'
  | 'processIssue'
  | 'bftArchive'
  | 'productSnTrace'
  | 'repairRecord'
  | 'productionYield'
  | 'materialDefect';

/**
 * Excel 业务类型选项（页面下拉）。
 */
export interface Qms352ExcelBizOption {
  value: Qms352ExcelBizType;
  label: string;
  group: 'iqc' | 'pq';
}
