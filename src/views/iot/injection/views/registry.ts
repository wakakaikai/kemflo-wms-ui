import type { Component } from 'vue';
import { translateMessage } from '@/utils/i18n';
import DefaultMetricView from './DefaultMetricView.vue';
import StandardInjectionView from './StandardInjectionView.vue';
import RoFilmInjectionView from './RoFilmInjectionView.vue';

export interface InjectionViewOption {
  value: string;
  labelKey: string;
  descriptionKey?: string;
}

/** 数采看板视图注册表：新增视图时在此追加选项与组件映射 */
export const INJECTION_VIEW_OPTIONS: InjectionViewOption[] = [
  {
    value: 'standard',
    labelKey: 'iot.injection.view.standard',
    descriptionKey: 'iot.injection.view.standardDesc'
  },
  {
    value: 'injection',
    labelKey: 'iot.injection.view.injection',
    descriptionKey: 'iot.injection.view.injectionDesc'
  },
  {
    value: 'ro-film',
    labelKey: 'iot.injection.view.roFilm',
    descriptionKey: 'iot.injection.view.roFilmDesc'
  }
];

export const DEFAULT_INJECTION_VIEW = 'standard';

const VIEW_COMPONENTS: Record<string, Component> = {
  standard: DefaultMetricView,
  default: DefaultMetricView,
  injection: StandardInjectionView,
  'ro-film': RoFilmInjectionView,
  rofilm: RoFilmInjectionView
};

export const resolveInjectionViewComponent = (view?: string | null): Component => {
  const key = String(view || DEFAULT_INJECTION_VIEW).trim().toLowerCase() || DEFAULT_INJECTION_VIEW;
  return VIEW_COMPONENTS[key] || VIEW_COMPONENTS[DEFAULT_INJECTION_VIEW];
};

export const getInjectionViewLabel = (view?: string | null) => {
  const key = String(view || DEFAULT_INJECTION_VIEW).trim().toLowerCase() || DEFAULT_INJECTION_VIEW;
  const option = INJECTION_VIEW_OPTIONS.find((item) => item.value === key) || INJECTION_VIEW_OPTIONS[0];
  return translateMessage(option.labelKey);
};
