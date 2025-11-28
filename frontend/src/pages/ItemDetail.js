import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { SkeletonItem } from '../components/Skeleton';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const abortController = new AbortController();
    setLoading(true);
    setError(null);

    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    fetch(`${apiUrl}/api/items/${id}`, {
      signal: abortController.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Item not found');
        }
        return res.json();
      })
      .then((data) => {
        if (!abortController.signal.aborted) {
          setItem(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
          if (err.message === 'Item not found') {
            setTimeout(() => navigate('/'), 2000);
          }
        }
      });

    return () => {
      abortController.abort();
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div
          style={{
            width: '200px',
            height: '24px',
            backgroundColor: '#e0e0e0',
            borderRadius: '4px',
            marginBottom: '20px',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
          aria-label='Loading back button'
        />
        <SkeletonItem />
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: '20px',
          maxWidth: '800px',
          margin: '0 auto',
        }}
        role='alert'
        aria-live='polite'>
        <Link
          to='/'
          style={{
            display: 'inline-block',
            marginBottom: '20px',
            color: '#2563eb',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '500',
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = '2px solid #2563eb';
            e.currentTarget.style.outlineOffset = '2px';
            e.currentTarget.style.borderRadius = '4px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}>
          ← Back to Items
        </Link>
        <div
          style={{
            padding: '16px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#991b1b',
          }}>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            {error}
          </strong>
          <p style={{ margin: 0, fontSize: '14px' }}>
            {error === 'Item not found'
              ? 'Redirecting to items list...'
              : 'Please try again later.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '20px',
        maxWidth: '800px',
        margin: '0 auto',
        minHeight: '100vh',
      }}>
      <Link
        to='/'
        style={{
          display: 'inline-block',
          marginBottom: '24px',
          color: '#2563eb',
          textDecoration: 'none',
          fontSize: '14px',
          fontWeight: '500',
          padding: '8px 12px',
          borderRadius: '6px',
          transition: 'background-color 0.2s ease',
        }}
        onFocus={(e) => {
          e.currentTarget.style.outline = '2px solid #2563eb';
          e.currentTarget.style.outlineOffset = '2px';
        }}
        onBlur={(e) => {
          e.currentTarget.style.outline = 'none';
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#eff6ff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
        aria-label='Back to items list'>
        ← Back to Items
      </Link>

      <article
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}>
        <header>
          <h1
            style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '8px',
              marginTop: 0,
            }}>
            {item.name}
          </h1>
          <div
            style={{
              display: 'inline-block',
              padding: '6px 12px',
              backgroundColor: '#f3f4f6',
              borderRadius: '6px',
              fontSize: '14px',
              color: '#6b7280',
              fontWeight: '500',
            }}>
            {item.category}
          </div>
        </header>

        <div style={{ marginTop: '32px' }}>
          <dl style={{ margin: 0 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 0',
                borderBottom: '1px solid #e5e7eb',
              }}>
              <dt
                style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#6b7280',
                  margin: 0,
                }}>
                Price
              </dt>
              <dd
                style={{
                  fontSize: '28px',
                  fontWeight: '700',
                  color: '#059669',
                  margin: 0,
                }}>
                ${item.price.toLocaleString()}
              </dd>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 0',
              }}>
              <dt
                style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#6b7280',
                  margin: 0,
                }}>
                Item ID
              </dt>
              <dd
                style={{
                  fontSize: '14px',
                  color: '#374151',
                  margin: 0,
                  fontFamily: 'monospace',
                }}>
                #{item.id}
              </dd>
            </div>
          </dl>
        </div>
      </article>
    </div>
  );
}

export default ItemDetail;
