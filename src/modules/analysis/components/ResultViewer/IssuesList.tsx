'use client';

import { useMemo } from 'react';

import { impactLabels } from '@/modules/analysis/constants';
import { useAnalysisStore } from '@/modules/analysis/model/useAnalysisStore';

type Impact = keyof typeof impactLabels;

const impactOrder: Record<Impact, number> = { critical: 0, serious: 1, moderate: 2, minor: 3 };

const impactBadgeClass: Record<Impact, string> = {
  critical: 'bg-critical-soft text-critical',
  serious: 'bg-serious-soft text-serious',
  moderate: 'bg-moderate-soft text-moderate',
  minor: 'bg-well text-graphite',
};

export default function IssuesList({ onNodeClick }: { onNodeClick: (selector: string) => void }) {
  const { analysisResult, isLoading, error } = useAnalysisStore();
  const sortedViolations = useMemo(() => {
    if (!analysisResult?.violations) {
      return [];
    }

    return analysisResult.violations.slice().sort((a, b) => {
      const impactA = a.impact ? impactOrder[a.impact as Impact] : 99;
      const impactB = b.impact ? impactOrder[b.impact as Impact] : 99;
      return impactA - impactB;
    });
  }, [analysisResult]);

  if (isLoading) {
    return <p className="text-graphite p-4">접근성 이슈를 찾고 있어요.</p>;
  }
  if (error) {
    return <p className="text-critical p-4">이슈를 확인하지 못했어요. {error.message}</p>;
  }
  if (!analysisResult || sortedViolations.length === 0) {
    return (
      <div className="p-4">
        <p className="font-semibold">발견된 접근성 이슈가 없어요.</p>
        <p className="text-graphite mt-1 text-sm">
          자동 검사로 찾을 수 있는 문제만 확인했어요. 대본을 들으며 읽는 순서도 함께 확인해 주세요.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5 px-4 pt-3 pb-4">
      {sortedViolations.map((violation) => {
        const impact = (violation.impact ?? 'minor') as Impact;

        return (
          <li key={violation.id} className="border-rule rounded-xl border p-3.5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[15px] leading-snug font-semibold">{violation.help}</h3>
              <span
                className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${impactBadgeClass[impact]}`}
              >
                {impactLabels[impact]}
              </span>
            </div>
            <p className="text-graphite mt-1.5 text-sm leading-relaxed">{violation.description}</p>
            <a
              href={violation.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block rounded text-sm font-medium underline underline-offset-2"
            >
              규칙 설명 보기<span className="sr-only"> (새 창)</span>
            </a>
            <p className="text-graphite mt-3 text-[13px]">
              문제가 있는 요소 {violation.nodes.length}개
            </p>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {violation.nodes.map((node, nodeIndex) => {
                const target = node.target;
                const selector = Array.isArray(target) ? target[0] : target;
                const codeClass =
                  'w-full rounded-lg bg-well px-2.5 py-2 text-left font-mono text-[12.5px] break-all';

                if (typeof selector !== 'string') {
                  return (
                    <div key={nodeIndex} className={codeClass}>
                      <code>{node.html}</code>
                    </div>
                  );
                }

                return (
                  <button
                    type="button"
                    key={nodeIndex}
                    className={`${codeClass} hover:bg-rule`}
                    onClick={() => onNodeClick(selector)}
                  >
                    <span className="sr-only">영향 요소 {nodeIndex + 1}, 미리보기에서 강조: </span>
                    <code>{node.html}</code>
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
