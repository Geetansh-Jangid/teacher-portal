import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import Loader from '../components/Loader';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
        err.response?.data?.msg ||
          err.response?.data?.message ||
          'Sign in failed. Check credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#111216] px-6 py-12 text-[#F8F9FA]">
      <div className="w-full max-w-md rounded-[2px] border border-[#2C303A] bg-[#181A20] p-8">
        <div className="mb-6 border-b border-[#2C303A] pb-5">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
            SDC Ticketing Portal
          </h1>
          <p className="mt-1.5 text-[15px] text-[#B0B6C3]">
            Sign in with your faculty or admin credentials.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleFormSubmit}>
          {error && (
            <div
              role="alert"
              className="rounded-[2px] border border-[#D92B4B]/50 bg-[#D92B4B]/15 px-4 py-3 text-sm text-[#F8F9FA]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-[#B0B6C3]"
            >
              Email
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              name="email"
              id="email"
              placeholder="name@college.edu"
              required
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/60 outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-[#B0B6C3]"
            >
              Password
            </label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              name="password"
              id="password"
              placeholder="Enter password"
              required
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/60 outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="flex h-12 w-full items-center justify-center rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-6 text-[15px] font-semibold text-[#111216] transition-colors hover:bg-[#F0C75E] disabled:opacity-60"
          >
            {loading ? <Loader size={16} color="#111216" /> : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Login;
