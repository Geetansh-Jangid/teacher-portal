import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertCircle, FiArrowRight } from 'react-icons/fi';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import Loader from '../components/Loader';

function SunburstArch() {
  return (
    <svg
      viewBox="0 0 500 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none absolute -top-12 left-1/2 hidden h-[540px] w-[500px] -translate-x-1/2 select-none lg:block"
    >
      <path
        d="M24 524 V224 C24 112 124 24 250 24 C376 24 476 112 476 224 V524"
        stroke="#D1AD62"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path
        d="M42 524 V230 C42 126 134 44 250 44 C366 44 458 126 458 230 V524"
        stroke="#D1AD62"
        strokeOpacity="0.1"
        strokeWidth="0.9"
      />
      <g stroke="#D1AD62" strokeOpacity="0.09" strokeWidth="0.8">
        <line x1="250" y1="146" x2="250" y2="26" />
        <line x1="250" y1="146" x2="184" y2="42" />
        <line x1="250" y1="146" x2="316" y2="42" />
        <line x1="250" y1="146" x2="128" y2="76" />
        <line x1="250" y1="146" x2="372" y2="76" />
        <line x1="250" y1="146" x2="86" y2="124" />
        <line x1="250" y1="146" x2="414" y2="124" />
        <line x1="250" y1="146" x2="64" y2="182" />
        <line x1="250" y1="146" x2="436" y2="182" />
      </g>
      <circle
        cx="250"
        cy="146"
        r="60"
        stroke="#D1AD62"
        strokeOpacity="0.12"
        strokeWidth="0.9"
      />
      <line
        x1="10"
        y1="524"
        x2="490"
        y2="524"
        stroke="#D1AD62"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
    </svg>
  );
}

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
    <main className="deco-salon-bg font-login-sans relative flex min-h-screen items-center justify-center overflow-x-clip px-5 py-10 sm:px-8 lg:py-14">
      <div
        className="deco-fan-pattern pointer-events-none fixed inset-0"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none fixed top-0 right-0 left-0 h-[2px] bg-[#D1AD62]/65"
        aria-hidden="true"
      />

      <div className="relative z-10 grid w-full max-w-[1020px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
        {/* Left Brand Stage */}
        <section className="relative flex flex-col items-center text-center lg:py-10">
          <SunburstArch />

          <div className="relative z-10 flex max-w-[440px] flex-col items-center">
            <img
              src="/logo-f.png"
              alt="JECRC Student Council"
              className="h-24 w-auto object-contain drop-shadow-[0_8px_22px_rgba(0,0,0,0.35)] sm:h-28"
            />

            <h1 className="mt-5 font-serif text-[46px] leading-[0.94] font-semibold tracking-[-0.01em] text-[#F3EFE6] sm:text-[58px] lg:text-[66px]">
              Renaissance{' '}
              <span className="block text-[#D1AD62] italic lg:mt-1">&rsquo;27</span>
            </h1>

            <div className="deco-rule my-6 w-full max-w-[260px]" aria-hidden="true">
              <span className="inline-block h-2.5 w-2.5 rotate-45 border border-[#D1AD62] bg-[#6D2929]" />
            </div>

            <p className="text-[14.5px] leading-relaxed text-[#F3EFE6]/78 sm:text-[15.5px]">
              Ticketing portal for pass issuance, roster dispatch, and gate verification.
            </p>
          </div>
        </section>

        {/* Right Sign-In Card */}
        <section className="ivory-surface mx-auto w-full max-w-[430px] lg:mx-0 lg:justify-self-end">
          <div className="overflow-hidden rounded-[2px] border border-[#D1AD62]/55 bg-[#F3EBD9] shadow-[0_28px_72px_rgba(0,0,0,0.48)]">
            <div className="h-[5px] w-full bg-[#6D2929]" aria-hidden="true" />
            <div className="h-[1px] w-full bg-[#D1AD62]/70" aria-hidden="true" />

            <div className="deco-corners relative z-10 px-8 py-9 sm:px-10 sm:py-11">
              <div className="text-center">
                <h2 className="font-serif text-[32px] leading-none font-bold text-[#102D23]">
                  Sign In
                </h2>
                <p className="mt-2.5 text-[13.5px] text-[#434139]">
                  Use your assigned credentials to manage student passes.
                </p>
              </div>

              <div className="deco-rule deco-rule-ink my-6" aria-hidden="true">
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#8A6C2E]" />
              </div>

              <form className="space-y-5" onSubmit={handleFormSubmit}>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[2px] border border-[#D1AD62]/30 bg-[#6D2929] px-3.5 py-2.5 text-[13px] leading-snug font-medium text-[#F3EBD9]"
                  >
                    <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D1AD62]" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block font-mono text-[11px] font-medium tracking-[0.14em] text-[#191A17] uppercase"
                  >
                    Email Address
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    name="email"
                    id="email"
                    autoComplete="email"
                    placeholder="name@college.edu"
                    required
                    className="ivory-input h-11 px-3.5 text-[14.5px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block font-mono text-[11px] font-medium tracking-[0.14em] text-[#191A17] uppercase"
                  >
                    Password
                  </label>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    name="password"
                    id="password"
                    autoComplete="current-password"
                    placeholder="Enter password"
                    required
                    className="ivory-input h-11 px-3.5 text-[14.5px]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    disabled={loading}
                    type="submit"
                    className="btn-emerald h-12 w-full px-6"
                  >
                    {loading ? (
                      <>
                        <Loader size={15} color="#D1AD62" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Portal</span>
                        <FiArrowRight className="h-4 w-4 text-[#D1AD62]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
