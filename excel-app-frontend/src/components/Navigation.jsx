import React from 'react';
import { Image, FileSpreadsheet, FolderOpen } from 'lucide-react';

const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'image-to-excel', label: 'Image → Excel', icon: Image },
    { id: 'merge-excel', label: 'Fusionner Excel', icon: FileSpreadsheet },
    { id: 'my-fichiers-excel', label: 'Mes fichiers', icon: FolderOpen },
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 0' }}>
      <div style={{
        display: 'inline-flex', background: 'var(--surface)',
        border: '1px solid var(--border)', borderRadius: '14px', padding: '4px', gap: '2px',
      }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '9px 18px', borderRadius: '10px', border: 'none',
                cursor: 'pointer', fontSize: '13.5px', fontWeight: '500',
                fontFamily: 'Inter, sans-serif',
                transition: 'all 0.2s',
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? '#fff' : 'var(--text-secondary)',
                boxShadow: active ? '0 4px 16px var(--accent-glow)' : 'none',
              }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Navigation;
