import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EXAMPLE_HTML } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';
import { useInputStore } from '@/modules/analysis/model/useInputStore';

import Placeholder from './Placeholder';

describe('Placeholder', () => {
  beforeEach(() => {
    useInputStore.setState({ code: '', mode: 'url' });
  });

  it('예시 HTML을 코드 입력에 채우고 바로 분석한다', async () => {
    const user = userEvent.setup();
    const analyze = vi.fn().mockResolvedValue(undefined);
    useAnalysisStore.setState({ analyze, selectedScreenReader: 'voiceover' });

    render(<Placeholder />);
    await user.click(screen.getByRole('button', { name: '예시 페이지로 분석해 보기' }));

    expect(useInputStore.getState()).toMatchObject({ mode: 'code', code: EXAMPLE_HTML });
    expect(analyze).toHaveBeenCalledWith({ htmlContent: EXAMPLE_HTML });
  });
});
