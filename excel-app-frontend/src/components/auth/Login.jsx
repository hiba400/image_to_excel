import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { loginSchema } from '../../utils/validationSchemas';
import LoadingSpinner from '../LoadingSpinner';

const Input = React.forwardRef(({ icon: Icon, error, onBlur, ...props }, ref) => (
  <div style={{ marginBottom: error ? '4px' : '0', position: 'relative' }}>
    <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
      <Icon size={16} color="var(--text-muted)" />
    </div>
    <input
      ref={ref}
      {...props}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        background: 'var(--surface-2)',
        border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
        borderRadius: '10px',
        padding: '12px 14px 12px 42px',
        color: 'var(--text-primary)',
        fontSize: '14px',
        outline: 'none',
        fontFamily: 'Inter, sans-serif',
        transition: 'border-color 0.2s',
      }}
      onFocus={(e) => {
        e.target.style.borderColor = 'var(--accent)';
      }}
      onBlur={(e) => {
        e.target.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'var(--border)';
        if (onBlur) onBlur(e);
      }}
    />
  </div>
));

Input.displayName = 'Input';

const Login = ({ onSwitchToRegister }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(loginSchema) });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await login(data.email, data.password);
      if (!result.success) setError(result.error || 'Connexion échouée');
    } catch { setError('Une erreur inattendue s\'est produite'); }
    finally { setIsLoading(false); }
  };

  return (
    <div>
      <div style={{ marginBottom: '36px' }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '28px', color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
          Bienvenue
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          Connectez-vous à votre compte pour continuer
        </p>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '10px', padding: '12px 14px', marginBottom: '20px',
        }}>
          <p style={{ margin: 0, color: '#EF4444', fontSize: '13.5px' }}>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Adresse e-mail
          </label>
          <Input icon={Mail} {...register('email')} type="email" placeholder="votre@email.com" error={errors.email} />
          {errors.email && <p style={{ fontSize: '12px', color: '#EF4444', margin: '4px 0 0' }}>{errors.email.message}</p>}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Mot de passe
          </label>
          <div style={{ position: 'relative' }}>
            <Input icon={Lock} {...register('password')} type={showPassword ? 'text' : 'password'} placeholder="Votre mot de passe" error={errors.password} />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              {showPassword ? <EyeOff size={16} color="var(--text-muted)" /> : <Eye size={16} color="var(--text-muted)" />}
            </button>
          </div>
          {errors.password && <p style={{ fontSize: '12px', color: '#EF4444', margin: '4px 0 0' }}>{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%', background: isLoading ? 'var(--surface-2)' : 'var(--accent)',
            color: '#fff', border: 'none', borderRadius: '12px', padding: '14px',
            fontSize: '14px', fontWeight: '700', cursor: isLoading ? 'not-allowed' : 'pointer',
            fontFamily: 'Inter, sans-serif',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            boxShadow: isLoading ? 'none' : '0 8px 24px var(--accent-glow)',
            transition: 'all 0.2s',
          }}
        >
          {isLoading ? <LoadingSpinner message="" /> : (
            <>Se connecter <ArrowRight size={16} /></>
          )}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
        Pas encore de compte ?{' '}
        <button onClick={onSwitchToRegister} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: '700', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '13.5px', padding: 0 }}>
          Créer un compte
        </button>
      </p>
    </div>
  );
};

export default Login;
