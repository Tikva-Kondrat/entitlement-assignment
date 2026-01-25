'use client';

import { useState, useEffect } from 'react';
import { entitlementsAPI, type Entitlement } from '@/lib/api';
import Link from 'next/link';

const FEATURES = ['premium_access', 'offline_mode', 'advanced_analytics'];

export default function EntitlementsPage() {
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingEntitlement, setEditingEntitlement] = useState<Entitlement | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    startsAt: '',
    endsAt: '',
    features: [] as string[],
  });

  useEffect(() => {
    loadEntitlements();
  }, []);

  const loadEntitlements = async () => {
    setLoading(true);
    setError(null);
    const response = await entitlementsAPI.getAll();
    if (response.success && response.data) {
      setEntitlements(response.data);
    } else {
      setError(response.error || 'Failed to load entitlements');
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Convert dates to ISO format
    const startsAtISO = new Date(formData.startsAt).toISOString();
    const endsAtISO = new Date(formData.endsAt).toISOString();

    const response = editingEntitlement
      ? await entitlementsAPI.update(editingEntitlement.id, {
          name: formData.name || undefined,
          startsAt: startsAtISO,
          endsAt: endsAtISO,
          features: formData.features,
        })
      : await entitlementsAPI.create({
          name: formData.name || undefined,
          startsAt: startsAtISO,
          endsAt: endsAtISO,
          features: formData.features,
        });

    if (response.success) {
      setShowForm(false);
      setEditingEntitlement(null);
      setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
      loadEntitlements();
    } else {
      setError(response.error || 'Operation failed');
    }
  };

  const handleEdit = (entitlement: Entitlement) => {
    setEditingEntitlement(entitlement);
    const startDate = new Date(entitlement.startsAt).toISOString().slice(0, 16);
    const endDate = new Date(entitlement.endsAt).toISOString().slice(0, 16);
    setFormData({
      name: entitlement.name || '',
      startsAt: startDate,
      endsAt: endDate,
      features: entitlement.features,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entitlement?')) return;
    
    const response = await entitlementsAPI.delete(id);
    if (response.success) {
      loadEntitlements();
    } else {
      setError(response.error || 'Failed to delete entitlement');
    }
  };

  const toggleFeature = (feature: string) => {
    setFormData({
      ...formData,
      features: formData.features.includes(feature)
        ? formData.features.filter((f) => f !== feature)
        : [...formData.features, feature],
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEntitlement(null);
    setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const isActive = (entitlement: Entitlement) => {
    const now = new Date();
    const startsAt = new Date(entitlement.startsAt);
    const endsAt = new Date(entitlement.endsAt);
    return now >= startsAt && now < endsAt;
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <Link href="/admin" style={{ color: '#0070f3', textDecoration: 'none', marginRight: '1rem' }}>
            ← Back to Dashboard
          </Link>
          <h1>Entitlements Management</h1>
        </div>
        <button
          onClick={() => {
            setEditingEntitlement(null);
            setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
            setShowForm(true);
          }}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          + Add Entitlement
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

      {showForm && (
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
          <h2>{editingEntitlement ? 'Edit Entitlement' : 'Create Entitlement'}</h2>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Name (optional):</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Starts At:</label>
            <input
              type="datetime-local"
              value={formData.startsAt}
              onChange={(e) => setFormData({ ...formData, startsAt: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Ends At:</label>
            <input
              type="datetime-local"
              value={formData.endsAt}
              onChange={(e) => setFormData({ ...formData, endsAt: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Features:</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {FEATURES.map((feature) => (
                <label key={feature} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.features.includes(feature)}
                    onChange={() => toggleFeature(feature)}
                  />
                  <span>{feature}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {editingEntitlement ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#666',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div style={{
        display: 'grid',
        gap: '1rem',
      }}>
        {entitlements.map((entitlement) => (
          <div
            key={entitlement.id}
            style={{
              padding: '1.5rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              backgroundColor: isActive(entitlement) ? '#f0f9ff' : '#fff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0 }}>
                  {entitlement.name || 'Unnamed Entitlement'}
                  {isActive(entitlement) && (
                    <span style={{
                      marginLeft: '0.5rem',
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#10b981',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                    }}>
                      Active
                    </span>
                  )}
                </h3>
                <p style={{ margin: '0.5rem 0', color: '#666' }}>
                  <strong>Starts:</strong> {formatDate(entitlement.startsAt)}
                </p>
                <p style={{ margin: '0.5rem 0', color: '#666' }}>
                  <strong>Ends:</strong> {formatDate(entitlement.endsAt)}
                </p>
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Features:</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {entitlement.features.map((feature) => (
                      <span
                        key={feature}
                        style={{
                          padding: '0.25rem 0.5rem',
                          backgroundColor: '#e0e0e0',
                          borderRadius: '4px',
                          fontSize: '0.875rem',
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: '#999' }}>
                  Assigned to: {entitlement.userEntitlements?.length || 0} user(s)
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => handleEdit(entitlement)}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#0070f3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(entitlement.id)}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {entitlements.length === 0 && !loading && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '2rem' }}>
          No entitlements found. Create your first entitlement!
        </p>
      )}
    </div>
  );
}
