import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const ErrorMessage = ({ error, onRetry }) => {
  return (
    <div style={{
      background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
      borderRadius: '12px', padding: '16px',
      display: 'flex', alignItems: 'flex-start', gap: '12px',
    }}>
      <AlertTriangle size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: '1px' }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: '600', fontSize: '13.5px', color: '#EF4444', marginBottom: '4px' }}>
          Une erreur s'est produite
        </div>
        <p style={{ fontSize: '13px', color: 'rgba(239,68,68,0.8)', margin: 0 }}>{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '8px', padding: '6px 12px', cursor: 'pointer',
              color: '#EF4444', fontSize: '12.5px', fontWeight: '600',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <RefreshCw size={12} />
            Réessayer
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
