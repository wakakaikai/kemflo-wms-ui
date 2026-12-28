/** 单个 datetime 快捷选项 */
export type PanelDateTimeShortcut = {
  text: string;
  value: () => Date;
};

const createShiftTimeShortcut = (dayOffset: number, hour: number, minute: number, text: string): PanelDateTimeShortcut => ({
  text,
  value: () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, minute, 0);
  }
});

/** 上下线 / 涂装报工时间快捷选项：今天、昨天、明天 × 早08:00、晚20:30 */
export const workPanelDateTimeShortcuts: PanelDateTimeShortcut[] = [createShiftTimeShortcut(0, 8, 0, '今天早08:00'), createShiftTimeShortcut(0, 20, 30, '今天晚20:30'), createShiftTimeShortcut(-1, 8, 0, '昨天早08:00'), createShiftTimeShortcut(-1, 20, 30, '昨天晚20:30'), createShiftTimeShortcut(1, 8, 0, '明天早08:00'), createShiftTimeShortcut(1, 20, 30, '明天晚20:30')];
