import { render, screen, within } from '@testing-library/react';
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

    // 듣는 방식 라디오 그룹 다음이 대본 첫 줄이다.
    await user.tab();
    expect(screen.getByRole('radio', { name: /처음부터/ })).toHaveFocus();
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

  it('듣는 방식을 Tab 이동으로 바꾸면 Tab 순서대로 옮겨 갔을 때 읽는 말을 보여 준다', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    useAnalysisStore.setState({
      screenReaderScript: [
        { selector: 'nav > a', text: '링크 소개', targets: [{ text: '소개 링크', focusOrder: 2 }] },
        { selector: 'button', text: '버튼 먼저', targets: [{ text: '먼저 버튼', focusOrder: 1 }] },
        { selector: 'p', text: '안내 문구' },
      ],
    });

    render(<ScreenReaderScript onScriptItemClick={handleClick} />);

    await user.click(screen.getByRole('radio', { name: /Tab 이동/ }));

    const items = within(screen.getByRole('list')).getAllByRole('button');
    expect(items.map((item) => item.textContent)).toEqual([
      '1먼저 버튼미리보기에서 강조하고 읽기',
      '2소개 링크미리보기에서 강조하고 읽기',
    ]);

    await user.click(items[1]);
    expect(handleClick).toHaveBeenCalledWith('nav > a', '소개 링크');
  });

  it('고른 방식으로 옮겨 갈 대상이 없으면 다시 분석하라고 안내한다', async () => {
    const user = userEvent.setup();

    render(<ScreenReaderScript onScriptItemClick={vi.fn()} />);

    // 안내가 바뀌기 전부터 있는 status 영역이어야 스크린 리더가 바뀐 내용을 알린다.
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await user.click(screen.getByRole('radio', { name: /랜드마크/ }));

    expect(status).toHaveTextContent(/랜드마크가 없어요. 예전에 분석한 결과라면/);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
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
