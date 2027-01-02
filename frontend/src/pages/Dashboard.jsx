import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiLogOut,
  FiPlus,
  FiRefreshCw,
  FiUpload,
  FiX,
} from 'react-icons/fi';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import StudentTable from '../components/StudentTable';
import AdminTable from '../components/AdminTable';
import AppAdminTable from '../components/AppAdminTable';
import CreateStudent from '../components/CreateStudent';
import CreateAdmin from '../components/CreateAdmin';
import CreateAppAdmin from '../components/CreateAppAdmin';
import CasinoMark from '../components/CasinoMark';
import Loader from '../components/Loader';
import PokerChipMark from '../components/PokerChipMark';
import SalonBackdrop from '../components/SalonBackdrop';
import { updateReveal } from '../utils/revealPointer';

function Dashboard() {
  const navigate = useNavigate();
  const { admin, setAdmin } = useContext(adminDataContext);
  const isSuperAdmin = admin?.role === 'superadmin';
  const roleLabel = isSuperAdmin ? 'Super Admin' : 'Admin';
  const rawName = (admin?.name || '').trim();
  const showSeparateName =
    rawName.length > 0 &&
    rawName.toLowerCase() !== roleLabel.toLowerCase() &&
    rawName.toLowerCase() !== (admin?.role || '').toLowerCase();

  const [activeSection, setActiveSection] = useState('students');
  const [studentStats, setStudentStats] = useState({
    total: 0,
    sent: 0,
    pending: 0,
    failed: 0,
    processing: 0,
  });
  const [studentRefreshKey, setStudentRefreshKey] = useState(0);
  const [adminRefreshKey, setAdminRefreshKey] = useState(0);
  const [appAdminRefreshKey, setAppAdminRefreshKey] = useState(0);

  const [showCreateStudent, setShowCreateStudent] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [showCreateAppAdmin, setShowCreateAppAdmin] = useState(false);

  const [uploadingExcel, setUploadingExcel] = useState(false);
  const fileInputRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Sliding glass capsule thumb for desktop nav
  const navRef = useRef(null);
  const navBtnRefs = useRef({});
  const [navPill, setNavPill] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    if (!isSuperAdmin) return undefined;
    const updatePill = () => {
      const btn = navBtnRefs.current[activeSection];
      if (!btn || !navRef.current) return;
      setNavPill({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeSection, isSuperAdmin]);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleStatsChange = useCallback((nextStats) => {
    setStudentStats(nextStats);
  }, []);

  const fetchOverviewStats = useCallback(async () => {
    if (!isSuperAdmin) return;
    setStatsLoading(true);
    setStatsError('');
    try {
      const response = await apiClient.get('/stats');
      setStats(response.data?.stats || null);
    } catch (error) {
      setStatsError(error.response?.data?.msg || 'Failed to load statistics.');
    } finally {
      setStatsLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (activeSection !== 'stats' || !isSuperAdmin) return undefined;
    let active = true;
    apiClient
      .get('/stats')
      .then((response) => {
        if (active) {
          setStats(response.data?.stats || null);
          setStatsError('');
        }
      })
      .catch((error) => {
        if (active) {
          setStatsError(error.response?.data?.msg || 'Failed to load statistics.');
        }
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeSection, isSuperAdmin]);

  const handleExcelButtonClick = () => {
    if (uploadingExcel) return;
    fileInputRef.current?.click();
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingExcel(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/uploadExcel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const summary = response.data?.summary;
      showToast(
        `Excel imported: ${summary?.inserted ?? 0} added, ${summary?.skipped ?? 0} skipped, ${summary?.duplicateSkipped ?? 0} duplicates (${summary?.totalRows ?? 0} total).`,
        (summary?.inserted ?? 0) > 0 ? 'success' : 'warn'
      );

      setStudentRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Excel upload failed:', error.response?.data || error.message);
      showToast(error.response?.data?.msg || 'Excel upload failed', 'error');
    } finally {
      setUploadingExcel(false);
    }
  };

  const handleStudentCreated = () => {
    setShowCreateStudent(false);
    setStudentRefreshKey((prev) => prev + 1);
    showToast('Student added.', 'success');
  };

  const handleAdminCreated = () => {
    setShowCreateAdmin(false);
    setAdminRefreshKey((prev) => prev + 1);
    showToast('Admin account created.', 'success');
  };

  const handleAppAdminCreated = () => {
    setShowCreateAppAdmin(false);
    setAppAdminRefreshKey((prev) => prev + 1);
    showToast('Scanner app admin created.', 'success');
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await apiClient.post('/logout');
    } catch {
      // Clear local session regardless of server response
    } finally {
      localStorage.removeItem('token');
      setAdmin({ email: '', name: '', role: '' });
      navigate('/login');
    }
  };

  const tabs = isSuperAdmin
    ? [
        { id: 'students', label: 'Students' },
        { id: 'admins', label: 'Admins' },
        { id: 'appAdmins', label: 'App Admins' },
        { id: 'stats', label: 'Stats' },
      ]
    : [];

  const sentPct =
    studentStats.total > 0
      ? Math.round((studentStats.sent / studentStats.total) * 100)
      : 0;

  return (
    <div className="obsidian-canvas relative flex min-h-screen flex-col text-[#F3EFE6]">
      <SalonBackdrop />

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleExcelUpload}
        className="hidden"
      />

      {/* Unified Sticky Top Bar (64px) */}
      <header className="glass-chrome sticky top-0 z-30 border-b border-[rgba(214,186,124,0.12)]">
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          {/* Left: Brand */}
          <div className="flex min-w-0 items-baseline truncate">
            <span className="font-serif text-[21px] leading-none font-semibold tracking-[-0.01em] text-[#F3EFE6]">
              Renaissance <span className="text-[#C9A96E] italic">&rsquo;27</span>
            </span>
          </div>

          {/* Center: Glass capsule section switcher (Super Admin only, desktop) */}
          {isSuperAdmin && (
            <nav
              ref={navRef}
              aria-label="Portal sections"
              className="ql-nav-track hidden md:inline-flex"
            >
              {navPill.ready && (
                <span
                  aria-hidden="true"
                  className="ql-nav-glass-thumb"
                  style={{
                    width: `${navPill.width}px`,
                    transform: `translate3d(${navPill.left}px, 0, 0)`,
                  }}
                />
              )}
              {tabs.map((tab) => {
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      navBtnRefs.current[tab.id] = el;
                    }}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      if (tab.id === 'stats' && !stats) setStatsLoading(true);
                      setActiveSection(tab.id);
                    }}
                    className={`ql-nav-item ${
                      active
                        ? 'text-[#F3EFE6]'
                        : 'text-[#8FA399] hover:text-[#F3EFE6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right: Identity & Logout */}
          <div className="flex shrink-0 items-center gap-3">
            {showSeparateName && (
              <span className="hidden text-[13px] text-[#8FA399] lg:inline">
                {rawName}
              </span>
            )}
            <span className="hidden rounded-full bg-white/[0.05] px-3 py-1 text-[12px] font-medium text-[#C5D2CB] sm:inline-flex">
              {roleLabel}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="ql-nav-item inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#8FA399] hover:bg-white/[0.06] hover:text-[#F3EFE6] disabled:opacity-50"
            >
              <FiLogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Glass Capsule Navigation Strip (Super Admin only) */}
        {isSuperAdmin && (
          <nav
            aria-label="Portal sections"
            className="flex items-center gap-1.5 overflow-x-auto border-t border-[rgba(214,186,124,0.08)] px-5 py-2 md:hidden"
          >
            {tabs.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    if (tab.id === 'stats' && !stats) setStatsLoading(true);
                    setActiveSection(tab.id);
                  }}
                  className={`ql-nav-item px-3.5 py-1.5 text-[13px] font-medium ${
                    active
                      ? 'border border-[rgba(214,186,124,0.4)] bg-[rgba(201,169,110,0.18)] text-[#F3EFE6] shadow-[inset_0_1px_0_rgba(243,239,230,0.22)]'
                      : 'border border-transparent bg-white/[0.03] text-[#8FA399] hover:text-[#F3EFE6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-[1320px] flex-1 px-5 py-8 sm:px-8">
        {/* STUDENTS */}
        {activeSection === 'students' && (
          <div key="students" className="animate-section-enter space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#F3EFE6]">
                  Students
                </h1>
                <p className="mt-1 text-[14px] text-[#8FA399]">
                  Select students to issue or resend passes individually or in bulk.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExcelButtonClick}
                  disabled={uploadingExcel}
                  className="ql-btn-secondary h-9.5 px-4"
                >
                  {uploadingExcel ? (
                    <Loader size={14} color="#F3EFE6" />
                  ) : (
                    <FiUpload className="h-3.5 w-3.5 text-[#8FA399]" />
                  )}
                  <span>{uploadingExcel ? 'Uploading...' : 'Upload Excel'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateStudent(true)}
                  className="ql-btn-primary h-9.5 px-4"
                >
                  <FiPlus className="h-4 w-4 stroke-[2.25]" />
                  <span>Add Student</span>
                </button>
              </div>
            </div>

            {/* Quiet High-Density Glass KPI Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                onPointerMove={updateReveal}
                className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
              >
                <PokerChipMark
                  variant="gold"
                  className="pointer-events-none absolute -right-4 -bottom-4 h-20 w-20 rotate-[-14deg] opacity-[0.14]"
                />
                <div className="relative z-[1]">
                  <p className="text-[13px] font-medium text-[#8FA399]">
                    Total Students
                  </p>
                  <p className="mt-2 text-[32px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                    {studentStats.total.toLocaleString()}
                  </p>
                </div>
              </div>

              <div
                onPointerMove={updateReveal}
                className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
              >
                <CasinoMark
                  variant="spade"
                  tone="gold"
                  className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 rotate-[14deg] opacity-[0.14]"
                />
                <div className="relative z-[1]">
                  <p className="text-[13px] font-medium text-[#8FA399]">
                    Tickets Sent
                  </p>
                  <p className="mt-2 text-[32px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                    {studentStats.sent.toLocaleString()}
                  </p>
                  <div className="mt-3.5 h-[4px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-[#C9A96E] transition-[width] duration-300"
                      style={{ width: `${sentPct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-[#5E746A] tabular-nums">
                    <span>{sentPct}% dispatched</span>
                    {studentStats.processing > 0 && (
                      <span className="inline-flex items-center gap-1.5 text-[#C9A96E]">
                        <Loader size={10} color="#C9A96E" />
                        <span>{studentStats.processing} sending</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                onPointerMove={updateReveal}
                className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
              >
                <CasinoMark
                  variant="heart"
                  tone="burgundy"
                  className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 rotate-[-16deg] opacity-[0.22]"
                />
                <div className="relative z-[1]">
                  <p className="text-[13px] font-medium text-[#8FA399]">
                    Pending Tickets
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <p className="text-[32px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                      {studentStats.pending.toLocaleString()}
                    </p>
                    {studentStats.failed > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(248,113,113,0.10)] px-2.5 py-0.5 text-[12px] font-medium text-[#F87171] tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F87171]" aria-hidden="true" />
                        <span>{studentStats.failed} failed</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <StudentTable
              refreshKey={studentRefreshKey}
              onStatsChange={handleStatsChange}
              onAddStudent={() => setShowCreateStudent(true)}
              onUploadExcel={handleExcelButtonClick}
              uploadingExcel={uploadingExcel}
              onNotify={showToast}
            />
          </div>
        )}

        {/* ADMINS (Super Admin only) */}
        {activeSection === 'admins' && isSuperAdmin && (
          <div key="admins" className="animate-section-enter space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#F3EFE6]">
                  Admins
                </h1>
                <p className="mt-1 text-[14px] text-[#8FA399]">
                  Teacher, HOD, and super admin portal accounts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAdmin(true)}
                className="ql-btn-primary h-9.5 px-4"
              >
                <FiPlus className="h-4 w-4 stroke-[2.25]" />
                <span>Create Admin</span>
              </button>
            </div>

            <AdminTable refreshKey={adminRefreshKey} onNotify={showToast} />
          </div>
        )}

        {/* APP ADMINS (Super Admin only) */}
        {activeSection === 'appAdmins' && isSuperAdmin && (
          <div key="appAdmins" className="animate-section-enter space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#F3EFE6]">
                  App Admins
                </h1>
                <p className="mt-1 text-[14px] text-[#8FA399]">
                  Mobile QR scanner accounts for gate check-in.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAppAdmin(true)}
                className="ql-btn-primary h-9.5 px-4"
              >
                <FiPlus className="h-4 w-4 stroke-[2.25]" />
                <span>Create App Admin</span>
              </button>
            </div>

            <AppAdminTable refreshKey={appAdminRefreshKey} onNotify={showToast} />
          </div>
        )}

        {/* STATS (Super Admin only) */}
        {activeSection === 'stats' && isSuperAdmin && (
          <div key="stats" className="animate-section-enter space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#F3EFE6]">
                  Stats
                </h1>
                <p className="mt-1 text-[14px] text-[#8FA399]">
                  Live ticketing dispatch and gate check-in counts.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchOverviewStats}
                disabled={statsLoading}
                className="ql-btn-secondary h-9.5 px-4"
              >
                <FiRefreshCw
                  className={`h-3.5 w-3.5 text-[#8FA399] ${statsLoading ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {statsLoading ? (
              <div
                onPointerMove={updateReveal}
                className="glass-panel flex items-center justify-center gap-2.5 rounded-[24px] py-20 text-[13.5px] text-[#8FA399]"
              >
                <Loader size={18} color="#C9A96E" />
                <span>Loading statistics...</span>
              </div>
            ) : statsError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[16px] border border-[rgba(248,113,113,0.22)] bg-[rgba(248,113,113,0.10)] px-5 py-3.5 text-[13.5px] font-medium text-[#F87171]"
              >
                <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{statsError}</span>
              </div>
            ) : stats ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <CasinoMark
                      variant="card"
                      tone="ivory"
                      className="pointer-events-none absolute -right-2 -bottom-4 h-20 w-20 opacity-[0.14]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Total Students
                      </p>
                      <p className="mt-2 text-[32px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                        {stats.totalStudents?.toLocaleString() ?? '0'}
                      </p>
                    </div>
                  </div>

                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <PokerChipMark
                      variant="emerald"
                      className="pointer-events-none absolute -right-4 -bottom-4 h-20 w-20 rotate-[16deg] opacity-[0.26]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Passes Sent
                      </p>
                      <p className="mt-2 text-[32px] leading-none font-semibold tracking-[-0.02em] text-[#6EE7B7] tabular-nums">
                        {stats.passesSent?.toLocaleString() ?? '0'}
                      </p>
                    </div>
                  </div>

                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <CasinoMark
                      variant="diamond"
                      tone="burgundy"
                      className="pointer-events-none absolute -right-3 -bottom-4 h-20 w-20 rotate-[12deg] opacity-[0.24]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Unpaid / Pending
                      </p>
                      <p
                        className={`mt-2 text-[32px] leading-none font-semibold tracking-[-0.02em] tabular-nums ${
                          (stats.unpaid ?? 0) > 0 ? 'text-[#E5B567]' : 'text-[#F3EFE6]'
                        }`}
                      >
                        {stats.unpaid?.toLocaleString() ?? '0'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <CasinoMark
                      variant="spade"
                      tone="sage"
                      className="pointer-events-none absolute -right-3 -bottom-3 h-16 w-16 rotate-[12deg] opacity-[0.12]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Tickets Scanned
                      </p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                        {stats.totalTicketsScanned?.toLocaleString() ?? '0'}
                      </p>
                    </div>
                  </div>

                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <CasinoMark
                      variant="club"
                      tone="gold"
                      className="pointer-events-none absolute -right-3 -bottom-3 h-16 w-16 rotate-[-10deg] opacity-[0.11]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Yet To Enter
                      </p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                        {stats.yetToEnter?.toLocaleString() ?? '0'}
                      </p>
                    </div>
                  </div>

                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <PokerChipMark
                      variant="gold"
                      className="pointer-events-none absolute -right-3 -bottom-4 h-16 w-16 rotate-[18deg] opacity-[0.11]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Entry Rate
                      </p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                        {stats.entryRate ?? 0}%
                      </p>
                      <div className="mt-3 h-[4px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-[#C9A96E] transition-[width] duration-300"
                          style={{
                            width: `${Math.min(100, Number(stats.entryRate) || 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    onPointerMove={updateReveal}
                    className="glass-panel glass-panel-hover overflow-hidden rounded-[24px] p-5"
                  >
                    <CasinoMark
                      variant="heart"
                      tone="burgundy"
                      className="pointer-events-none absolute -right-3 -bottom-3 h-16 w-16 rotate-[-14deg] opacity-[0.16]"
                    />
                    <div className="relative z-[1]">
                      <p className="text-[13px] font-medium text-[#8FA399]">
                        Active Scanners
                      </p>
                      <div className="mt-2 flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            (stats.activeScanners ?? 0) > 0
                              ? 'bg-[#6EE7B7]'
                              : 'bg-[#F87171]'
                          }`}
                          aria-hidden="true"
                        />
                        <p className="text-[28px] leading-none font-semibold tracking-[-0.02em] text-[#F3EFE6] tabular-nums">
                          {stats.activeScanners ?? 0}
                          <span className="text-[#5E746A]">
                            /{stats.totalScanners ?? 0}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>

      {/* Footer with Student Council logo */}
      <footer className="glass-chrome relative z-10 border-t border-[rgba(214,186,124,0.12)]">
        <div className="mx-auto flex w-full max-w-[1320px] items-center px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo-f.png"
              alt="JECRC Student Council"
              decoding="async"
              className="h-9 w-auto shrink-0 object-contain"
            />
            <span className="text-[13px] text-[#8FA399]">
              The house always delivers.
            </span>
          </div>
        </div>
      </footer>

      {/* Quiet Pill Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`animate-toast-enter fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-2.5 rounded-full border px-4 py-2.5 text-[13px] font-medium shadow-[0_14px_36px_rgba(0,0,0,0.45)] ${
            toast.type === 'error'
              ? 'border-[rgba(248,113,113,0.28)] bg-[#1A1313] text-[#F87171]'
              : toast.type === 'warn'
                ? 'border-[rgba(229,181,103,0.28)] bg-[#161B15] text-[#E5B567]'
                : 'border-[rgba(110,231,183,0.24)] bg-[#0F1F19] text-[#F3EFE6]'
          }`}
        >
          {toast.type === 'error' ? (
            <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
          ) : toast.type === 'warn' ? (
            <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B567]" />
          ) : (
            <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ql-icon-btn -m-1.5 shrink-0 p-1.5"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {showCreateStudent && (
        <CreateStudent
          onClose={() => setShowCreateStudent(false)}
          onStudentCreated={handleStudentCreated}
        />
      )}

      {showCreateAdmin && isSuperAdmin && (
        <CreateAdmin
          onClose={() => setShowCreateAdmin(false)}
          onAdminCreated={handleAdminCreated}
        />
      )}

      {showCreateAppAdmin && isSuperAdmin && (
        <CreateAppAdmin
          onClose={() => setShowCreateAppAdmin(false)}
          onAppAdminCreated={handleAppAdminCreated}
        />
      )}
    </div>
  );
}

export default Dashboard;
