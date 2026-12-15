'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import Button from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { screenReaderShortName } from '@/modules/analysis/constants';
import { useAuth } from '@/modules/auth/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

import AnalysisErrorState from './AnalysisErrorState';
import AnalysisProgress from './AnalysisProgress';
import IssuesList from './IssuesList';
import Placeholder from './Placeholder';
import {
  createSafePreviewDocument,
  postHighlightMessage as postHighlightMessageToPreview,
  PREVIEW_SANDBOX,
} from './previewDocument';
import ScreenReaderScript from './ScreenReaderScript';
import { saveAnalysis } from '../../api/analysisApi';
import { useAnalysisStore } from '../../model/useAnalysisStore';

const resultTabClass =
  '-mb-px h-[42px] border-b-[3px] border-transparent px-3 text-[15px] font-medium text-graphite data-[state=active]:border-ink data-[state=active]:font-bold data-[state=active]:text-ink';

function getPreviewLabel(url: string | undefined) {
  if (!url) {
    return '입력한 HTML';
  }

  try {
    const { host, pathname } = new URL(url);
    return pathname === '/' ? host : `${host}${pathname}`;
  } catch {
    return url;
  }
}

function ShareLink() {
  const { analysisResult, jobAccessToken, jobId } = useAnalysisStore();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [shareableLink, setShareableLink] = useState('');

  async function handleSaveResult() {
    if (!analysisResult || !jobId || !jobAccessToken) {
      showToast({
        message: '공유할 분석 결과가 없어요. 먼저 분석을 실행해 주세요.',
        variant: 'alert',
      });
      return;
    }

    setIsSaving(true);
    setShareableLink('');

    try {
      const { id } = await saveAnalysis({ jobId }, jobAccessToken);
      setShareableLink(`${window.location.origin}/analysis/${id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      showToast({ message, variant: 'alert' });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareableLink);
      showToast({ message: '공유 링크를 복사했어요.' });
    } catch (error) {
      console.error('클립보드 복사 실패:', error);
      showToast({
        message: '링크를 복사하지 못했어요. 링크를 직접 선택해 복사해 주세요.',
        variant: 'alert',
      });
    }
  }

  if (!shareableLink) {
    return (
      <Button
        variant="outline"
        onClick={handleSaveResult}
        disabled={isSaving}
        className="h-10 text-sm font-medium"
      >
        {isSaving ? '공유 링크를 만드는 중' : '공유 링크 만들기'}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        aria-label="공유 링크"
        value={shareableLink}
        readOnly
        onFocus={(event) => event.currentTarget.select()}
        className="border-edge bg-paper h-10 min-w-0 flex-1 rounded-[10px] border px-3 font-mono text-[13px]"
      />
      <Button onClick={handleCopyLink} className="h-10 w-auto px-3.5 text-sm">
        링크 복사
      </Button>
    </div>
  );
}

function ResultWorkspace({ showShareButton }: { showShareButton: boolean }) {
  const {
    analysisResult,
    pageContent,
    screenReaderScript,
    selectedScreenReader,
    resultScreenReader,
    jobId,
    jobAccessToken,
    lastRequest,
  } = useAnalysisStore();
  const { isLoggedIn } = useAuth();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const readerName = screenReaderShortName[resultScreenReader ?? selectedScreenReader];

  const iframeSrc = useMemo(() => {
    if (!pageContent || typeof window === 'undefined') {
      return undefined;
    }

    const previewDocument = createSafePreviewDocument(pageContent, window.location.origin);
    const blob = new Blob([previewDocument], { type: 'text/html;charset=utf-8' });

    return URL.createObjectURL(blob);
  }, [pageContent]);

  useEffect(() => {
    return () => {
      if (iframeSrc) {
        URL.revokeObjectURL(iframeSrc);
      }
    };
  }, [iframeSrc]);

  function postHighlightMessage(selector: string) {
    postHighlightMessageToPreview(iframeRef.current?.contentWindow ?? null, selector);
  }

  function handleHighlightAndSpeak(selector: string, textToSpeak: string) {
    postHighlightMessage(selector);
    setCaption(textToSpeak);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(textToSpeak));
  }

  function handleHighlightOnly(selector: string) {
    postHighlightMessage(selector);
    window.speechSynthesis.cancel();
  }

  const scriptCount = screenReaderScript?.length ?? 0;
  const issueCount = analysisResult?.violations.length ?? 0;
  const canShare = showShareButton && isLoggedIn && Boolean(jobId && jobAccessToken);

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_420px] grid-rows-[minmax(0,1fr)] gap-4">
      <section
        aria-label="분석한 화면 미리보기"
        className="border-rule bg-sheet flex min-h-0 flex-col overflow-hidden rounded-[14px] border"
      >
        <div className="border-rule text-graphite flex h-9 flex-none items-center gap-2 border-b px-3.5 text-[13px]">
          <span className="truncate font-mono">
            {getPreviewLabel(lastRequest ? lastRequest.url : analysisResult?.url)}
          </span>
          <span className="ml-auto flex-none">분석한 화면</span>
        </div>
        {iframeSrc ? (
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            sandbox={PREVIEW_SANDBOX}
            referrerPolicy="no-referrer"
            title="분석 결과 화면"
            className="min-h-0 w-full flex-1 border-0 bg-white"
          />
        ) : (
          <div className="text-graphite flex flex-1 items-center justify-center">
            화면을 불러올 수 없어요. 대본과 이슈는 오른쪽에서 확인할 수 있어요.
          </div>
        )}
        <div className="dark:ring-edge m-3 flex flex-none items-baseline gap-3.5 rounded-xl bg-[#1b1d22] px-[18px] py-3 text-white dark:ring-1">
          <span className="flex-none text-[13px] text-[#a9afba]">{readerName}</span>
          {caption ? (
            <span className="text-lg font-medium tracking-[-0.01em]">{caption}</span>
          ) : (
            <span className="text-[15px] text-[#c9cdd4]">
              대본 줄을 누르면 여기에 읽는 문장이 나와요.
            </span>
          )}
        </div>
      </section>

      <aside
        aria-label="분석 결과"
        className="border-rule bg-sheet flex min-h-0 flex-col overflow-hidden rounded-[14px] border"
      >
        {canShare && (
          <div className="flex-none px-4 pt-3.5">
            <ShareLink />
          </div>
        )}
        <Tabs defaultValue="script" className="flex min-h-0 flex-1 flex-col">
          <TabsList
            aria-label="분석 결과 유형"
            className="border-rule flex-none gap-1 border-b px-4 pt-2"
          >
            <TabsTrigger value="script" className={resultTabClass}>
              대본 <span className="text-graphite font-medium">{scriptCount}</span>
            </TabsTrigger>
            <TabsTrigger value="issues" className={resultTabClass}>
              접근성 이슈
              <span className={issueCount > 0 ? 'text-critical font-semibold' : 'text-graphite'}>
                {issueCount}
              </span>
            </TabsTrigger>
          </TabsList>
          {/* 탭을 오가도 읽던 줄과 스크롤 위치가 남도록 두 패널을 계속 마운트해 둔다. */}
          <TabsContent
            value="script"
            forceMount
            tabIndex={-1}
            className="min-h-0 flex-1 overflow-y-auto data-[state=inactive]:hidden"
          >
            <ScreenReaderScript onScriptItemClick={handleHighlightAndSpeak} />
          </TabsContent>
          <TabsContent
            value="issues"
            forceMount
            tabIndex={-1}
            className="min-h-0 flex-1 overflow-y-auto data-[state=inactive]:hidden"
          >
            <IssuesList onNodeClick={handleHighlightOnly} />
          </TabsContent>
        </Tabs>
      </aside>
    </div>
  );
}

export default function ResultViewer({ showShareButton = true }: { showShareButton?: boolean }) {
  const { isLoading, error, analysisResult, pageContent, retryAnalysis } = useAnalysisStore();

  if (isLoading && !analysisResult) {
    return <AnalysisProgress />;
  }

  if (error) {
    return <AnalysisErrorState error={error} onRetry={retryAnalysis} />;
  }

  if (!analysisResult) {
    return <Placeholder />;
  }

  return <ResultWorkspace key={pageContent ?? 'empty'} showShareButton={showShareButton} />;
}
