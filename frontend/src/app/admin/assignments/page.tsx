'use client';

import { useState, useEffect } from 'react';
import { assignmentsAPI, usersAPI, entitlementsAPI, type User, type Entitlement } from '@/lib/api';
import Link from 'next/link';

export default function AssignmentsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedEntitlement, setSelectedEntitlement] = useState<string>('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'assign' | 'unassign'>('assign');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    const [usersRes, entitlementsRes] = await Promise.all([
      usersAPI.getAll(),
      entitlementsAPI.getAll(),
    ]);

    if (usersRes.success && usersRes.data) {
      setUsers(usersRes.data);
    }
    if (entitlementsRes.success && entitlementsRes.data) {
      setEntitlements(entitlementsRes.data);
    }
    
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedEntitlement) {
      setError('Please select an entitlement');
      return;
    }

    if (selectedUsers.length === 0) {
      setError('Please select at least one user');
      return;
    }

    const response = viewMode === 'assign'
      ? await assignmentsAPI.assign(selectedEntitlement, selectedUsers)
      : await assignmentsAPI.unassign(selectedEntitlement, selectedUsers);

    if (response.success) {
      setSuccess(response.message || 'Operation successful');
      setSelectedEntitlement('');
      setSelectedUsers([]);
      loadData();
    } else {
      setError(response.error || 'Operation failed');
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const getAssignedUsers = (entitlementId: string) => {
    const entitlement = entitlements.find((e) => e.id === entitlementId);
    return entitlement?.userEntitlements?.map((ue) => ue.userId) || [];
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/admin" style={{ color: '#0070f3', textDecoration: 'none', marginRight: '1rem' }}>
          ← Back to Dashboard
        </Link>
        <h1>Assignments Management</h1>
      </div>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <button
          onClick={() => {
            setViewMode('assign');
            setSelectedUsers([]);
            setError(null);
            setSuccess(null);
          }}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: viewMode === 'assign' ? '#0070f3' : '#e0e0e0',
            color: viewMode === 'assign' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Assign Entitlement
        </button>
        <button
          onClick={() => {
            setViewMode('unassign');
            setSelectedUsers([]);
            setError(null);
            setSuccess(null);
          }}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: viewMode === 'unassign' ? '#0070f3' : '#e0e0e0',
            color: viewMode === 'unassign' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Unassign Entitlement
        </button>
      </div>

      {error && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fee',
          color: '#c00',
          borderRadius: '4px',
          marginBottom: '1rem',
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#efe',
          color: '#0a0',
          borderRadius: '4px',
          marginBottom: '1rem',
        }}>
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          padding: '1.5rem',
          border: '1px solid #ddd',
          borderRadius: '8px',
          marginBottom: '2rem',
          backgroundColor: '#f9f9f9',
        }}
      >
        <h2>{viewMode === 'assign' ? 'Assign Entitlement to Users' : 'Unassign Entitlement from Users'}</h2>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Select Entitlement:
          </label>
          <select
            value={selectedEntitlement}
            onChange={(e) => {
              setSelectedEntitlement(e.target.value);
              if (viewMode === 'unassign') {
                const assigned = getAssignedUsers(e.target.value);
                setSelectedUsers(assigned);
              } else {
                setSelectedUsers([]);
              }
            }}
            required
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <option value="">-- Select Entitlement --</option>
            {entitlements.map((entitlement) => (
              <option key={entitlement.id} value={entitlement.id}>
                {entitlement.name || 'Unnamed'} ({entitlement.userEntitlements?.length || 0} users)
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Select Users:
          </label>
          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '1rem',
            backgroundColor: 'white',
          }}>
            {users.map((user) => {
              const isAssigned = selectedEntitlement
                ? getAssignedUsers(selectedEntitlement).includes(user.id)
                : false;
              
              const isDisabled = viewMode === 'unassign' && !isAssigned;

              return (
                <label
                  key={user.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    opacity: isDisabled ? 0.5 : 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => !isDisabled && toggleUser(user.id)}
                    disabled={isDisabled}
                  />
                  <span>
                    {user.name} ({user.email})
                    {isAssigned && viewMode === 'assign' && (
                      <span style={{ color: '#999', fontSize: '0.875rem', marginLeft: '0.5rem' }}>
                        (already assigned)
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          {selectedUsers.length > 0 && (
            <p style={{ marginTop: '0.5rem', color: '#666', fontSize: '0.875rem' }}>
              {selectedUsers.length} user(s) selected
            </p>
          )}
        </div>

        <button
          type="submit"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: viewMode === 'assign' ? '#0070f3' : '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {viewMode === 'assign' ? 'Assign' : 'Unassign'}
        </button>
      </form>

      <div>
        <h2>Current Assignments Overview</h2>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {entitlements.map((entitlement) => {
            const assignedUsers = entitlement.userEntitlements || [];
            return (
              <div
                key={entitlement.id}
                style={{
                  padding: '1.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                }}
              >
                <h3 style={{ margin: '0 0 1rem 0' }}>
                  {entitlement.name || 'Unnamed Entitlement'}
                </h3>
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  <strong>Assigned to {assignedUsers.length} user(s):</strong>
                </p>
                {assignedUsers.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                    {assignedUsers.map((ue) => {
                      const user = users.find((u) => u.id === ue.userId);
                      return (
                        <li key={ue.id} style={{ marginBottom: '0.25rem' }}>
                          {user ? `${user.name} (${user.email})` : 'Unknown user'}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p style={{ color: '#999', fontStyle: 'italic' }}>No users assigned</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
