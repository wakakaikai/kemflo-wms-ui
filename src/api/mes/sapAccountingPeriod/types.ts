export interface SapAccountingPeriodVO {
  id?: string | number;
  period?: string;
  creator?: string;
  createTime?: string;
  updater?: string;
  modifyTime?: string;
}

export interface SapAccountingPeriodQuery {
  period?: string;
  pageNum?: number;
  pageSize?: number;
}
