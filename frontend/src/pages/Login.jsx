import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertCircle, FiArrowRight } from 'react-icons/fi';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import { updateReveal } from '../utils/revealPointer';
import Loader from '../components/Loader';

const INNER_RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const OUTER_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

function SunburstArch() {
  return (
    <svg
      viewBox="0 0 500 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none absolute -top-12 left-1/2 hidden h-[540px] w-[500px] -translate-x-1/2 select-none lg:block"
    >
      {/* Primary clockwise rotating 12-ray sunburst */}
      <g className="sunburst-spin">
        {INNER_RAYS.map((deg, idx) => (
          <line
            key={deg}
            x1="250"
            y1={idx % 2 === 0 ? '68' : '82'}
            x2="250"
            y2={idx % 2 === 0 ? '14' : '30'}
            stroke="#D1AD62"
            strokeOpacity={idx % 2 === 0 ? '0.28' : '0.18'}
            strokeWidth={idx % 2 === 0 ? '1.2' : '0.9'}
            transform={`rotate(${deg} 250 146)`}
          />
        ))}
        <circle
          cx="250"
          cy="146"
          r="94"
          stroke="#D1AD62"
          strokeOpacity="0.18"
          strokeWidth="0.9"
          strokeDasharray="6 10"
        />
      </g>

      {/* Counter-rotating outer marquee ring */}
      <g className="sunburst-spin-reverse">
        {OUTER_RAYS.map((deg) => (
          <polygon
            key={deg}
            points="250,12 254,18 250,24 246,18"
            fill="#C9A96E"
            fillOpacity="0.28"
            transform={`rotate(${deg} 250 146)`}
          />
        ))}
        <circle
          cx="250"
          cy="146"
          r="134"
          stroke="#C9A96E"
          strokeOpacity="0.14"
          strokeWidth="0.85"
          strokeDasharray="3 12"
        />
      </g>

      {/* Breathing concentric halo rings */}
      <circle
        cx="250"
        cy="146"
        r="64"
        stroke="#D1AD62"
        strokeWidth="1.2"
        className="sunburst-halo"
      />
      <circle
        cx="250"
        cy="146"
        r="116"
        stroke="#C9A96E"
        strokeWidth="1"
        className="sunburst-halo"
        style={{ animationDelay: '1.6s' }}
      />

      {/* Stepped cathedral arch frame */}
      <path
        pathLength="1"
        d="M24 524 V224 C24 112 124 24 250 24 C376 24 476 112 476 224 V524"
        stroke="#D1AD62"
        strokeOpacity="0.34"
        strokeWidth="1.2"
        className="arch-stroke-draw"
      />
      <path
        pathLength="1"
        d="M42 524 V230 C42 126 134 44 250 44 C366 44 458 126 458 230 V524"
        stroke="#D1AD62"
        strokeOpacity="0.2"
        strokeWidth="1"
        className="arch-stroke-draw-delay"
      />

      {/* Brighter twinkling diamond glints on apex & shoulders */}
      <polygon
        points="250,16 257,24 250,32 243,24"
        fill="#E5CE98"
        className="arch-glint"
      />
      <polygon
        points="24,218 30,224 24,230 18,224"
        fill="#E5CE98"
        className="arch-glint"
        style={{ animationDelay: '0.9s' }}
      />
      <polygon
        points="476,218 482,224 476,230 470,224"
        fill="#E5CE98"
        className="arch-glint"
        style={{ animationDelay: '1.8s' }}
      />

      {/* Bottom anchor rule */}
      <line
        pathLength="1"
        x1="10"
        y1="524"
        x2="490"
        y2="524"
        stroke="#D1AD62"
        strokeOpacity="0.3"
        strokeWidth="1.1"
        className="arch-stroke-draw-delay"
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
    <main className="deco-salon-bg relative flex min-h-screen items-center justify-center overflow-x-clip px-5 py-10 sm:px-8 lg:py-14">
      {/* Isolated oversized drifting fan pattern (compositor translate3d only) */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{ contain: 'strict' }}
        aria-hidden="true"
      >
        <div className="deco-fan-pattern deco-fan-animated absolute" />
      </div>

      <div
        className="pointer-events-none fixed top-0 right-0 left-0 h-[1px] bg-[#C9A96E]/55"
        aria-hidden="true"
      />

      <div className="relative z-10 grid w-full max-w-[1020px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
        {/* Left Brand Stage */}
        <section className="animate-login-enter relative flex flex-col items-center text-center lg:py-10">
          <SunburstArch />

          <div className="relative z-10 flex max-w-[440px] flex-col items-center">
            <img
              src="/logo-f.png"
              alt="JECRC Student Council"
              decoding="async"
              className="h-24 w-auto object-contain sm:h-28"
            />

            <h1 className="mt-5 font-serif text-[44px] leading-[1.02] font-semibold tracking-[-0.015em] text-[#F3EFE6] sm:text-[54px] lg:text-[62px]">
              Renaissance{' '}
              <span className="block text-[#C9A96E] italic lg:mt-1">&rsquo;27</span>
            </h1>

            <div className="deco-rule my-6 w-full max-w-[220px]" aria-hidden="true">
              <span className="inline-block h-2 w-2 rotate-45 border border-[#C9A96E]/80 bg-[#0F1F19]" />
            </div>

            <p className="text-[14.5px] leading-relaxed text-[#8FA399] sm:text-[15px]">
              Ticketing portal for pass issuance, roster dispatch, and gate verification.
            </p>
          </div>
        </section>

        {/* Right Sign-In Panel */}
        <section className="animate-login-enter mx-auto w-full max-w-[420px] lg:mx-0 lg:justify-self-end" style={{ animationDelay: '0.1s' }}>
          <div
            onPointerMove={updateReveal}
            className="glass-panel rounded-none px-8 py-9 sm:px-10 sm:py-10"
          >
            <div className="relative z-[1]">
              <div>
                <h2 className="font-serif text-[30px] leading-tight font-semibold tracking-[-0.015em] text-[#F3EFE6]">
                  Sign In
                </h2>
                <p className="mt-1.5 text-[13.5px] text-[#8FA399]">
                  Use your assigned credentials to manage student passes.
                </p>
              </div>

              <form className="mt-7 space-y-5" onSubmit={handleFormSubmit}>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-none border border-[rgba(248,113,113,0.22)] bg-[rgba(248,113,113,0.10)] px-3.5 py-2.5 text-[13px] leading-snug text-[#F87171]"
                  >
                    <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[13px] font-medium text-[#C5D2CB]"
                  >
                    Email address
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
                    className="ql-input h-11 px-3.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[13px] font-medium text-[#C5D2CB]"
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
                    className="ql-input h-11 px-3.5"
                  />
                </div>

                <div className="pt-1">
                  <button
                    disabled={loading}
                    type="submit"
                    className="ql-btn-primary h-11 w-full px-5"
                  >
                    {loading ? (
                      <>
                        <Loader size={15} color="#08130F" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Portal</span>
                        <FiArrowRight className="h-4 w-4" />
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
