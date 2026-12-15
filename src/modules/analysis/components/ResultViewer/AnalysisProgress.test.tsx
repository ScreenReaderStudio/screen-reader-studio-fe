import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

import AnalysisProgress from './AnalysisProgress';

describe('AnalysisProgress', () => {
  beforeEach(() => {
    useAnalysisStore.setState({
      jobStage: 'loading_page',
      elapsedSeconds: 38,
      isCancelling: false,
      lastRequest: { url: 'https://library.example.kr/' },
    });
  });

  it('분석 대상과 진행 중인 단계를 순서대로 알린다', () => {
    render(<AnalysisProgress />);

    expect(
      screen.getByRole('heading', { name: 'library.example.kr 페이지를 분석하고 있어요.' })
    ).toBeInTheDocument();
    expect(screen.getByText('페이지를 불러오고 있어요.')).toBeInTheDocument();

    const steps = screen.getAllByRole('listitem');
    expect(steps).toHaveLength(5);
    expect(steps[2]).toHaveAttribute('aria-current', 'step');
    expect(steps[0]).toHaveTextContent('완료');
  });

  it('HTML 코드를 분석할 때는 입력한 HTML을 분석 중이라고 알린다', () => {
    useAnalysisStore.setState({ lastRequest: { htmlContent: '<h1>제목</h1>' } });

    render(<AnalysisProgress />);

    expect(
      screen.getByRole('heading', { name: '입력한 HTML을 분석하고 있어요.' })
    ).toBeInTheDocument();
  });

  it('분석 취소를 실행한다', async () => {
    const user = userEvent.setup();
    const cancelAnalysis = vi.fn();
    useAnalysisStore.setState({ cancelAnalysis });

    render(<AnalysisProgress />);
    await user.click(screen.getByRole('button', { name: '분석 취소' }));

    expect(cancelAnalysis).toHaveBeenCalled();
  });
});
