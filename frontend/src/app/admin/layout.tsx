'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname === '/admin';

  if (isDashboard) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="my-2">{children}</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin"
        className="mb-8 inline-block text-blue-600 no-underline hover:underline"
      >
        ← Back to Dashboard
      </Link>
      <div className="my-2">{children}</div>
    </div>
  );
}
