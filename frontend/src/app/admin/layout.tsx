'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname === '/admin';

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <Link
        href="/admin"
        className="mb-8 inline-block text-blue-600 no-underline hover:underline"
      >
        ← Back to Dashboard
      </Link>
      {children}
    </div>
  );
}
