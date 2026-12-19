'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[VAYA] Route error boundary caught:', error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        backgroundColor: '#FAF3E6',
        color: '#14213d',
        fontFamily: 'var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif',
        textAlign: 'center',
      }}
    >
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '10px' }}>
        Something went wrong
      </h1>
      <p style={{ fontSize: '15px', color: '#475569', maxWidth: '420px', marginBottom: '24px' }}>
        We hit an unexpected snag while rendering this page. Please try reloading.
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            padding: '10px 22px',
            borderRadius: '999px',
            backgroundColor: '#14213d',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
        <a
          href="/"
          style={{
            padding: '10px 22px',
            borderRadius: '999px',
            backgroundColor: '#ffffff',
            color: '#14213d',
            fontSize: '14px',
            fontWeight: 600,
            border: '1px solid rgba(20, 33, 61, 0.2)',
            textDecoration: 'none',
          }}
        >
          Back to home
        </a>
      </div>
    </div>
  );
}
