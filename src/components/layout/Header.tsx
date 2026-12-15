'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import Button from '@/components/ui/Button';
import { logoutUser } from '@/modules/auth/api/authApi';
import { useAuth } from '@/modules/auth/AuthProvider';
import { ApiError } from '@/shared/api/client';

export default function Header() {
  const { isLoggedIn, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    try {
      await logoutUser();
      logout();
      router.push('/');
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        console.error('로그아웃 실패');
      } else {
        console.error('로그아웃 요청 중 에러 발생:', error);
      }
    }
  }

  return (
    <header className="border-rule bg-sheet border-b">
      <div className="flex h-14 items-center justify-between px-6">
        <Link
          href="/"
          className="text-ink flex items-center gap-2.5 rounded-md text-base font-bold tracking-tight"
        >
          <span
            aria-hidden="true"
            className="border-ink box-border h-4 w-[22px] rounded-[5px] border-[3px]"
          />
          Screen Reader Studio
        </Link>
        {isLoggedIn ? (
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="h-10 w-auto text-sm font-medium"
          >
            로그아웃
          </Button>
        ) : (
          <Button
            onClick={() => router.push('/login')}
            variant="ghost"
            className="h-10 w-auto text-sm font-medium"
          >
            로그인
          </Button>
        )}
      </div>
    </header>
  );
}
