'use client';

import Link from 'next/link';

export default function AdminDashboard() {
  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>Admin Dashboard</h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '1.5rem',
        marginTop: '2rem'
      }}>
        <Link href="/admin/users" style={{
          padding: '2rem',
          border: '2px solid #0070f3',
          borderRadius: '8px',
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <h2>Users</h2>
          <p>Manage users - Create, Read, Update, Delete</p>
        </Link>

        <Link href="/admin/entitlements" style={{
          padding: '2rem',
          border: '2px solid #0070f3',
          borderRadius: '8px',
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <h2>Entitlements</h2>
          <p>Manage entitlements - Create, Read, Update, Delete</p>
        </Link>

        <Link href="/admin/assignments" style={{
          padding: '2rem',
          border: '2px solid #0070f3',
          borderRadius: '8px',
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <h2>Assignments</h2>
          <p>Assign or unassign entitlements to users</p>
        </Link>
      </div>
    </div>
  );
}
