import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

import ScreenReaderScript from './ScreenReaderScript';

import type { AxeResults } from 'axe-core';

describe('ScreenReaderScript', () => {
  beforeEach(() => {
    useAnalysisStore.setState({
      screenReaderScript: [{ selector: 'h1', text: '페이지 제목' }],
      analysisResult: null,
      isLoading: false,
      error: null,
    });
  });

  it('대본 항목을 키보드로 활성화할 수 있는 버튼으로 제공한다', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<ScreenReaderScript onScriptItemClick={handleClick} />);

    const itemButton = screen.getByRole('button', {
      name: /페이지 제목.*미리보기에서 강조하고 읽기/,
    });

    await user.tab();
    expect(itemButton).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledWith('h1', '페이지 제목');
  });

  it('누른 대본 줄을 지금 읽는 항목으로 표시한다', async () => {
    const user = userEvent.setup();
    useAnalysisStore.setState({
      screenReaderScript: [
        { selector: 'h1', text: '페이지 제목' },
        { selector: 'button', text: '버튼' },
      ],
    });

    render(<ScreenReaderScript onScriptItemClick={vi.fn()} />);

    const secondItem = screen.getByRole('button', { name: /버튼.*미리보기에서 강조하고 읽기/ });

    await user.click(secondItem);

    expect(secondItem).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: /페이지 제목/ })).not.toHaveAttribute('aria-current');
  });

  it('접근성 이슈가 있는 요소의 대본 줄에 가장 심각한 등급을 표시한다', () => {
    useAnalysisStore.setState({
      screenReaderScript: [{ selector: 'img', text: '이미지' }],
      analysisResult: {
        violations: [
          { id: 'a', impact: 'moderate', nodes: [{ target: ['img'] }] },
          { id: 'b', impact: 'critical', nodes: [{ target: ['img'] }] },
        ],
      } as unknown as AxeResults,
    });

    render(<ScreenReaderScript onScriptItemClick={vi.fn()} />);

    expect(screen.getByText('치명적 이슈')).toBeInTheDocument();
    expect(screen.queryByText('보통 이슈')).not.toBeInTheDocument();
  });
});
