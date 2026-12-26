export interface WorkCenterAbnormalTimeRecordVO {
  /**
   * 记录唯一ID
   */
  id: string | number;

  /**
   * 工作中心行号
   */
  workCenterBo: string;

  /**
   * 工单行号
   */
  shopOrderBo: string;
  resource?: string;
  resourceBo?: string;

  /**
   * 班次开始日期
   */
  productionShiftStartDate: string;

  /**
   * 停机开始时间
   */
  shutdownStartTime: string;

  /**
   * 停机结束时间
   */
  shutdownEndTime: string;

  /**
   * 停机大类
   */
  abnormalClass: string;

  /**
   * 停机类型
   */
  abnormalType: string;

  /**
   * 停机原因
   */
  shutdownReason: string;
}

export interface WorkCenterAbnormalTimeRecordForm extends BaseEntity {
  /**
   * 记录唯一ID
   */
  id?: string | number;

  /**
   * 工作中心行号
   */
  workCenterBo?: string;

  /**
   * 工单行号
   */
  shopOrderBo?: string;
  resource?: string;
  resourceBo?: string;

  /**
   * 班次开始日期
   */
  productionShiftStartDate?: string;

  /**
   * 停机开始时间
   */
  shutdownStartTime?: string;

  /**
   * 停机结束时间
   */
  shutdownEndTime?: string;

  /**
   * 停机大类
   */
  abnormalClass?: string;

  /**
   * 停机类型
   */
  abnormalType?: string;

  /**
   * 停机原因
   */
  shutdownReason?: string;
}

export interface WorkCenterAbnormalTimeRecordQuery extends PageQuery {
  /**
   * 工作中心行号
   */
  workCenterBo?: string;

  /**
   * 工单行号
   */
  shopOrderBo?: string;

  /**
   * 班次开始日期
   */
  productionShiftStartDate?: string;

  /**
   * 停机开始时间
   */
  shutdownStartTime?: string;

  /**
   * 停机结束时间
   */
  shutdownEndTime?: string;

  /**
   * 停机大类
   */
  abnormalClass?: string;

  /**
   * 停机类型
   */
  abnormalType?: string;

  /**
   * 停机原因
   */
  shutdownReason?: string;

  /**
   * 日期范围参数
   */
  params?: any;
}
