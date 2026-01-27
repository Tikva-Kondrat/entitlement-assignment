'use client';

import { ReactNode } from 'react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="mx-auto max-w-5xl px-6 py-4">
        <Link
          href="/admin"
          className="mb-8 inline-block text-blue-600 no-underline hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="pt-4">
          {children}
        </div>
      </div>
    </div>
  );
}
