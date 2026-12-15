'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import DesktopOnly from '@/components/layout/DesktopOnly';
import Header from '@/components/layout/Header';
import { getSharedAnalysis } from '@/modules/analysis/api/analysisApi';
import ResultViewer from '@/modules/analysis/components/ResultViewer';
import { screenReader } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

export default function SharedAnalysisPage() {
  const { id } = useParams();
  const { analysisResult, setAnalysisData, selectedScreenReader } = useAnalysisStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    async function fetchAnalysis() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getSharedAnalysis(String(id), signal);
        setAnalysisData({
          analysisResult: data.accessibilityAnalysis,
          screenReaderScript: data.screenReaderScript,
          pageContent: data.pageContent,
          selectedScreenReader: data.selectedScreenReader,
        });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          const message = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
          setError(message);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchAnalysis();

    return () => {
      controller.abort();
    };
  }, [id, setAnalysisData]);

  if (isLoading) {
    return (
      <DesktopOnly>
        <div className="bg-paper text-graphite flex h-dvh items-center justify-center text-lg">
          결과를 불러오는 중...
        </div>
      </DesktopOnly>
    );
  }

  if (error) {
    return (
      <DesktopOnly>
        <div className="bg-paper flex h-dvh items-center justify-center px-6">
          <div role="alert" className="max-w-[560px]">
            <h1 className="text-4xl leading-[1.2] font-bold tracking-[-0.02em] break-keep">
              공유된 분석 결과를 열 수 없어요
            </h1>
            <p className="text-graphite mt-4 text-[17px] leading-[1.7] break-keep">{error}</p>
            <Link
              href="/"
              className="bg-ink text-sheet mt-8 inline-flex h-11 items-center rounded-[10px] px-6 text-[15px] font-semibold"
            >
              새로 분석하기
            </Link>
          </div>
        </div>
      </DesktopOnly>
    );
  }

  return (
    <DesktopOnly>
      <div className="bg-paper flex h-dvh min-h-[760px] flex-col">
        <Header />
        <div className="border-rule bg-sheet border-b px-6 py-4">
          <h1 className="text-xl font-bold tracking-[-0.01em]">접근성 분석 리포트</h1>
          <p className="text-graphite mt-1 text-sm">
            <span className="font-mono">{analysisResult?.url}</span> 페이지를{' '}
            {screenReader[selectedScreenReader]} 기준으로 분석한 결과예요.
          </p>
        </div>
        <div className="flex min-h-[560px] flex-1 flex-col px-6 pt-4 pb-6">
          <div className="min-h-0 flex-1">
            <ResultViewer showShareButton={false} />
          </div>
        </div>
      </div>
    </DesktopOnly>
  );
}
