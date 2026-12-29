import React, { useState, useContext, useEffect } from 'react';
import logo from '../assets/logo.png';
import { useNavigate } from 'react-router-dom';
import { adminDataContext } from '../context/AdminContext';
import axios from 'axios';
import Loader from '../components/Loader';
import './Login.css';

const API_URL = import.meta.env.VITE_BACKEND_URL;

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [placeholder, setPlaceholder] = useState('');
    const navigate = useNavigate();

    const { setAdmin } = useContext(adminDataContext);

    // Animated email placeholder
    useEffect(() => {
        const text = 'name@company.com';
        let index = 0;
        let deleting = false;
        let pause = 0;

        const interval = setInterval(() => {
            if (pause > 0) {
                pause--;
                return;
            }

            index += deleting ? -1 : 1;
            setPlaceholder(text.slice(0, index));

            if (index === text.length) {
                deleting = true;
                pause = 12;
            } else if (index === 0) {
                deleting = false;
                pause = 4;
            }
        }, 110);

        return () => clearInterval(interval);
    }, []);

    // Card par mouse ke saath chalne wali light
    const handleMouseMove = (e) => {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--y', `${e.clientY - rect.top}px`);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await axios.post(`${API_URL}/loginAdmin`, {
                email: email.trim(),
                password
            });

            if (res.status === 200) {
                setAdmin(res.data.admin);
                localStorage.setItem('token', res.data.token);

                setEmail('');
                setPassword('');

                navigate('/dashboard');
            }
        } catch (err) {
            console.log(err.response || err);
            setError(
                err.response?.data?.message ||
                'Sign in failed. Please check your details and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-page">

            {/* Modern animated background */}
            <div className="login-bg" aria-hidden="true">
                <span className="aurora aurora-blue"></span>
                <span className="aurora aurora-gold"></span>
                <span className="aurora aurora-violet"></span>
                <span className="bg-grid"></span>
            </div>

            <div className="login-container">

                {/* Logo */}
                <header className="login-brand">
                    <div className="logo-wrap">
                        <div className="rays">
                            <div className="ray-layer ray-layer-one"></div>
                            <div className="ray-layer ray-layer-two"></div>
                        </div>
                        <div className="ray-glow"></div>
                        <div className="logo-ring"></div>
                        <img
                            src={logo}
                            alt="JECRC Student Council Logo"
                            className="login-logo"
                        />
                    </div>

                    <span className="brand-tag">JECRC FOUNDATION</span>
                    <h2 className="brand-title">STUDENT COUNCIL</h2>
                </header>

                {/* Sign In Card */}
                <div className="login-card" onMouseMove={handleMouseMove}>
                    <div className="login-card-content">

                        <div className="login-heading">
                            <span className="login-eyebrow">ADMIN ACCESS</span>
                            <h1>Welcome Back<span>.</span></h1>
                            <p>Sign in to manage your council portal.</p>
                        </div>

                        <form className="login-form" onSubmit={handleFormSubmit}>

                            <div className="login-field">
                                <label htmlFor="email">Email Address</label>
                                <div className="input-box">
                                    <svg className="input-icon" viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="3" y="5" width="18" height="14" rx="3" />
                                        <path d="M4 7l8 6 8-6" />
                                    </svg>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder={placeholder || ' '}
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <label htmlFor="password">Password</label>
                                <div className="input-box">
                                    <svg className="input-icon" viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="5" y="10" width="14" height="10" rx="3" />
                                        <path d="M8 10V7a4 4 0 018 0v3" />
                                    </svg>
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? 'HIDE' : 'SHOW'}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <p className="login-error" role="alert">{error}</p>
                            )}

                            <button type="submit" className="login-submit" disabled={loading}>
                                {loading ? (
                                    <Loader />
                                ) : (
                                    <>
                                        <span>Sign In</span>
                                        <span className="login-arrow">→</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="login-footer">
                            <span className="footer-line"></span>
                            <span>SECURE COUNCIL ACCESS</span>
                            <span className="footer-line"></span>
                        </div>
                    </div>
                </div>

                <p className="login-bottom-text">
                    © JECRC Foundation · Student Council Portal
                </p>
            </div>
        </section>
    );
}

export default Login;