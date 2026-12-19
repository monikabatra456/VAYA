'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" translate="no">
      <body
        style={{
          margin: 0,
          minHeight: '100svh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#FAF3E6',
          color: '#14213d',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '10px' }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: '15px', color: '#475569', maxWidth: '420px', marginBottom: '24px' }}>
          We hit an unexpected snag. Please reload the page to continue.
        </p>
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
          Reload
        </button>
      </body>
    </html>
  );
}
