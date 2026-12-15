'use client';

import Button from '@/components/ui/Button';
import { analysisStages } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

function describeTarget(request: { url?: string; htmlContent?: string } | null) {
  // 새로고침으로 이어 받은 분석은 요청 내용을 모른다.
  if (!request) {
    return '페이지를 분석하고 있어요.';
  }

  if (!request.url) {
    return '입력한 HTML을 분석하고 있어요.';
  }

  try {
    return `${new URL(request.url).host} 페이지를 분석하고 있어요.`;
  } catch {
    return '페이지를 분석하고 있어요.';
  }
}

export default function AnalysisProgress() {
  const { jobId, jobStage, elapsedSeconds, isCancelling, cancelAnalysis, lastRequest } =
    useAnalysisStore();
  const currentIndex = Math.max(
    0,
    analysisStages.findIndex(({ stage }) => stage === (jobStage ?? 'queued'))
  );
  const statusMessage = isCancelling
    ? '분석을 취소하고 있어요.'
    : analysisStages[currentIndex].status;

  return (
    <section
      aria-busy="true"
      aria-labelledby="progress-title"
      className="border-rule bg-sheet flex h-full justify-center rounded-[14px] border px-6 py-16"
    >
      <div className="w-full max-w-[600px]">
        <h2
          id="progress-title"
          className="text-[32px] leading-[1.25] font-bold tracking-[-0.02em] break-keep"
        >
          {describeTarget(lastRequest)}
        </h2>
        <p className="text-graphite mt-3 text-[17px]">
          <span aria-live="polite">{statusMessage}</span> {elapsedSeconds}초 지났어요.
        </p>

        <ol className="mt-9 flex flex-col gap-1.5">
          {analysisStages.map(({ stage, label }, index) => {
            const isDone = index < currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <li
                key={stage}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex items-center gap-3.5 rounded-[10px] px-3.5 py-3 text-[17px] ${
                  isCurrent
                    ? 'bg-marker text-on-marker font-semibold'
                    : isDone
                      ? 'text-ink'
                      : 'text-graphite'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`box-border flex size-7 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                    isDone
                      ? 'bg-ink text-sheet'
                      : isCurrent
                        ? 'border-on-marker text-on-marker border-[3px] bg-white'
                        : 'border-edge border'
                  }`}
                >
                  {isDone ? '✓' : index + 1}
                </span>
                <span className="flex-1">{label}</span>
                {isDone && <span className="text-graphite text-[13px]">완료</span>}
                {isCurrent && <span className="text-[13px]">진행 중</span>}
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-x-3.5 gap-y-2">
          <Button
            variant="outline"
            onClick={cancelAnalysis}
            disabled={isCancelling}
            className="w-auto px-5"
          >
            {isCancelling ? '취소하는 중' : '분석 취소'}
          </Button>
          {/* 복구 정보는 작업이 만들어진 뒤(jobId가 생긴 뒤)에 저장된다. */}
          {jobId && (
            <span className="text-graphite text-sm">
              페이지를 새로고침해도 분석은 이어서 진행돼요.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
