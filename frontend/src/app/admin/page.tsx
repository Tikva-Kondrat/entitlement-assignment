'use client';

import Link from 'next/link';

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="mb-8 text-2xl font-bold">Admin Dashboard</h1>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/users"
          className="block rounded-lg border-2 border-blue-500 p-8 text-inherit no-underline transition hover:scale-[1.02] hover:border-blue-600"
        >
          <h2 className="text-lg font-semibold">Users</h2>
          <p className="mt-2 text-gray-600">Manage users — Create, Read, Update, Delete</p>
        </Link>

        <Link
          href="/admin/entitlements"
          className="block rounded-lg border-2 border-blue-500 p-8 text-inherit no-underline transition hover:scale-[1.02] hover:border-blue-600"
        >
          <h2 className="text-lg font-semibold">Entitlements</h2>
          <p className="mt-2 text-gray-600">Manage entitlements — Create, Read, Update, Delete</p>
        </Link>

        <Link
          href="/admin/assignments"
          className="block rounded-lg border-2 border-blue-500 p-8 text-inherit no-underline transition hover:scale-[1.02] hover:border-blue-600"
        >
          <h2 className="text-lg font-semibold">Assignments</h2>
          <p className="mt-2 text-gray-600">Assign or unassign entitlements to users</p>
        </Link>

        <Link
          href="/admin/features"
          className="block rounded-lg border-2 border-blue-500 p-8 text-inherit no-underline transition hover:scale-[1.02] hover:border-blue-600"
        >
          <h2 className="text-lg font-semibold">Features</h2>
          <p className="mt-2 text-gray-600">Manage features — Create, Read, Delete</p>
        </Link>
      </div>
    </div>
  );
}
