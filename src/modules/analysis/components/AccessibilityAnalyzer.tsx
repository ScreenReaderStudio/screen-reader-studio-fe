'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

import Button from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';
import { useInputStore, type InputMode } from '@/modules/analysis/model/useInputStore';
import { useToast } from '@/providers/ToastProvider';
import { validateAnalysisInput } from '@/shared/lib/validation';

import type { FormEvent } from 'react';

const CodeEditor = dynamic(() => import('@/modules/analysis/components/CodeEditor'), {
  ssr: false,
});

const segmentClass =
  'h-[38px] rounded-lg px-4 text-sm text-graphite data-[state=active]:bg-sheet data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:shadow-[0_1px_2px_rgba(27,29,34,0.12)]';

const fieldClass =
  'h-11 rounded-[10px] border border-edge bg-sheet px-3.5 text-ink disabled:cursor-not-allowed disabled:opacity-60';

export default function AccessibilityAnalyzer() {
  const code = useInputStore((state) => state.code);
  const url = useInputStore((state) => state.url);
  const mode = useInputStore((state) => state.mode);
  const setUrl = useInputStore((state) => state.setUrl);
  const setMode = useInputStore((state) => state.setMode);
  const { analyze, isLoading, resumeAnalysis, selectedScreenReader, setSelectedScreenReader } =
    useAnalysisStore();
  const { showToast } = useToast();

  useEffect(() => {
    void resumeAnalysis();
  }, [resumeAnalysis]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = mode === 'code' ? { htmlContent: code } : { url: url.trim() };
    const validation = validateAnalysisInput(input);

    if (!validation.isValid) {
      showToast({
        message: validation.error ?? '분석 대상을 확인해주세요.',
        variant: 'alert',
      });
      return;
    }

    await analyze(input);
  }

  return (
    <Tabs value={mode} onValueChange={(value) => setMode(value as InputMode)}>
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="분석 대상 입력"
        className="border-rule bg-sheet flex flex-wrap items-center gap-2.5 border-b px-6 py-3.5"
      >
        <TabsList aria-label="분석 대상 입력 방식" className="bg-well rounded-[10px] p-[3px]">
          <TabsTrigger value="url" className={segmentClass}>
            URL
          </TabsTrigger>
          <TabsTrigger value="code" className={segmentClass}>
            HTML 코드
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" tabIndex={-1} className="flex min-w-80 flex-1">
          <input
            type="url"
            inputMode="url"
            aria-label="분석할 웹페이지 URL"
            placeholder="https://example.com"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            disabled={isLoading}
            className={`${fieldClass} placeholder:text-graphite w-full font-mono text-base`}
          />
        </TabsContent>
        {mode === 'code' && (
          <p className="text-graphite min-w-80 flex-1 text-sm">
            아래 편집기에 분석할 HTML을 붙여 넣으세요.
          </p>
        )}

        <label htmlFor="screen-reader" className="sr-only">
          대본을 생성할 스크린 리더
        </label>
        <select
          id="screen-reader"
          value={selectedScreenReader}
          onChange={(event) => setSelectedScreenReader(event.target.value as 'voiceover' | 'nvda')}
          disabled={isLoading}
          className={`${fieldClass} text-[15px]`}
        >
          <option value="voiceover">VoiceOver (macOS/iOS)</option>
          <option value="nvda">NVDA (Windows)</option>
        </select>

        <Button type="submit" disabled={isLoading} className="w-auto px-6">
          {isLoading ? '분석 중' : '분석'}
        </Button>

        <TabsContent value="code" tabIndex={-1} className="basis-full pt-1">
          <CodeEditor />
        </TabsContent>
      </form>
    </Tabs>
  );
}
