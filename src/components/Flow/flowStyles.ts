import styled, { css } from 'styled-components';
import { darkTheme } from '@/styles/theme';

const { colors } = darkTheme;

export const Page = styled.div`
  height: 100vh;
  height: 100dvh;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  background: ${colors.background};
  @media (max-width: 1199px) {
    height: auto;
    grid-template-rows: auto auto;
  }
`;

export const Main = styled.main`
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr) clamp(285px, 22vw, 350px);
  grid-template-rows: minmax(0, 1fr);
  gap: 16px;
  padding: 16px;
  min-height: 0;
  @media (max-width: 1199px) {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: clamp(420px, 55vh, 680px) auto;
  }
  @media (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: max(310px, 75vw) auto auto;
    gap: 12px;
    padding: 10px;
  }
`;

export const Panel = styled.section`
  background: ${colors.surface};
  border-radius: 12px;
  border: 1px solid ${colors.border};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  min-width: 0;
`;

export const PanelH = styled.h2`
  margin: 0;
  padding: 16px;
  border-bottom: 1px solid ${colors.border};
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  svg { color: ${colors.primary}; }
`;

export const PanelC = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  > * { flex-shrink: 0; }
`;

export const Btn = styled.button<{ $v?: 'primary' | 'accent' | 'secondary' | 'danger' }>`
  width: 100%;
  padding: 11px 8px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  background: ${colors.surfaceLight};
  color: ${colors.text};
  border: 1px solid ${colors.border};
  ${({ $v }) => $v === 'accent' && css`
    background: ${colors.primary};
    border-color: transparent;
    color: #062d2b;
  `}
  ${({ $v }) => $v === 'primary' && css`
    background: #143338;
    border-color: #256561;
    color: ${colors.primary};
  `}
  ${({ $v }) => $v === 'danger' && css`
    background: #362432;
    color: #ff929d;
    border-color: #613342;
  `}
  &:disabled { opacity: 0.48; cursor: not-allowed; }
  &:hover:not(:disabled) { filter: brightness(1.12); border-color: currentColor; }
`;

export const FieldLabel = styled.div`
  font-size: 12px;
  margin-top: 4px;
  color: ${colors.textLight};
`;

export const Input = styled.input`
  width: 100%; padding: 9px 10px;
  border-radius: 6px; border: 1px solid ${colors.border};
  background: #0b141f; color: ${colors.text};
  font-size: 12px; font-family: Consolas, monospace;
`;

export const Row = styled.div` display: flex; gap: 6px; `;
export const ChoiceBtn = styled.button<{ $a?: boolean }>`
  flex: 1; padding: 8px 4px; border-radius: 6px;
  border: 1px solid ${({ $a }) => $a ? '#30887e' : colors.border};
  background: ${({ $a }) => $a ? '#163639' : 'transparent'};
  color: ${({ $a }) => $a ? colors.primary : colors.textMuted};
  font-size: 12px; font-weight: 600;
  &:hover:not(:disabled) { border-color: ${colors.primary}; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const StatusBox = styled.div<{ $tone: 'idle' | 'active' | 'done' }>`
  padding: 10px; border-radius: 0 6px 6px 0; font-size: 12px; line-height: 1.6;
  border-left: 3px solid ${({ $tone }) =>
    $tone === 'done' ? colors.success :
    $tone === 'active' ? colors.primary : colors.border};
  background: rgba(64,228,197,0.08);
  color: ${colors.text};
`;
export const SectionTitle = styled.div`
  font-size: 12px; font-weight: 600; color: ${colors.textMuted};
  margin-top: 4px;
`;
export const ResultRow = styled.div`
  display: flex; justify-content: space-between; gap: 10px;
  padding: 6px 0; font-size: 12px; color: ${colors.text};
  border-bottom: 1px solid ${colors.border};
  span {
    color: ${colors.primary}; font-weight: 600;
    font-family: Consolas, monospace; text-align: right;
    word-break: break-all;
  }
`;
export const LogLine = styled.div`
  font-family: Consolas, monospace; font-size: 12px; line-height: 1.8;
  color: ${colors.textMuted};
`;
export const Placeholder = styled.div`
  font-size: 12px; color: ${colors.textMuted}; padding: 8px 0;
`;

/** 当前步骤的解说卡片：第 X / N 步 + 标题 + 说明 */
export const StepNote = styled.div.attrs({ 'data-testid': 'step-note' })`
  margin-top: 4px; padding: 9px 10px; border-radius: 8px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid ${colors.border};
  border-left: 3px solid ${colors.primary};
  font-size: 12px; line-height: 1.6; color: ${colors.textMuted};

  .step-count {
    display: block; font-family: Consolas, monospace;
    color: ${colors.primary}; margin-bottom: 4px;
  }
  .step-label {
    display: block; font-size: 12px; font-weight: 600;
    color: ${colors.text}; margin-bottom: 3px;
  }
  .step-detail { display: block; }
`;
