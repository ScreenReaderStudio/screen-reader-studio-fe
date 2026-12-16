import type { AxeResults } from 'axe-core';

export type ScreenReaderType = 'voiceover' | 'nvda';

export type ServerAnalysisErrorCode =
  | 'ANALYSIS_TIMEOUT'
  | 'INVALID_REQUEST'
  | 'INVALID_HTML'
  | 'INVALID_URL'
  | 'RATE_LIMITED'
  | 'TARGET_ACCESS_DENIED'
  | 'TARGET_SECURITY_BLOCKED'
  | 'TARGET_UNREACHABLE'
  | 'UNSUPPORTED_CONTENT'
  | 'INTERNAL_ERROR'
  | 'IDEMPOTENCY_CONFLICT'
  | 'JOB_EXPIRED'
  | 'JOB_NOT_FOUND'
  | 'JOB_NOT_READY';

export type AnalysisErrorCode =
  ServerAnalysisErrorCode | 'ANALYSIS_CANCELLED' | 'NETWORK_ERROR' | 'UNKNOWN_ERROR';

export interface AnalysisError {
  code: AnalysisErrorCode;
  message: string;
  recoveryMessage: string;
  retryable: boolean;
}

/** 대본 줄에서 Tab · 제목 · 랜드마크 단축키로 바로 옮겨 갈 수 있는 대상 */
export interface ScreenReaderNavigationTarget {
  /** 바로 옮겨 갔을 때 읽는 말. 없으면 줄의 text와 같다. */
  text?: string;
  /** 없으면 줄의 selector와 같다. */
  selector?: string;
  /** Tab을 눌러 옮겨 가는 순서 (1부터) */
  focusOrder?: number;
  headingLevel?: number;
  landmark?: boolean;
}

export interface ScreenReaderScriptItem {
  text: string;
  selector: string;
  /** 2026-12 이전에 분석한 결과에는 없다. */
  targets?: ScreenReaderNavigationTarget[];
}

export interface AnalysisRequest {
  url?: string;
  htmlContent?: string;
  screenReader: ScreenReaderType;
}

export interface AnalysisResponse {
  accessibilityAnalysis: AxeResults;
  screenReaderScript: ScreenReaderScriptItem[];
  pageContent: string;
}

export type AnalysisJobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';

export type AnalysisJobStage =
  'queued' | 'launching_browser' | 'loading_page' | 'analyzing_accessibility' | 'preparing_result';

export interface CreateAnalysisJobResponse {
  jobId: string;
  status: AnalysisJobStatus;
  pollAfterMs: number;
}

export interface AnalysisJobResponse extends CreateAnalysisJobResponse {
  stage: AnalysisJobStage;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  expiresAt: string;
  error?: {
    code: ServerAnalysisErrorCode;
    message: string;
  };
}

export interface AnalysisData {
  analysisResult: AxeResults | null;
  screenReaderScript: ScreenReaderScriptItem[] | null;
  pageContent: string | null;
  selectedScreenReader: ScreenReaderType;
}

export interface SaveAnalysisRequest {
  jobId: string;
}

export interface SaveAnalysisResponse {
  id: string;
  shareableLink?: string;
}

export interface SharedAnalysisResponse extends AnalysisResponse {
  selectedScreenReader: ScreenReaderType;
}
