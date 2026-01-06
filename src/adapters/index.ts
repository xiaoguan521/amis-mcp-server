/**
 * ECharts Adapters for AMIS
 * Transform API response data into ECharts-compatible options
 */

import type { ChartType, ChartAdapterOptions } from '../types';

/**
 * Get pie chart adapter code
 */
export function getPieAdapter(options: ChartAdapterOptions = {}): string {
  return `const option = payload.data || {}; if (option.series && option.series[0]) { option.series[0].radius = ['50%', '70%']; option.series[0].emphasis = { scale: true, scaleSize: 10 }; option.series[0].itemStyle = { borderRadius: 8, borderColor: '#fff', borderWidth: 2 }; } option.legend = { orient: 'horizontal', bottom: '0', left: 'center', icon: 'circle' }; option.tooltip = { trigger: 'item', formatter: '{b}: {c} ({d}%)' }; return { ...payload, data: option };`;
}

/**
 * Get bar chart adapter code
 */
export function getBarAdapter(): string {
  return `const option = payload.data || {}; if (option.series && option.series[0]) { option.series[0].type = 'bar'; option.series[0].itemStyle = { borderRadius: [4, 4, 0, 0] }; const categories = option.xAxis?.data || []; const seriesData = option.series[0].data || []; option.series[0].data = seriesData.map((item, idx) => ({ value: typeof item === 'object' ? item.value : item, itemId: typeof item === 'object' ? item.itemId : categories[idx], name: (typeof item === 'object' && item.name) ? item.name : categories[idx], itemStyle: item.itemStyle })); } option.grid = { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true }; option.tooltip = { trigger: 'axis', axisPointer: { type: 'shadow' } }; return { ...payload, data: option };`;
}

/**
 * Get horizontal bar chart adapter code
 */
export function getHorizontalBarAdapter(): string {
  return `const option = payload.data || {}; if (option.series && option.series[0]) { option.series[0].type = 'bar'; option.series[0].itemStyle = { borderRadius: [0, 4, 4, 0] }; const categories = option.yAxis?.data || []; const seriesData = option.series[0].data || []; option.series[0].data = seriesData.map((item, idx) => ({ value: typeof item === 'object' ? item.value : item, itemId: typeof item === 'object' ? item.itemId : categories[idx], name: (typeof item === 'object' && item.name) ? item.name : categories[idx], itemStyle: item.itemStyle })); } option.grid = { left: '15%', right: '10%', bottom: '3%', top: '3%', containLabel: true }; option.tooltip = { trigger: 'axis', axisPointer: { type: 'shadow' } }; return { ...payload, data: option };`;
}

/**
 * Get grouped bar chart adapter code
 */
export function getGroupedBarAdapter(): string {
  return `const option = payload.data || {}; if (option.series) { const categories = option.xAxis?.data || []; option.series.forEach((s, sIdx) => { s.type = 'bar'; if (!s.itemStyle) s.itemStyle = {}; if (!s.itemStyle.borderRadius) s.itemStyle.borderRadius = [4, 4, 0, 0]; const seriesData = s.data || []; s.data = seriesData.map((item, idx) => ({ value: typeof item === 'object' ? item.value : item, itemId: typeof item === 'object' ? item.itemId : \`\${s.name}_\${categories[idx]}\`, name: (typeof item === 'object' && item.name) ? item.name : categories[idx], itemStyle: item.itemStyle })); }); } option.grid = { left: '3%', right: '4%', bottom: '12%', top: '10%', containLabel: true }; option.tooltip = { trigger: 'axis', axisPointer: { type: 'shadow' } }; if (!option.legend) option.legend = {}; option.legend.bottom = '0'; option.legend.left = 'center'; return { ...payload, data: option };`;
}

/**
 * Get line chart adapter code
 */
export function getLineAdapter(options: ChartAdapterOptions = {}): string {
  const smooth = options.smooth !== false ? 'true' : 'false';
  const areaStyle = options.showArea ? `s.areaStyle = { opacity: 0.3 };` : '';
  
  return `const option = payload.data || {}; if (option.series) { const categories = option.xAxis?.data || []; option.series.forEach((s, sIdx) => { s.smooth = ${smooth}; ${areaStyle} s.emphasis = { focus: 'series' }; const seriesData = s.data || []; s.data = seriesData.map((item, idx) => ({ value: typeof item === 'object' ? item.value : item, itemId: typeof item === 'object' ? item.itemId : categories[idx], name: (typeof item === 'object' && item.name) ? item.name : categories[idx], itemStyle: item.itemStyle })); }); } option.grid = { left: '3%', right: '4%', bottom: '10%', containLabel: true }; option.tooltip = { trigger: 'axis', axisPointer: { type: 'cross' } }; option.legend = { bottom: '0', left: 'center' }; return { ...payload, data: option };`;
}

/**
 * Get funnel chart adapter code
 */
export function getFunnelAdapter(): string {
  return `const option = payload.data || {}; if (option.series && option.series[0]) { option.series[0].type = 'funnel'; option.series[0].left = 'center'; option.series[0].width = '80%'; option.series[0].label = { show: true, position: 'inside' }; } option.tooltip = { trigger: 'item', formatter: '{b}<br/>数量: {c}<br/>占比: {d}%' }; return { ...payload, data: option };`;
}

/**
 * Get radar chart adapter code
 */
export function getRadarAdapter(): string {
  return `const option = payload.data || {}; if (option.series) { option.series.forEach(s => { s.type = 'radar'; s.areaStyle = { opacity: 0.3 }; }); } option.tooltip = { trigger: 'item' }; option.legend = { bottom: 0 }; return { ...payload, data: option };`;
}

/**
 * Get gauge chart adapter code
 */
export function getGaugeAdapter(): string {
  return `const option = payload.data || {}; if (option.series && option.series[0]) { option.series[0].type = 'gauge'; option.series[0].radius = '80%'; } return { ...payload, data: option };`;
}

/**
 * Get adapter by chart type
 */
export function getAdapterByType(chartType: ChartType, options: ChartAdapterOptions = {}): string {
  switch (chartType) {
    case 'pie':
      return getPieAdapter(options);
    case 'bar':
      return getBarAdapter();
    case 'horizontal-bar':
      return getHorizontalBarAdapter();
    case 'grouped-bar':
      return getGroupedBarAdapter();
    case 'line':
      return getLineAdapter(options);
    case 'funnel':
      return getFunnelAdapter();
    case 'radar':
      return getRadarAdapter();
    case 'gauge':
      return getGaugeAdapter();
    default:
      return 'return payload;';
  }
}

export const adapters = {
  pie: getPieAdapter,
  bar: getBarAdapter,
  'horizontal-bar': getHorizontalBarAdapter,
  'grouped-bar': getGroupedBarAdapter,
  line: getLineAdapter,
  funnel: getFunnelAdapter,
  radar: getRadarAdapter,
  gauge: getGaugeAdapter,
  getByType: getAdapterByType
};
