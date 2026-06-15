import React from 'react';

const LoadingSpinner = ({ message = 'Traitement en cours...' }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
      <div style={{ position: 'relative', width: '48px', height: '48px' }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          border: '2px solid var(--border)',
        }} />
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          border: '2px solid transparent',
          borderTopColor: 'var(--accent)',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      {message && (
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
