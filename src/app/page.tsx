import MobileLanding from '@/components/landing/MobileLanding';
import Header from '@/components/layout/Header';
import AccessibilityAnalyzer from '@/modules/analysis/components/AccessibilityAnalyzer';
import ResultViewer from '@/modules/analysis/components/ResultViewer';

export default function Home() {
  return (
    <>
      <div className="md:hidden">
        <MobileLanding />
      </div>
      <div className="hidden md:block">
        <div className="bg-paper flex h-dvh min-h-[760px] flex-col">
          <Header />
          <h1 className="sr-only">접근성 분석기</h1>
          <AccessibilityAnalyzer />
          <div className="flex min-h-[560px] flex-1 flex-col px-6 pt-4 pb-6">
            <div className="min-h-0 flex-1">
              <ResultViewer />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
