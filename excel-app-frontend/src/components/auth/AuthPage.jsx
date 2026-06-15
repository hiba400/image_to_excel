import React, { useState } from 'react';
import Login from './Login';
import Register from './Register';
import { Zap } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'stretch',
    }}>
      {/* Left panel - decorative */}
      <div style={{
        flex: '1', display: 'none',
        background: 'linear-gradient(135deg, #1A1D27 0%, #0F1117 100%)',
        borderRight: '1px solid var(--border)',
        alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
        '@media (min-width: 768px)': { display: 'flex' },
      }} className="hidden md:flex">
        {/* Grid overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.04,
          backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }} />
        {/* Glow */}
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,99,255,0.2) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '20px',
            background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 0 40px rgba(108,99,255,0.4)',
          }}>
            <Zap size={32} color="#fff" />
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '36px', color: 'var(--text-primary)', margin: '0 0 12px', letterSpacing: '-1px' }}>
            ExcelFlow
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '280px', lineHeight: '1.6' }}>
            Convertissez vos images en données Excel structurées en quelques secondes.
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{
        flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {isLogin ? (
            <Login onSwitchToRegister={() => setIsLogin(false)} />
          ) : (
            <Register onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
