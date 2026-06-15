import React, { useState } from 'react';
import { FileSpreadsheet, User, LogOut, ChevronDown, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
  logout();
  setShowUserMenu(false);
  window.location.reload();
};

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 400,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 16px var(--accent-glow)',
              }}>
                <Zap size={18} color="#fff" />
              </div>
              <div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
                  ExcelFlow
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  Image Converter
                </div>
              </div>
            </div>

            {/* User Menu */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: '10px', padding: '8px 14px', cursor: 'pointer',
                  color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <User size={13} color="#fff" />
                </div>
                <span>{user?.name}</span>
                <ChevronDown size={14} color="var(--text-secondary)" />
              </button>

              {showUserMenu && (
                <div style={{
                  position: 'absolute', right: 0, top: '52px', width: '220px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: '12px', overflow: 'hidden',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
                  zIndex: 500,
                }}>
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>{user?.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{user?.email}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%', textAlign: 'left', padding: '12px 16px',
                      background: 'transparent', border: 'none', cursor: 'pointer',
                      color: '#EF4444', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.target.style.background = 'rgba(239,68,68,0.08)'}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                  >
                    <LogOut size={14} />
                    Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main style={{ paddingBottom: '48px' }}>
        {children}
      </main>

     {showUserMenu && (
  <div
    style={{ position: 'fixed', inset: 0, zIndex: 50 }}
    onClick={() => setShowUserMenu(false)}
  />
)}
    </div>
  );
};

export default Layout;
