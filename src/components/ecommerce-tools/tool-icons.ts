/**
 * 工具卡片用的线性图标（24×24，描边 1.5，无填充）
 * 用 set:html 渲染，保证和站点其它线性图标风格一致。
 */

export const toolIcons = {
  calculator: `<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8 7.5h8"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>`,
  target: `<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 4.5V2.5M12 21.5v-2M4.5 12h-2M21.5 12h-2"/>`,
  layers: `<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8 12 3.5Z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/>`,
  percent: `<path d="M18.5 5.5 5.5 18.5"/><circle cx="8" cy="8" r="2.4"/><circle cx="16" cy="16" r="2.4"/>`,
  users: `<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M16.2 5.6a3 3 0 0 1 0 4.8"/><path d="M18 19.5a5 5 0 0 0-1.8-3.8"/>`,
  chart: `<path d="M4 4v15.5h16"/><path d="m7 14.5 3.5-4 3 2.5L20 7"/>`,
  wallet: `<rect x="3" y="6" width="18" height="12.5" rx="2"/><path d="M3 10h18"/><path d="M16.5 14.5h2"/>`,
  bars: `<path d="M4.5 19.5h15"/><path d="M6 19.5v-5M10.5 19.5v-9M15 19.5v-6.5M19.5 19.5v-11"/>`,
  exchange: `<path d="M4 8.5h13.5l-3.2-3.2"/><path d="M20 15.5H6.5l3.2 3.2"/>`,
} as const;

export type ToolIconName = keyof typeof toolIcons;

export function toolIcon(name: ToolIconName): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${toolIcons[name]}</svg>`;
}
