import Link from 'next/link';

import DesktopOnly from '@/components/layout/DesktopOnly';
import Button from '@/components/ui/Button';
import Separator from '@/components/ui/Separator';
import KakaoLogin from '@/modules/auth/components/KakaoLogin';

export default function Login() {
  return (
    <DesktopOnly>
      <div className="bg-paper flex min-h-dvh flex-col">
        <div className="px-6 py-4">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-[15px] font-medium"
          >
            <span aria-hidden="true">←</span>
            돌아가기
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-24">
          <section
            aria-labelledby="login-title"
            className="border-rule bg-sheet w-full max-w-[400px] rounded-[14px] border p-8"
          >
            <h1 id="login-title" className="text-[28px] font-bold tracking-[-0.02em]">
              시작하기
            </h1>
            <p className="text-graphite mt-2 text-[15px] leading-relaxed break-keep">
              로그인하면 분석 결과를 공유 링크로 만들어 팀원에게 보낼 수 있어요.
            </p>
            <div className="mt-7 space-y-4">
              <KakaoLogin />
              <div className="relative">
                <Separator />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-sheet text-graphite px-2 text-xs">또는</span>
                </div>
              </div>
              <Button variant="outline" className="h-12" asChild>
                <Link href="/">
                  로그인 없이 계속하기
                  <span className="text-graphite text-xs font-normal">(공유 링크 없음)</span>
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </DesktopOnly>
  );
}
