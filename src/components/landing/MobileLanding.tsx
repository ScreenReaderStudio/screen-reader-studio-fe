import MobileLinkShareButton from '@/components/landing/MobileLinkShareButton';

const features = [
  {
    description: '배포된 웹페이지의 URL이나 HTML 코드를 입력해 바로 분석할 수 있어요.',
    title: '주소나 코드로 바로 분석',
  },
  {
    description: '선택한 스크린 리더를 기준으로 생성된 예상 탐색 순서를 대본과 음성으로 확인해요.',
    title: '읽히는 순서를 대본과 음성으로 확인',
  },
  {
    description: '접근성 이슈와 영향을 받는 요소를 분석 대상 화면과 함께 확인할 수 있어요.',
    title: '문제 요소를 원본 화면과 함께 발견',
  },
];

const sampleScript = ['탐색, 링크, 홈', '제목 수준 1, 오늘의 메뉴', '버튼'];

export default function MobileLanding() {
  return (
    <div className="bg-paper text-ink min-h-dvh">
      <div className="mx-auto max-w-lg">
        <header className="flex h-16 items-center gap-2.5 px-5">
          <span
            aria-hidden="true"
            className="border-ink box-border h-4 w-[22px] rounded-[5px] border-[3px]"
          />
          <span className="text-base font-bold tracking-tight">Screen Reader Studio</span>
        </header>

        <section aria-labelledby="mobile-landing-title" className="px-5 pt-10 pb-14">
          <h1
            id="mobile-landing-title"
            className="text-4xl leading-tight font-bold tracking-[-0.025em] break-keep"
          >
            스크린 리더가 읽는 웹을, 개발 중에 미리 확인하세요.
          </h1>
          <p className="text-graphite mt-5 text-lg leading-8 break-keep">
            웹페이지 URL이나 HTML 코드를 입력하면 예상 스크린 리더 대본과 접근성 문제를 한 화면에서
            확인할 수 있어요.
          </p>

          <div
            aria-hidden="true"
            className="border-rule bg-sheet mt-10 rounded-[14px] border p-4 text-[15px]"
          >
            <p className="text-graphite mb-2 text-[13px]">VoiceOver가 읽는 순서</p>
            <ol className="flex flex-col gap-1.5">
              {sampleScript.map((text, index) => {
                const isCurrent = index === sampleScript.length - 1;

                return (
                  <li
                    key={text}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
                      isCurrent ? 'bg-marker text-on-marker font-semibold' : 'bg-paper'
                    }`}
                  >
                    <span className="w-4 text-right text-xs opacity-70">{index + 1}</span>
                    {text}
                  </li>
                );
              })}
            </ol>
            <p className="dark:ring-edge mt-3 flex items-baseline gap-3 rounded-xl bg-[#1b1d22] px-4 py-3 text-white dark:ring-1">
              <span className="text-xs text-[#a9afba]">VoiceOver</span>
              <span className="text-base font-medium">버튼</span>
            </p>
            <p className="text-critical mt-2 text-sm font-medium">
              이름 없는 버튼은 무엇을 하는지 알려 주지 않아요.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="mobile-features-title"
          className="border-rule border-t px-5 py-14"
        >
          <h2
            id="mobile-features-title"
            className="text-3xl font-bold tracking-[-0.02em] break-keep"
          >
            접근성 문제를 더 빠르게 발견하세요.
          </h2>
          <ul className="divide-rule mt-8 divide-y">
            {features.map((feature) => (
              <li key={feature.title} className="py-5">
                <h3 className="text-lg font-bold break-keep">{feature.title}</h3>
                <p className="text-graphite mt-2 leading-7 break-keep">{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mobile-device-title" className="px-5 pt-4 pb-10">
          <div className="border-rule bg-sheet rounded-[14px] border p-6">
            <h2
              id="mobile-device-title"
              className="text-3xl font-bold tracking-[-0.02em] break-keep"
            >
              분석은 더 넓은 화면에서 시작해 주세요.
            </h2>
            <p className="text-graphite mt-4 leading-7 break-keep">
              분석 대상과 원본 화면, 스크린 리더 대본, 접근성 이슈를 함께 비교할 수 있도록 768px
              이상의 태블릿과 PC에서 제공하고 있어요.
            </p>
            <div className="mt-7">
              <MobileLinkShareButton />
            </div>
            <p className="text-graphite mt-1 text-xs leading-5 break-keep">
              공유 기능을 지원하지 않는 브라우저에서는 링크가 자동으로 복사돼요.
            </p>
          </div>
        </section>

        <footer className="text-graphite px-5 py-8 text-center text-sm">
          Screen Reader Studio
        </footer>
      </div>
    </div>
  );
}
