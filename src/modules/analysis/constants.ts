import type { AnalysisJobStage } from './types';

export const screenReader = {
  voiceover: 'VoiceOver (macOS/iOS)',
  nvda: 'NVDA (Windows)',
} as const;

export const screenReaderShortName = {
  voiceover: 'VoiceOver',
  nvda: 'NVDA',
} as const;

export const analysisStages: { stage: AnalysisJobStage; label: string; status: string }[] = [
  { stage: 'queued', label: '분석 순서 기다리기', status: '분석 순서를 기다리고 있어요.' },
  {
    stage: 'launching_browser',
    label: '분석용 브라우저 준비',
    status: '분석용 브라우저를 준비하고 있어요.',
  },
  { stage: 'loading_page', label: '페이지 불러오기', status: '페이지를 불러오고 있어요.' },
  {
    stage: 'analyzing_accessibility',
    label: '접근성 문제와 대본 분석',
    status: '접근성 문제와 대본을 분석하고 있어요.',
  },
  { stage: 'preparing_result', label: '결과 정리', status: '결과를 정리하고 있어요.' },
];

export const impactLabels = {
  critical: '치명적',
  serious: '심각',
  moderate: '보통',
  minor: '경미',
} as const;

/** 처음 화면의 "예시 페이지로 분석해 보기"에 쓰는 HTML. 일부러 접근성 문제를 몇 가지 넣었다. */
export const EXAMPLE_HTML = `<!doctype html>
<html lang="ko">
<head><title>한빛 도서관</title></head>
<body>
  <header>
    <a href="/">한빛 도서관</a>
    <nav>
      <a href="/search">자료 검색</a>
      <a href="/guide">이용 안내</a>
      <a href="/events" style="color:#b8c2be">행사</a>
    </nav>
  </header>
  <main>
    <h1>이번 주 새로 들어온 책</h1>
    <input type="text" placeholder="책 제목">
    <button><img src="search.svg"></button>
    <img src="cover.jpg">
    <h2>바다의 기억</h2>
    <a href="/books/1">더 보기</a>
  </main>
</body>
</html>
`;
