import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import heroImage from '../assets/campuscare-admin-hero.png';

export default function LoginPage() {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      email: 'admin@university.edu',
      password: 'Password123',
    },
  });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values) => {
    setLoading(true);
    setError('');
    try {
      await login(values);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell panel">
        <div className="login-hero">
          <img src={heroImage} alt="CampusCare operations artwork" className="login-hero__image" />
          <div className="login-hero__overlay" />
          <div className="login-hero__content">
            <div className="brand">
              <div className="brand-mark">CC</div>
              <div>
                <strong>CampusCare</strong>
                <div className="muted">Admin console</div>
              </div>
            </div>
            <h1>Run campus operations with more clarity</h1>
            <p className="muted">
              Review department load, approve complaint resolution, and keep student services moving.
            </p>
            <div className="hero-pill-row">
              <span className="hero-pill">Resolve approvals</span>
              <span className="hero-pill">Department analytics</span>
              <span className="hero-pill">Feedback tracking</span>
            </div>
          </div>
        </div>
        <div className="panel-body login-card">
          <div className="brand">
            <div className="brand-mark">CC</div>
            <div>
              <strong>CampusCare</strong>
              <div className="muted">Secure sign in</div>
            </div>
          </div>
          <h1 style={{ marginTop: 0 }}>Sign in</h1>
          <p className="muted">Use an admin, HOD, or department staff account to access the dashboard.</p>
          <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
            <input className="input" placeholder="Email" {...register('email')} />
            <input className="input" type="password" placeholder="Password" {...register('password')} />
            {error ? <div className="badge danger">{error}</div> : null}
            <button className="button" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
