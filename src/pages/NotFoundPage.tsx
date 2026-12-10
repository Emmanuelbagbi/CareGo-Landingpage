import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        textAlign: 'center',
        fontFamily: '"Work Sans", sans-serif',
      }}
    >
      <img
        src="/wp-content/uploads/2025/02/logo.svg"
        alt="Provara"
        style={{ height: '42px', marginBottom: '24px' }}
      />
      <h1 style={{ fontSize: '36px', color: '#1C4B42', margin: '0 0 12px' }}>
        Page Not Found
      </h1>
      <p style={{ color: '#555', maxWidth: '460px', marginBottom: '24px', lineHeight: 1.6 }}>
        The page you requested could not be found on Provara.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          padding: '12px 28px',
          borderRadius: '100px',
          backgroundColor: '#1C4B42',
          color: '#FFFFFF',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Back to Home
      </Link>
    </div>
  );
}
