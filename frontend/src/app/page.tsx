import Link from 'next/link';

export default function Home() {
  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Welcome to Entitlements</h1>
      <p>This is your Next.js + TypeScript frontend application.</p>
      <div style={{ marginTop: '2rem' }}>
        <Link
          href="/admin"
          style={{
            display: 'inline-block',
            padding: '1rem 2rem',
            backgroundColor: '#0070f3',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
          }}
        >
          Go to Admin Dashboard →
        </Link>
      </div>
    </main>
  )
}
