'use client';

import { useMemo, useState } from 'react';

import { impactLabels, screenReaderShortName } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

type Impact = keyof typeof impactLabels;

const impactOrder: Record<Impact, number> = { critical: 0, serious: 1, moderate: 2, minor: 3 };

export default function ScreenReaderScript({
  onScriptItemClick,
}: {
  onScriptItemClick: (selector: string, text: string) => void;
}) {
  const {
    screenReaderScript,
    analysisResult,
    selectedScreenReader,
    resultScreenReader,
    isLoading,
    error,
  } = useAnalysisStore();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // 대본 줄과 같은 요소에서 나온 접근성 이슈 중 가장 심각한 것을 줄 옆에 표시한다.
  const impactBySelector = useMemo(() => {
    const map = new Map<string, Impact>();

    for (const violation of analysisResult?.violations ?? []) {
      const impact = (violation.impact ?? 'minor') as Impact;

      for (const node of violation.nodes) {
        const selector = Array.isArray(node.target) ? node.target[0] : node.target;

        if (typeof selector !== 'string') {
          continue;
        }

        const current = map.get(selector);
        if (!current || impactOrder[impact] < impactOrder[current]) {
          map.set(selector, impact);
        }
      }
    }

    return map;
  }, [analysisResult]);

  if (isLoading) {
    return <p className="text-graphite p-4">스크린 리더 대본을 만들고 있어요.</p>;
  }
  if (error) {
    return <p className="text-critical p-4">대본을 만들지 못했어요. {error.message}</p>;
  }
  if (!screenReaderScript || screenReaderScript.length === 0) {
    return (
      <p className="text-graphite p-4">
        읽을 수 있는 항목이 없어요. 페이지에 텍스트나 링크, 버튼이 있는지 확인해 주세요.
      </p>
    );
  }

  return (
    <div>
      <p className="text-graphite px-4 pt-3 pb-1 text-[13px]">
        {screenReaderShortName[resultScreenReader ?? selectedScreenReader]}가 읽는 순서예요. 줄을
        누르면 화면에서 위치를 보여 주고 소리 내어 읽어요.
      </p>
      <ol className="px-2 pt-1 pb-4">
        {screenReaderScript.map((item, index) => {
          const isActive = index === activeIndex;
          const impact = impactBySelector.get(item.selector);

          return (
            <li key={`${item.selector}-${index}`}>
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  setActiveIndex(index);
                  onScriptItemClick(item.selector, item.text);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-base leading-[1.4] ${
                  isActive ? 'bg-marker text-on-marker font-semibold' : 'hover:bg-well'
                }`}
              >
                <span
                  className={`w-6 flex-none text-right text-[13px] tabular-nums ${
                    isActive ? 'text-on-marker' : 'text-graphite'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 break-words">{item.text}</span>
                {impact && (
                  <span
                    className={`bg-sheet flex-none rounded-md border border-current px-1.5 text-xs font-semibold ${
                      impact === 'critical'
                        ? 'text-critical'
                        : impact === 'serious'
                          ? 'text-serious'
                          : impact === 'moderate'
                            ? 'text-moderate'
                            : 'text-graphite'
                    }`}
                  >
                    {impactLabels[impact]} 이슈
                  </span>
                )}
                <span className="sr-only">미리보기에서 강조하고 읽기</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
