'use client';

import { useId, useMemo, useState } from 'react';

import { impactLabels, screenReaderShortName } from '@/modules/analysis/constants';
import {
  getNavigationScript,
  navigationModes,
  type NavigationMode,
} from '@/modules/analysis/model/navigationScript';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

type Impact = keyof typeof impactLabels;

const impactOrder: Record<Impact, number> = { critical: 0, serious: 1, moderate: 2, minor: 3 };

const modeDescriptions: Record<NavigationMode, (readerName: string) => string> = {
  read: (readerName) => `${readerName}가 읽는 순서예요.`,
  tab: (readerName) => `Tab 키를 누를 때 ${readerName}가 옮겨 가며 읽는 순서예요.`,
  heading: (readerName) => `제목만 골라 옮겨 다닐 때 ${readerName}가 읽는 말이에요.`,
  landmark: (readerName) => `랜드마크만 골라 옮겨 다닐 때 ${readerName}가 읽는 말이에요.`,
};

const emptyMessages: Record<Exclude<NavigationMode, 'read'>, string> = {
  tab: 'Tab으로 옮겨 갈 수 있는 요소가 없어요.',
  heading: '제목이 없어요.',
  landmark: '랜드마크가 없어요.',
};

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
  const [mode, setMode] = useState<NavigationMode>('read');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const radioName = useId();

  const scripts = useMemo(
    () =>
      Object.fromEntries(
        navigationModes.map(({ mode }) => [
          mode,
          getNavigationScript(screenReaderScript ?? [], mode),
        ])
      ) as Record<NavigationMode, ReturnType<typeof getNavigationScript>>,
    [screenReaderScript]
  );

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

  const readerName = screenReaderShortName[resultScreenReader ?? selectedScreenReader];
  const lines = scripts[mode];
  const isEmpty = lines.length === 0 && mode !== 'read';

  return (
    <div>
      <fieldset className="px-4 pt-3">
        <legend className="sr-only">대본을 듣는 방식</legend>
        <div className="bg-well flex gap-1 rounded-[10px] p-1">
          {navigationModes.map((option) => (
            <label key={option.mode} className="min-w-0 flex-1">
              <input
                type="radio"
                name={radioName}
                value={option.mode}
                checked={mode === option.mode}
                onChange={() => {
                  setMode(option.mode);
                  setActiveIndex(null);
                }}
                className="peer sr-only"
              />
              <span className="text-graphite peer-checked:bg-sheet peer-checked:text-ink peer-focus-visible:outline-ink flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[13px] whitespace-nowrap peer-checked:font-semibold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2">
                {option.label}
                <span className="tabular-nums">{scripts[option.mode].length}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-graphite px-4 pt-3 pb-1 text-[13px]">
        {modeDescriptions[mode](readerName)} 줄을 누르면 화면에서 위치를 보여 주고 소리 내어 읽어요.
      </p>
      {/* 방식을 바꿔도 포커스는 라디오에 남으므로, 대상이 없다는 안내는 미리 있는 status 영역으로 알린다. */}
      <div role="status" className="text-graphite px-4 empty:hidden">
        {isEmpty && (
          <p className="py-3">
            {emptyMessages[mode as Exclude<NavigationMode, 'read'>]} 예전에 분석한 결과라면 다시
            분석하면 볼 수 있어요.
          </p>
        )}
      </div>
      {isEmpty ? null : (
        <ol className="px-2 pt-1 pb-4">
          {lines.map((item, index) => {
            const isActive = index === activeIndex;
            const impact = impactBySelector.get(item.selector);

            return (
              <li key={`${mode}-${item.selector}-${index}`}>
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
                    {item.number}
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
      )}
    </div>
  );
}
