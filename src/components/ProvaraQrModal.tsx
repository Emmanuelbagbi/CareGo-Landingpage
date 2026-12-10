import { useEffect } from 'react';

export const DEFAULT_PROVARA_QR =
  'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://onelink.to/8trrkr';

interface ProvaraQrModalProps {
  isOpen: boolean;
  qrUrl?: string;
  onClose: () => void;
}

/**
 * Exact 1:1 React port of wp-content/themes/finovate/vamtam/assets/js/Provar-modal.js
 */
export function ProvaraQrModal({ isOpen, qrUrl, onClose }: ProvaraQrModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="Provar-qr-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="provara-qr-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        display: 'flex',
        position: 'fixed',
        zIndex: 999999,
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        overflow: 'auto',
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          padding: '40px',
          borderRadius: '16px',
          maxWidth: '420px',
          width: '92%',
          textAlign: 'center',
          position: 'relative',
          fontFamily: 'sans-serif',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            right: '20px',
            top: '15px',
            fontSize: '28px',
            cursor: 'pointer',
            color: '#999',
            lineHeight: 1,
            background: 'none',
            border: 'none',
            padding: 0,
          }}
        >
          &times;
        </button>

        <h2
          id="provara-qr-modal-title"
          style={{
            marginTop: 0,
            color: '#1C4B42',
            fontSize: '24px',
            fontWeight: 'bold',
            marginBottom: '10px',
          }}
        >
          Get Provara App
        </h2>

        <p
          style={{
            color: '#666',
            marginBottom: '25px',
            lineHeight: 1.5,
            fontSize: '15px',
          }}
        >
          Scan the QR code to download the app and book vetted beauty &amp; wellness at home.
        </p>

        <div
          style={{
            background: '#f5f5f5',
            padding: '20px',
            borderRadius: '12px',
            display: 'inline-block',
          }}
        >
          <img
            src={qrUrl || DEFAULT_PROVARA_QR}
            alt="QR Code"
            style={{
              margin: '0 auto',
              display: 'block',
              borderRadius: '4px',
              width: '180px',
              height: '180px',
            }}
          />
        </div>

        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            gap: '10px',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <a
            href="https://apps.apple.com/us/app/provara/id6742099307"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block' }}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
              alt="Download on the App Store"
              style={{ height: '40px', display: 'block' }}
            />
          </a>
          <a
            href="https://play.google.com/store/apps/details?id=com.provara.app"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block' }}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              alt="Get it on Google Play"
              style={{ height: '40px', display: 'block' }}
            />
          </a>
        </div>
      </div>
    </div>
  );
}
