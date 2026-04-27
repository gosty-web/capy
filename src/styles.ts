import type { CSSProperties } from 'react';

export const token = {
  bgApp: '#0c0c0e',
  bgSidebar: '#0e0e10',
  bgPanel: '#0f0f11',
  bgSurface: '#161619',
  bgElevated: '#1c1c20',
  borderSubtle: 'rgba(255, 255, 255, 0.05)',
  borderDefault: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.12)',
  textPrimary: '#e8e6e1',
  textSecondary: '#999',
  textMuted: '#555',
  textDisabled: '#383838',
  accent: '#c9a84c',
  accentDim: 'rgba(201, 168, 76, 0.15)',
  accentBorder: 'rgba(201, 168, 76, 0.35)',
  accentGlow: 'rgba(201, 168, 76, 0.25)',
  statusGreen: '#4ade80',
  statusGreenDim: 'rgba(74, 222, 128, 0.12)',
  statusRed: '#f87171',
  statusRedDim: 'rgba(248, 113, 113, 0.12)',
  statusAmber: '#fbbf24',
  statusGrey: '#444',
};

export const font = {
  ui: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  code: "'SF Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
};

export const globalCss = `
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
@keyframes grain {
  0%, 100% { transform: translate(0, 0); }
  10% { transform: translate(-3%, -8%); }
  30% { transform: translate(2%, -12%); }
  50% { transform: translate(8%, 6%); }
  70% { transform: translate(6%, 3%); }
  90% { transform: translate(-1%, 5%); }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
* { box-sizing: border-box; }
html, body, #root { width: 100%; height: 100%; }
body { margin: 0; background: #0c0c0e; overflow: hidden; font-family: ${font.ui}; }
button, input, textarea, select { font: inherit; }
::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.18); }
::selection { background: rgba(201,168,76,0.25); }
`;

export const iconButton = (active = false): CSSProperties => ({
  width: 28,
  height: 28,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  borderRadius: 6,
  background: active ? 'rgba(255,255,255,0.07)' : 'transparent',
  color: active ? token.textPrimary : token.textMuted,
  cursor: 'pointer',
  WebkitAppRegion: 'no-drag',
} as CSSProperties);

export const panelButton: CSSProperties = {
  border: `1px solid ${token.borderDefault}`,
  background: 'rgba(255,255,255,0.04)',
  color: token.textSecondary,
  borderRadius: 7,
  padding: '6px 9px',
  cursor: 'pointer',
};
