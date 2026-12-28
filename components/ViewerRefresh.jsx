'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
export default function ViewerRefresh() {
  const router = useRouter(); const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith('/admin') || pathname.startsWith('/login')) return undefined;
    const timer = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(timer);
  }, [pathname, router]);
  return null;
}
