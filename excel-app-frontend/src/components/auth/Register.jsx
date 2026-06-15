import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../LoadingSpinner';

const Input = ({ icon: Icon, error, ...props }) => (
  <div style={{ marginBottom: error ? '4px' : '0', position: 'relative' }}>
    <div
      style={{
        position: 'absolute',
        left: '14px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 1,
      }}
    >
      <Icon size={16} color="var(--text-muted)" />
    </div>

    <input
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
      }}
    />
  </div>
);

const Field = ({ label, error, children }) => (
  <div style={{ marginBottom: '16px' }}>
    <label
      style={{
        display: 'block',
        fontSize: '12.5px',
        fontWeight: '600',
        color: 'var(--text-secondary)',
        marginBottom: '6px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }}
    >
      {label}
    </label>

    {children}

    {error && (
      <p style={{ fontSize: '12px', color: '#EF4444', margin: '4px 0 0' }}>
        {error}
      </p>
    )}
  </div>
);

const Register = ({ onSwitchToLogin }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register: registerUser } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    }

    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!form.password_confirmation.trim()) {
      newErrors.password_confirmation = 'Password confirmation is required';
    } else if (form.password !== form.password_confirmation) {
      newErrors.password_confirmation = 'Passwords do not match';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    setApiError('');
    setSuccess(false);

    if (!validate()) {
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerUser(form);

      if (result?.success) {
        setSuccess(true);

        setForm({
          name: '',
          email: '',
          password: '',
          password_confirmation: '',
        });

        setTimeout(() => {
          onSwitchToLogin();
        }, 1500);
      } else {
        setApiError(result?.error || 'Inscription échouée.');
      }
    } catch (error) {
      setApiError("Une erreur inattendue s'est produite.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h2
          style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: '800',
            fontSize: '28px',
            color: 'var(--text-primary)',
            margin: '0 0 8px',
            letterSpacing: '-0.5px',
          }}
        >
          Créer un compte 
        </h2>

        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          Rejoignez ExcelFlow et commencez à convertir vos images
        </p>
      </div>

      {apiError && (
        <div
          style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: '10px',
            padding: '12px 14px',
            marginBottom: '20px',
          }}
        >
          <p style={{ margin: 0, color: '#EF4444', fontSize: '13.5px' }}>
            {apiError}
          </p>
        </div>
      )}

      {success && (
        <div
          style={{
            background: 'var(--success-glow)',
            border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '10px',
            padding: '12px 14px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle size={16} color="var(--success)" />
          <p style={{ margin: 0, color: 'var(--success)', fontSize: '13.5px' }}>
            Compte créé avec succès ! Redirection...
          </p>
        </div>
      )}

      <form onSubmit={onSubmit}>
        <Field label="Nom complet" error={errors.name}>
          <Input
            icon={User}
            name="name"
            type="text"
            placeholder="Jean Dupont"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />
        </Field>

        <Field label="Adresse e-mail" error={errors.email}>
          <Input
            icon={Mail}
            name="email"
            type="email"
            placeholder="votre@email.com"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
        </Field>

        <Field label="Mot de passe" error={errors.password}>
          <div style={{ position: 'relative' }}>
            <Input
              icon={Lock}
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 caractères"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {showPassword ? (
                <EyeOff size={16} color="var(--text-muted)" />
              ) : (
                <Eye size={16} color="var(--text-muted)" />
              )}
            </button>
          </div>
        </Field>

        <Field label="Confirmer le mot de passe" error={errors.password_confirmation}>
          <div style={{ position: 'relative' }}>
            <Input
              icon={Lock}
              name="password_confirmation"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Répétez votre mot de passe"
              value={form.password_confirmation}
              onChange={handleChange}
              error={errors.password_confirmation}
            />

            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {showConfirm ? (
                <EyeOff size={16} color="var(--text-muted)" />
              ) : (
                <Eye size={16} color="var(--text-muted)" />
              )}
            </button>
          </div>
        </Field>

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            marginTop: '4px',
            background: isLoading ? 'var(--surface-2)' : 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            padding: '14px',
            fontSize: '14px',
            fontWeight: '700',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: isLoading ? 'none' : '0 8px 24px var(--accent-glow)',
          }}
        >
          {isLoading ? (
            <LoadingSpinner message="" />
          ) : (
            <>
              Créer mon compte <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p
        style={{
          textAlign: 'center',
          marginTop: '24px',
          fontSize: '13.5px',
          color: 'var(--text-secondary)',
        }}
      >
        Déjà un compte ?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontWeight: '700',
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
            fontSize: '13.5px',
            padding: 0,
          }}
        >
          Se connecter
        </button>
      </p>
    </div>
  );
};

export default Register;