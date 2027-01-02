import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { setAdmin } = useContext(adminDataContext);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await apiClient.post('/loginAdmin', {
        email: email.trim(),
        password,
      });

      if (res.status === 200) {
        const data = res.data;
        setAdmin(data.admin);
        localStorage.setItem('token', data.token);
        setEmail('');
        setPassword('');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.msg ||
          err.response?.data?.message ||
          'Sign in failed. Check credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sdc-login auth-page vintage-auth login-centred">
      <main className="auth-shell">
        <div className="auth-brand vintage-brand" aria-hidden="true">
          <div className="brand-atmosphere">
            <div className="roulette-scene">
              <div className="roulette-wheel">
                <div className="wheel-rim">
                  <div className="wheel-number-ring" />
                  <div className="wheel-spokes" />
                  <div className="wheel-hub" />
                </div>
              </div>
              <div className="roulette-ball" />
              <div className="wheel-shadow" />
            </div>
            <div className="scene-grain" />
          </div>
        </div>

        <section className="auth-panel vintage-panel">
          <div className="logo-stage">
            <div aria-hidden="true" className="playing-card card-one"><span>♠</span><b>A</b><i>♠</i></div>
            <div aria-hidden="true" className="playing-card card-two"><span>♦</span><b>K</b><i>♦</i></div>
            <div aria-hidden="true" className="playing-card card-three"><span>♣</span><b>Q</b><i>♣</i></div>
            <div className="centered-logo">
              <img src="/logo-f.png" alt="JECRC Student Council" />
            </div>
          </div>
          <div className="auth-card vintage-card">
            <h2>Log in</h2>
            <form id="login-form" onSubmit={handleFormSubmit}>
              <label htmlFor="email">EMAIL</label>
              <input id="email" name="email" type="email" placeholder="Email address" autoComplete="username" required
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <label htmlFor="password">PASSWORD</label>
              <div className="password-wrap">
                <input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Password" autoComplete="current-password" required
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="password-toggle" id="toggle-password" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
              <p className="form-error" id="login-error" role="alert">{error}</p>
              <button className="btn btn-primary btn-wide vintage-submit" type="submit" id="login-submit" disabled={loading} aria-label={loading ? 'Signing in' : undefined}>
                {loading ? '♠ ♦ ♣ ♥' : 'LOG IN'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Login;
