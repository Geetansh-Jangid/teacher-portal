import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertCircle, FiArrowRight } from 'react-icons/fi';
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
    <section className="casino-felt-bg relative flex min-h-screen items-center justify-center overflow-hidden p-5 sm:p-8">
      {/* Decorative floating playing-card corner stamps */}
      <span
        aria-hidden="true"
        style={{ '--suit-rot': '-12deg' }}
        className="suit-float pointer-events-none fixed top-10 left-10 hidden select-none text-7xl font-black text-[#0B0D0C]/35 md:block"
      >
        ♠
      </span>
      <span
        aria-hidden="true"
        style={{ '--suit-rot': '10deg', animationDelay: '1.2s' }}
        className="suit-float pointer-events-none fixed top-12 right-12 hidden select-none text-7xl font-black text-[#E63946]/45 md:block"
      >
        ♥
      </span>
      <span
        aria-hidden="true"
        style={{ '--suit-rot': '8deg', animationDelay: '2.1s' }}
        className="suit-float pointer-events-none fixed bottom-10 left-14 hidden select-none text-7xl font-black text-[#FFC93C]/40 md:block"
      >
        ♦
      </span>
      <span
        aria-hidden="true"
        style={{ '--suit-rot': '-9deg', animationDelay: '0.6s' }}
        className="suit-float pointer-events-none fixed right-16 bottom-12 hidden select-none text-7xl font-black text-[#0B0D0C]/35 md:block"
      >
        ♣
      </span>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[4px] border-[3px] border-[#0B0D0C] bg-[#FFF8E7] shadow-[8px_8px_0_#0B0D0C]">
        <div className="casino-stripe h-3 w-full border-b-[3px] border-[#0B0D0C]" />

        <div className="p-8">
          <div className="mb-7 flex items-center gap-4 border-b-[2.5px] border-[#0B0D0C] pb-5">
            <div className="poker-chip flex h-14 w-14 shrink-0 items-center justify-center bg-[#E63946] text-2xl font-black text-[#FFF8E7]">
              ♠
            </div>
            <div>
              <span className="inline-block rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.1em] text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                Faculty Desk
              </span>
              <h1 className="mt-1.5 text-2xl leading-tight font-extrabold text-[#0B0D0C]">
                SDC Ticketing Portal
              </h1>
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-[#0B0D0C]">Sign In</h2>
          <p className="mt-1 text-sm font-medium text-[#37413C]">
            Use your assigned credentials to manage student passes.
          </p>

          <form className="mt-6 space-y-5" onSubmit={handleFormSubmit}>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[2px] border-[2.5px] border-[#0B0D0C] bg-[#E63946] px-4 py-3 text-sm font-bold text-[#FFF8E7] shadow-[3px_3px_0_#0B0D0C]"
              >
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5]" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase"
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
                className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium placeholder:text-[#6B726E]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase"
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
                className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium placeholder:text-[#6B726E]"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="neo-btn flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#FFC93C] px-6 text-[15px] font-extrabold tracking-[0.04em] text-[#0B0D0C] uppercase hover:bg-[#FFD666]"
            >
              {loading ? (
                <Loader size={17} color="#0B0D0C" />
              ) : (
                <>
                  <span>Sign In</span>
                  <FiArrowRight className="h-4 w-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="flex items-center justify-between border-t-[2.5px] border-[#0B0D0C] bg-[#F5EBD1] px-8 py-3 font-mono text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
          <span>Admin Access Only</span>
          <span aria-hidden="true">♠ ♥ ♦ ♣</span>
        </div>
      </div>
    </section>
  );
}

export default Login;
