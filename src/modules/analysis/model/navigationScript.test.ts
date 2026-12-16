import { describe, expect, it } from 'vitest';

import { getNavigationScript } from './navigationScript';

import type { ScreenReaderScriptItem } from '../types';

const script: ScreenReaderScriptItem[] = [
  { text: '스튜디오 문서', selector: '' },
  { text: '주 메뉴 탐색 랜드마크', selector: 'nav', targets: [{ landmark: true }] },
  {
    text: '링크 소개',
    selector: 'nav > a',
    targets: [{ text: '소개 링크', focusOrder: 2 }],
  },
  {
    text: '제목 수준 2 링크 글 제목',
    selector: 'h2',
    targets: [
      { text: '글 제목 제목 수준 2', headingLevel: 2 },
      { text: '글 제목 링크', selector: 'h2 > a', focusOrder: 3 },
    ],
  },
  { text: '버튼 먼저', selector: 'button', targets: [{ text: '먼저 버튼', focusOrder: 1 }] },
];

describe('getNavigationScript', () => {
  it('처음부터 읽기는 대본 줄을 그대로 차례대로 보여 준다', () => {
    expect(getNavigationScript(script, 'read').map((line) => line.number)).toEqual([1, 2, 3, 4, 5]);
    expect(getNavigationScript(script, 'read')[1]).toEqual({
      number: 2,
      text: '주 메뉴 탐색 랜드마크',
      selector: 'nav',
    });
  });

  it('Tab 이동은 Tab 순서대로 정렬하고 바로 옮겨 갔을 때 읽는 말을 보여 준다', () => {
    expect(getNavigationScript(script, 'tab')).toEqual([
      { number: 1, text: '먼저 버튼', selector: 'button' },
      { number: 2, text: '소개 링크', selector: 'nav > a' },
      { number: 3, text: '글 제목 링크', selector: 'h2 > a' },
    ]);
  });

  it('제목과 랜드마크는 문서 순서대로 고르고, 말과 위치가 없으면 줄의 것을 쓴다', () => {
    expect(getNavigationScript(script, 'heading')).toEqual([
      { number: 1, text: '글 제목 제목 수준 2', selector: 'h2' },
    ]);
    expect(getNavigationScript(script, 'landmark')).toEqual([
      { number: 1, text: '주 메뉴 탐색 랜드마크', selector: 'nav' },
    ]);
  });

  it('이동 대상이 없는 예전 분석 결과는 빈 목록을 돌려준다', () => {
    const oldScript = [{ text: '버튼, 저장', selector: 'button' }];

    expect(getNavigationScript(oldScript, 'tab')).toEqual([]);
    expect(getNavigationScript(oldScript, 'heading')).toEqual([]);
  });
});
