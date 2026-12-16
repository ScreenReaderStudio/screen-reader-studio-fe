import type { ScreenReaderScriptItem } from '../types';

/** 스크린 리더 사용자가 페이지를 듣는 방식 */
export type NavigationMode = 'read' | 'tab' | 'heading' | 'landmark';

export interface NavigationScriptLine {
  /** 목록에 보여 줄 번호. Tab 이동은 Tab 순서, 나머지는 목록 안 순서 */
  number: number;
  text: string;
  selector: string;
}

export const navigationModes: { mode: NavigationMode; label: string }[] = [
  { mode: 'read', label: '처음부터' },
  { mode: 'tab', label: 'Tab 이동' },
  { mode: 'heading', label: '제목' },
  { mode: 'landmark', label: '랜드마크' },
];

/** 대본을 듣는 방식에 맞게 다시 고른다. 처음부터 읽기는 대본 그대로, 나머지는 줄의 이동 대상만 모은다. */
export function getNavigationScript(
  script: ScreenReaderScriptItem[],
  mode: NavigationMode
): NavigationScriptLine[] {
  if (mode === 'read') {
    return script.map(({ text, selector }, index) => ({ number: index + 1, text, selector }));
  }

  const targets = script.flatMap((line) =>
    (line.targets ?? []).map((target) => ({
      ...target,
      text: target.text ?? line.text,
      selector: target.selector ?? line.selector,
    }))
  );

  if (mode === 'tab') {
    return targets
      .filter((target) => target.focusOrder !== undefined)
      .sort((a, b) => (a.focusOrder ?? 0) - (b.focusOrder ?? 0))
      .map(({ focusOrder, text, selector }) => ({ number: focusOrder ?? 0, text, selector }));
  }

  return targets
    .filter((target) => (mode === 'heading' ? target.headingLevel !== undefined : target.landmark))
    .map(({ text, selector }, index) => ({ number: index + 1, text, selector }));
}
