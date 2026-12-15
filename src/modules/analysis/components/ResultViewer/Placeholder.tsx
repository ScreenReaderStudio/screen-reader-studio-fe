'use client';

import Button from '@/components/ui/Button';
import { EXAMPLE_HTML, screenReaderShortName } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';
import { useInputStore } from '@/modules/analysis/model/useInputStore';

const sampleScript = ['탐색, 링크, 홈', '제목 수준 1, 오늘의 메뉴', '버튼'];

export default function Placeholder() {
  const analyze = useAnalysisStore((state) => state.analyze);
  const selectedScreenReader = useAnalysisStore((state) => state.selectedScreenReader);
  const setCode = useInputStore((state) => state.setCode);
  const setMode = useInputStore((state) => state.setMode);
  const readerName = screenReaderShortName[selectedScreenReader];

  async function handleTryExample() {
    setMode('code');
    setCode(EXAMPLE_HTML);
    await analyze({ htmlContent: EXAMPLE_HTML });
  }

  return (
    <section
      aria-labelledby="placeholder-title"
      className="border-rule bg-sheet grid h-full grid-cols-1 items-center gap-14 rounded-[14px] border px-14 py-16 lg:grid-cols-2"
    >
      <div className="max-w-[520px]">
        <h2
          id="placeholder-title"
          className="text-[44px] leading-[1.15] font-bold tracking-[-0.025em] break-keep"
        >
          스크린 리더가 내 페이지를 어떻게 읽는지 확인하세요.
        </h2>
        <p className="text-graphite mt-5 text-[17px] leading-[1.7] break-keep">
          배포한 페이지의 URL이나 HTML 코드를 넣고 분석을 누르면, 읽히는 순서와 접근성 문제를 원래
          화면 위에서 함께 보여 드려요.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button variant="outline" onClick={handleTryExample} className="border-ink h-12 w-auto">
            예시 페이지로 분석해 보기
          </Button>
          <span className="text-graphite text-sm">URL 분석은 최대 2분쯤 걸려요.</span>
        </div>
      </div>

      <figure className="hidden flex-col gap-2 lg:flex" aria-labelledby="placeholder-sample">
        <figcaption id="placeholder-sample" className="text-graphite mb-1 text-[13px]">
          결과 예시: {readerName}가 읽는 순서
        </figcaption>
        <ol className="flex flex-col gap-2">
          {sampleScript.map((text, index) => {
            const isCurrent = index === sampleScript.length - 1;

            return (
              <li
                key={text}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[17px] ${
                  isCurrent ? 'bg-marker text-on-marker font-semibold' : 'bg-paper'
                }`}
              >
                <span
                  className={`w-5 flex-none text-right text-[13px] ${
                    isCurrent ? 'text-on-marker' : 'text-graphite'
                  }`}
                >
                  {index + 1}
                </span>
                {text}
              </li>
            );
          })}
        </ol>
        <p className="dark:ring-edge mt-2.5 flex items-baseline gap-3.5 rounded-xl bg-[#1b1d22] px-[18px] py-3.5 text-white dark:ring-1">
          <span className="text-[13px] text-[#a9afba]">{readerName}</span>
          <span className="text-lg font-medium">버튼</span>
        </p>
        <p className="text-critical mt-1.5 text-sm font-medium">
          이름 없는 버튼은 무엇을 하는지 알려 주지 않아요.
        </p>
      </figure>
    </section>
  );
}
