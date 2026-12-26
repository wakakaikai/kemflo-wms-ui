export interface SprayWorkOrderPlanVO {
  /**
   * 任务ID
   */
  id: string | number;

  /**
   * 任务名称
   */
  name: string;

  /**
   * 线别
   */
  line: string;

  /**
   * 班别
   */
  shift: string;

  /**
   * 计划日期
   */
  planDate: string;

}

export interface SprayWorkOrderPlanForm extends BaseEntity {
  /**
   * 任务ID
   */
  id?: string | number;

  /**
   * 任务名称
   */
  name?: string;

  /**
   * 线别
   */
  line?: string;

  /**
   * 班别
   */
  shift?: string;

  /**
   * 计划日期
   */
  planDate?: string;

}

export interface SprayWorkOrderPlanQuery extends PageQuery {

  /**
   * 任务名称
   */
  name?: string;

  /**
   * 线别
   */
  line?: string;

  /**
   * 班别
   */
  shift?: string;

  /**
   * 计划日期
   */
  planDate?: string;

  /**
   * 日期范围参数
   */
  params?: any;
}
