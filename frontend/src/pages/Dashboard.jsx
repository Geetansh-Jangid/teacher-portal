import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBarChart2,
  FiCheckCircle,
  FiAlertTriangle,
  FiLogOut,
  FiPlus,
  FiRefreshCw,
  FiShield,
  FiSmartphone,
  FiUpload,
  FiUsers,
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
import Loader from '../components/Loader';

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
    showToast('Student added to the roster.', 'success');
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
        { id: 'students', label: 'Students', icon: FiUsers, suit: '♠' },
        { id: 'admins', label: 'Admins', icon: FiShield, suit: '♦' },
        { id: 'appAdmins', label: 'App Admins', icon: FiSmartphone, suit: '♣' },
        { id: 'stats', label: 'Stats / Overview', icon: FiBarChart2, suit: '♥' },
      ]
    : [{ id: 'students', label: 'Students', icon: FiUsers, suit: '♠' }];

  const sentPct =
    studentStats.total > 0
      ? Math.round((studentStats.sent / studentStats.total) * 100)
      : 0;

  return (
    <div className="casino-felt-bg relative min-h-screen overflow-x-clip text-[#0B0D0C]">
      {/* Flanking decorative suit marks beside dashboard on wide screens */}
      <span
        aria-hidden="true"
        className="pointer-events-none fixed top-44 left-5 hidden -rotate-12 select-none text-6xl font-black text-[#0B0D0C]/25 2xl:block"
      >
        ♠
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none fixed bottom-24 left-6 hidden rotate-12 select-none text-6xl font-black text-[#FFC93C]/25 2xl:block"
      >
        ♦
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none fixed top-52 right-5 hidden rotate-12 select-none text-6xl font-black text-[#E63946]/30 2xl:block"
      >
        ♥
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none fixed right-6 bottom-20 hidden -rotate-12 select-none text-6xl font-black text-[#0B0D0C]/25 2xl:block"
      >
        ♣
      </span>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleExcelUpload}
        className="hidden"
      />

      {/* Top Racing Stripe */}
      <div className="casino-stripe h-2 w-full border-b-2 border-[#0B0D0C]" />

      {/* Header */}
      <header className="border-b-[3px] border-[#0B0D0C] bg-[#FFF8E7]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div
              className="poker-chip flex h-11 w-11 shrink-0 items-center justify-center bg-[#E63946] text-[#FFF8E7]"
              aria-hidden="true"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-[#FFC93C] text-base leading-none font-bold">
                ♠
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-[-0.03em] text-[#0B0D0C] sm:text-2xl">
                SDC Ticketing Portal
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              {showSeparateName ? (
                <>
                  <span className="text-[15px] font-bold text-[#0B0D0C]">
                    {rawName}
                  </span>
                  <span className="rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                    {roleLabel}
                  </span>
                </>
              ) : (
                <span className="rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-3 py-1 font-mono text-xs font-bold text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                  {roleLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="neo-btn inline-flex h-10 items-center gap-2 rounded-[2px] bg-[#FFF8E7] px-4 text-sm font-bold text-[#0B0D0C] hover:bg-[#E63946] hover:text-[#FFF8E7]"
            >
              <FiLogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Super Admin only) */}
        {isSuperAdmin && (
          <nav className="border-t-[3px] border-[#0B0D0C] bg-[#0B3C25]">
            <div className="mx-auto flex w-full max-w-[1400px] items-center gap-2.5 overflow-x-auto px-5 py-3 sm:px-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeSection === tab.id;
                const suitColor =
                  tab.suit === '♦' || tab.suit === '♥'
                    ? active
                      ? 'text-[#E63946]'
                      : 'text-[#FFC93C]'
                    : active
                      ? 'text-[#0B0D0C]'
                      : 'text-[#4ADE80]';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'stats' && !stats) setStatsLoading(true);
                      setActiveSection(tab.id);
                    }}
                    className={`neo-btn inline-flex h-11 shrink-0 items-center gap-2 rounded-[2px] px-4 text-[15px] font-bold ${
                      active
                        ? 'bg-[#FFC93C] text-[#0B0D0C]'
                        : 'bg-[#FFF8E7] text-[#0B0D0C] hover:bg-[#FFE8A3]'
                    }`}
                  >
                    <span className={`text-sm leading-none ${suitColor}`} aria-hidden="true">
                      {tab.suit}
                    </span>
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main */}
      <main className="relative z-10 mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="casino-table-layer rounded-[6px] p-5 sm:p-8">
          {/* STUDENTS */}
        {activeSection === 'students' && (
          <div className="space-y-6">
            {/* Section Header + Actions */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#FFF8E7] drop-shadow-[2px_2px_0_#0B0D0C] sm:text-4xl">
                  Students
                </h2>
                <p className="mt-1 text-[15px] font-medium text-[#FFF8E7]/90">
                  Check rows to deal and dispatch event tickets individually or in bulk.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExcelButtonClick}
                  disabled={uploadingExcel}
                  className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFF8E7] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#F5EBD1]"
                >
                  {uploadingExcel ? <Loader size={15} /> : <FiUpload className="h-4 w-4" />}
                  {uploadingExcel ? 'Uploading...' : 'Upload Excel'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateStudent(true)}
                  className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFC93C] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#FFD666]"
                >
                  <FiPlus className="h-4 w-4 stroke-[3]" />
                  Add Student
                </button>
              </div>
            </div>

            {/* Playing-Card KPI Deck */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="neo-tile relative overflow-hidden rounded-[2px] bg-[#FFC93C] px-6 py-5 text-[#0B0D0C]">
                <span
                  className="pointer-events-none absolute top-3 right-4 font-serif text-3xl leading-none font-bold text-[#0B0D0C]/20"
                  aria-hidden="true"
                >
                  ♠
                </span>
                <p className="text-xs font-bold tracking-[0.08em] text-[#0B0D0C]/80 uppercase">
                  Total Students
                </p>
                <p className="mt-1.5 font-mono text-4xl font-bold tabular-nums text-[#0B0D0C]">
                  {studentStats.total.toLocaleString()}
                </p>
              </div>

              <div className="neo-tile relative overflow-hidden rounded-[2px] bg-[#4ADE80] px-6 py-5 text-[#0B0D0C]">
                <span
                  className="pointer-events-none absolute top-3 right-4 font-serif text-3xl leading-none font-bold text-[#0B0D0C]/20"
                  aria-hidden="true"
                >
                  ♣
                </span>
                <p className="text-xs font-bold tracking-[0.08em] text-[#0B0D0C]/80 uppercase">
                  Tickets Sent
                </p>
                <p className="mt-1.5 font-mono text-4xl font-bold tabular-nums text-[#0B0D0C]">
                  {studentStats.sent.toLocaleString()}
                </p>
              </div>

              <div className="neo-tile relative overflow-hidden rounded-[2px] bg-[#FFF8E7] px-6 py-5 text-[#0B0D0C]">
                <span
                  className="pointer-events-none absolute top-3 right-4 font-serif text-3xl leading-none font-bold text-[#E63946]/35"
                  aria-hidden="true"
                >
                  ♥
                </span>
                <p className="text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
                  Pending Tickets
                </p>
                <div className="mt-1.5 flex items-baseline gap-3">
                  <p className="font-mono text-4xl font-bold tabular-nums text-[#E63946]">
                    {studentStats.pending.toLocaleString()}
                  </p>
                  {studentStats.failed > 0 && (
                    <span className="rounded-[2px] border-2 border-[#0B0D0C] bg-[#E63946] px-2 py-0.5 font-mono text-[11px] font-bold text-[#FFF8E7]">
                      {studentStats.failed} FAILED
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Live Ticket Dispatch Progress Bar */}
            {studentStats.total > 0 && (
              <div className="neo-card-sm rounded-[2px] bg-[#FFF8E7] px-5 py-3.5">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-[0.08em] text-[#0B0D0C] uppercase">
                      Dispatch Progress
                    </span>
                    {studentStats.processing > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0B0D0C]">
                        <Loader size={10} />
                        {studentStats.processing} SENDING
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums text-[#0B0D0C]">
                    {sentPct}% ({studentStats.sent}/{studentStats.total})
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-[2px] border-2 border-[#0B0D0C] bg-[#141816]">
                  <div
                    className={`progress-stripes h-full border-r-2 border-[#0B0D0C] transition-[width] duration-300 ${
                      studentStats.processing > 0 ? 'progress-stripes-active' : ''
                    }`}
                    style={{ width: `${sentPct}%` }}
                  />
                </div>
              </div>
            )}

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
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#FFF8E7] drop-shadow-[2px_2px_0_#0B0D0C] sm:text-4xl">
                  Admins
                </h2>
                <p className="mt-1 text-[15px] font-medium text-[#FFF8E7]/90">
                  Teacher, HOD, and super admin portal accounts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAdmin(true)}
                className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFC93C] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#FFD666]"
              >
                <FiPlus className="h-4 w-4 stroke-[3]" />
                Create Admin
              </button>
            </div>

            <AdminTable refreshKey={adminRefreshKey} onNotify={showToast} />
          </div>
        )}

        {/* APP ADMINS (Super Admin only) */}
        {activeSection === 'appAdmins' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#FFF8E7] drop-shadow-[2px_2px_0_#0B0D0C] sm:text-4xl">
                  App Admins
                </h2>
                <p className="mt-1 text-[15px] font-medium text-[#FFF8E7]/90">
                  Mobile QR scanner app accounts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAppAdmin(true)}
                className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFC93C] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#FFD666]"
              >
                <FiPlus className="h-4 w-4 stroke-[3]" />
                Create App Admin
              </button>
            </div>

            <AppAdminTable refreshKey={appAdminRefreshKey} onNotify={showToast} />
          </div>
        )}

        {/* STATS / OVERVIEW (Super Admin only) */}
        {activeSection === 'stats' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#FFF8E7] drop-shadow-[2px_2px_0_#0B0D0C] sm:text-4xl">
                  Stats / Overview
                </h2>
                <p className="mt-1 text-[15px] font-medium text-[#FFF8E7]/90">
                  Live ticketing and gate check-in counts.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchOverviewStats}
                disabled={statsLoading}
                className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFF8E7] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#FFC93C]"
              >
                <FiRefreshCw className={`h-4 w-4 ${statsLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {statsLoading ? (
              <div className="neo-card flex justify-center rounded-[2px] bg-[#FFF8E7] py-20">
                <Loader size={26} color="#0B0D0C" />
              </div>
            ) : statsError ? (
              <div className="neo-card rounded-[2px] bg-[#E63946] px-6 py-4 text-[15px] font-bold text-[#FFF8E7]">
                {statsError}
              </div>
            ) : stats ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="neo-tile relative rounded-[2px] bg-[#FFC93C] px-6 py-5">
                    <span className="pointer-events-none absolute top-3 right-4 font-serif text-3xl font-bold text-[#0B0D0C]/20" aria-hidden="true">♠</span>
                    <p className="text-xs font-bold tracking-[0.08em] text-[#0B0D0C]/80 uppercase">
                      Total Students
                    </p>
                    <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[#0B0D0C]">
                      {stats.totalStudents?.toLocaleString() ?? '0'}
                    </p>
                  </div>

                  <div className="neo-tile relative rounded-[2px] bg-[#4ADE80] px-6 py-5">
                    <span className="pointer-events-none absolute top-3 right-4 font-serif text-3xl font-bold text-[#0B0D0C]/20" aria-hidden="true">♣</span>
                    <p className="text-xs font-bold tracking-[0.08em] text-[#0B0D0C]/80 uppercase">
                      Passes Sent
                    </p>
                    <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[#0B0D0C]">
                      {stats.passesSent?.toLocaleString() ?? '0'}
                    </p>
                  </div>

                  <div className="neo-tile relative rounded-[2px] bg-[#E63946] px-6 py-5 text-[#FFF8E7]">
                    <span className="pointer-events-none absolute top-3 right-4 font-serif text-3xl font-bold text-[#FFF8E7]/25" aria-hidden="true">♥</span>
                    <p className="text-xs font-bold tracking-[0.08em] text-[#FFF8E7]/90 uppercase">
                      Unpaid / Pending
                    </p>
                    <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[#FFF8E7]">
                      {stats.unpaid?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="neo-tile rounded-[2px] bg-[#FFF8E7] px-6 py-5">
                    <p className="text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
                      Tickets Scanned
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#0B0D0C]">
                      {stats.totalTicketsScanned?.toLocaleString() ?? '0'}
                    </p>
                  </div>

                  <div className="neo-tile rounded-[2px] bg-[#FFF8E7] px-6 py-5">
                    <p className="text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
                      Yet To Enter
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#0B0D0C]">
                      {stats.yetToEnter?.toLocaleString() ?? '0'}
                    </p>
                  </div>

                  <div className="neo-tile rounded-[2px] bg-[#FFF8E7] px-6 py-5">
                    <p className="text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
                      Entry Rate
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#0B0D0C]">
                      {stats.entryRate ?? 0}%
                    </p>
                    <div className="mt-3 h-3 w-full overflow-hidden rounded-[2px] border-2 border-[#0B0D0C] bg-[#141816]">
                      <div
                        className="progress-stripes h-full"
                        style={{ width: `${Math.min(100, Number(stats.entryRate) || 0)}%` }}
                      />
                    </div>
                  </div>

                  <div className="neo-tile rounded-[2px] bg-[#FFF8E7] px-6 py-5">
                    <p className="text-xs font-bold tracking-[0.08em] text-[#37413C] uppercase">
                      Active Scanners
                    </p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span
                        className={`h-3.5 w-3.5 rounded-full border-2 border-[#0B0D0C] ${
                          (stats.activeScanners ?? 0) > 0
                            ? 'bg-[#22C55E]'
                            : 'bg-[#E63946]'
                        }`}
                        aria-hidden="true"
                      />
                      <p className="font-mono text-3xl font-bold tabular-nums text-[#0B0D0C]">
                        {stats.activeScanners ?? 0}/{stats.totalScanners ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
        </div>
      </main>

      {/* Neobrutalist Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`animate-toast-pop neo-card-sm fixed right-5 bottom-5 z-50 flex max-w-md items-start gap-3 rounded-[2px] px-4 py-3 text-sm font-bold ${
            toast.type === 'error'
              ? 'bg-[#E63946] text-[#FFF8E7]'
              : toast.type === 'warn'
                ? 'bg-[#FFC93C] text-[#0B0D0C]'
                : 'bg-[#4ADE80] text-[#0B0D0C]'
          }`}
        >
          {toast.type === 'error' || toast.type === 'warn' ? (
            <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-80 transition-opacity hover:opacity-100"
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
