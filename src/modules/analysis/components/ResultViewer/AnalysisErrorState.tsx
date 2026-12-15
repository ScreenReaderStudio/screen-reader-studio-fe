'use client';

import { useEffect, useRef } from 'react';

import Button from '@/components/ui/Button';
import type { AnalysisError } from '@/modules/analysis/types';

const errorTitles: Record<AnalysisError['code'], string> = {
  ANALYSIS_CANCELLED: '분석이 취소되었습니다',
  ANALYSIS_TIMEOUT: '분석 시간이 초과되었습니다',
  INTERNAL_ERROR: '분석 서버에 문제가 발생했습니다',
  IDEMPOTENCY_CONFLICT: '분석 요청을 다시 시작하지 못했습니다',
  INVALID_HTML: 'HTML 코드를 확인해주세요',
  INVALID_REQUEST: '분석 대상을 확인해주세요',
  INVALID_URL: 'URL을 확인해주세요',
  NETWORK_ERROR: '분석 서버에 연결할 수 없습니다',
  JOB_EXPIRED: '분석 결과가 만료되었습니다',
  JOB_NOT_FOUND: '분석 작업을 찾을 수 없습니다',
  JOB_NOT_READY: '분석 결과를 준비하고 있습니다',
  RATE_LIMITED: '잠시 후 다시 시도해주세요',
  TARGET_ACCESS_DENIED: '대상 페이지에 접근할 수 없습니다',
  TARGET_SECURITY_BLOCKED: '보안 정책상 분석할 수 없는 주소입니다',
  TARGET_UNREACHABLE: '대상 페이지에 연결할 수 없습니다',
  UNKNOWN_ERROR: '분석을 완료하지 못했습니다',
  UNSUPPORTED_CONTENT: '지원하지 않는 콘텐츠 형식입니다',
};

export default function AnalysisErrorState({
  error,
  onRetry,
}: {
  error: AnalysisError;
  onRetry: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [error]);

  return (
    <div
      role="alert"
      className="border-rule bg-sheet flex h-full justify-center rounded-[14px] border px-6 py-16"
    >
      <div className="w-full max-w-[560px]">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-4xl leading-[1.2] font-bold tracking-[-0.02em] break-keep outline-none"
        >
          {errorTitles[error.code]}
        </h2>
        <p className="mt-5 text-[17px] leading-[1.7] break-keep">{error.message}</p>
        <p className="text-graphite mt-2 text-[17px] leading-[1.7] break-keep">
          {error.recoveryMessage}
        </p>
        {error.retryable && (
          <Button onClick={onRetry} className="mt-8 w-auto min-w-32 px-6">
            다시 시도
          </Button>
        )}
      </div>
    </div>
  );
}
