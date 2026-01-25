import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Welcome to Entitlements</h1>
      <p className="mt-2 text-gray-600">This is your Next.js + TypeScript frontend application.</p>
      <div className="mt-8">
        <Link
          href="/admin"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white no-underline transition hover:bg-blue-700"
        >
          Go to Admin Dashboard →
        </Link>
      </div>
    </main>
  );
}
