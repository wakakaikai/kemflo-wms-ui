export interface SprayWorkOrderPlanDetailVO {
  /**
   * 主键
   */
  id: string | number;

  /**
   * 任务ID
   */
  taskId: string | number;

  /**
   * 报工ID
   */
  reportId: string | number;

  /**
   * 排程序号
   */
  seq: number;

  /**
   * 原始顺序
   */
  originSeq: number;

  /**
   * 计划日期
   */
  planDate: string;

  /**
   * 线别
   */
  line: string;

  /**
   * 班别
   */
  shift: string;

  /**
   * 工单号-工序号
   */
  workOrderNo: string;

  /**
   * 物料号
   */
  materialCode: string;

  /**
   * 旧料号
   */
  oldMaterialCode: string;

  /**
   * 物料描述
   */
  materialName: string;

  /**
   * 计划数量
   */
  planQty: number;

  /**
   * 标准产能
   */
  standardCapacity: number;

  /**
   * 理论工时
   */
  theoryTime: number;

  /**
   * 实际工时
   */
  actualTime: number;

  /**
   * 开始时间
   */
  startTime: string;

  /**
   * 结束时间
   */
  endTime: string;

  /**
   * 权重
   */
  weight: number;

  /**
   * OEE
   */
  oee: number;

  /**
   * production生产，changeover换粉
   */
  kind: string;

  /**
   * 是否手工工单
   */
  isManual: number;

  /**
   * 实际良品数
   */
  goodQty: number;

  /**
   * 不良品数
   */
  defectQty: number;

  /**
   * 计算方式 0：良品 1：良品+不良品
   */
  calcType: number;

}

export interface SprayWorkOrderPlanDetailForm extends BaseEntity {
  /**
   * 主键
   */
  id?: string | number;

  /**
   * 任务ID
   */
  taskId?: string | number;

  /**
   * 报工ID
   */
  reportId?: string | number;

  /**
   * 排程序号
   */
  seq?: number;

  /**
   * 原始顺序
   */
  originSeq?: number;

  /**
   * 计划日期
   */
  planDate?: string;

  /**
   * 线别
   */
  line?: string;

  /**
   * 班别
   */
  shift?: string;

  /**
   * 工单号-工序号
   */
  workOrderNo?: string;

  /**
   * 物料号
   */
  materialCode?: string;

  /**
   * 旧料号
   */
  oldMaterialCode?: string;

  /**
   * 物料描述
   */
  materialName?: string;

  /**
   * 计划数量
   */
  planQty?: number;

  /**
   * 标准产能
   */
  standardCapacity?: number;

  /**
   * 理论工时
   */
  theoryTime?: number;

  /**
   * 实际工时
   */
  actualTime?: number;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;

  /**
   * 权重
   */
  weight?: number;

  /**
   * OEE
   */
  oee?: number;

  /**
   * production生产，changeover换粉
   */
  kind?: string;

  /**
   * 是否手工工单
   */
  isManual?: number;

  /**
   * 实际良品数
   */
  goodQty?: number;

  /**
   * 不良品数
   */
  defectQty?: number;

  /**
   * 计算方式 0：良品 1：良品+不良品
   */
  calcType?: number;

}

export interface SprayWorkOrderPlanDetailQuery extends PageQuery {

  /**
   * 任务ID
   */
  taskId?: string | number;

  /**
   * 报工ID
   */
  reportId?: string | number;

  /**
   * 排程序号
   */
  seq?: number;

  /**
   * 原始顺序
   */
  originSeq?: number;

  /**
   * 计划日期
   */
  planDate?: string;

  /**
   * 线别
   */
  line?: string;

  /**
   * 班别
   */
  shift?: string;

  /**
   * 工单号-工序号
   */
  workOrderNo?: string;

  /**
   * 物料号
   */
  materialCode?: string;

  /**
   * 旧料号
   */
  oldMaterialCode?: string;

  /**
   * 物料描述
   */
  materialName?: string;

  /**
   * 计划数量
   */
  planQty?: number;

  /**
   * 标准产能
   */
  standardCapacity?: number;

  /**
   * 理论工时
   */
  theoryTime?: number;

  /**
   * 实际工时
   */
  actualTime?: number;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;

  /**
   * 权重
   */
  weight?: number;

  /**
   * OEE
   */
  oee?: number;

  /**
   * production生产，changeover换粉
   */
  kind?: string;

  /**
   * 是否手工工单
   */
  isManual?: number;

  /**
   * 实际良品数
   */
  goodQty?: number;

  /**
   * 不良品数
   */
  defectQty?: number;

  /**
   * 计算方式 0：良品 1：良品+不良品
   */
  calcType?: number;

  /**
   * 日期范围参数
   */
  params?: any;
}
