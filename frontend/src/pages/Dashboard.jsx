import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBarChart2,
  FiLogOut,
  FiPlus,
  FiShield,
  FiSmartphone,
  FiUpload,
  FiUsers,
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
    rawName.length > 0 && rawName.toLowerCase() !== roleLabel.toLowerCase() && rawName.toLowerCase() !== (admin?.role || '').toLowerCase();

  const [activeSection, setActiveSection] = useState('students');
  const [studentStats, setStudentStats] = useState({ total: 0, sent: 0, pending: 0 });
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
    if (activeSection === 'stats' && isSuperAdmin) {
      fetchOverviewStats();
    }
  }, [activeSection, isSuperAdmin, fetchOverviewStats]);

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
      alert(
        `Excel uploaded successfully!\n\n` +
          `Total rows: ${summary?.totalRows ?? 0}\n` +
          `Inserted: ${summary?.inserted ?? 0}\n` +
          `Skipped: ${summary?.skipped ?? 0}\n` +
          `Duplicates: ${summary?.duplicateSkipped ?? 0}`
      );

      setStudentRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Excel upload failed:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Excel upload failed');
    } finally {
      setUploadingExcel(false);
    }
  };

  const handleStudentCreated = () => {
    setShowCreateStudent(false);
    setStudentRefreshKey((prev) => prev + 1);
  };

  const handleAdminCreated = () => {
    setShowCreateAdmin(false);
    setAdminRefreshKey((prev) => prev + 1);
  };

  const handleAppAdminCreated = () => {
    setShowCreateAppAdmin(false);
    setAppAdminRefreshKey((prev) => prev + 1);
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
        { id: 'students', label: 'Students', icon: FiUsers },
        { id: 'admins', label: 'Admins', icon: FiShield },
        { id: 'appAdmins', label: 'App Admins', icon: FiSmartphone },
        { id: 'stats', label: 'Stats / Overview', icon: FiBarChart2 },
      ]
    : [{ id: 'students', label: 'Students', icon: FiUsers }];

  return (
    <div className="min-h-screen bg-[#111216] text-[#F8F9FA]">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleExcelUpload}
        className="hidden"
      />

      {/* Header */}
      <header className="border-b border-[#2C303A] bg-[#181A20]">
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-6 px-8 py-4">
          <div className="flex items-baseline gap-3.5">
            <h1 className="text-lg font-bold tracking-[-0.02em] text-[#F8F9FA]">
              SDC Ticketing Portal
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2.5 sm:flex">
              {showSeparateName ? (
                <>
                  <span className="text-[15px] font-medium text-[#F8F9FA]">
                    {rawName}
                  </span>
                  <span className="rounded-[2px] border border-[#2C303A] bg-[#111216] px-2.5 py-1 font-mono text-xs font-medium text-[#B0B6C3]">
                    {roleLabel}
                  </span>
                </>
              ) : (
                <span className="rounded-[2px] border border-[#2C303A] bg-[#111216] px-2.5 py-1 text-sm font-medium text-[#F8F9FA]">
                  {roleLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#2C303A] bg-[#111216] px-4 text-sm font-medium text-[#F8F9FA] transition-colors hover:border-[#4B5263] hover:bg-[#1F222A] disabled:opacity-50"
            >
              <FiLogOut className="h-4 w-4 text-[#B0B6C3]" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Super Admin only) */}
        {isSuperAdmin && (
          <nav className="border-t border-[#2C303A] bg-[#111216]">
            <div className="mx-auto flex w-full max-w-[1400px] items-center gap-2 overflow-x-auto px-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`inline-flex h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-[15px] font-medium transition-colors ${
                      active
                        ? 'border-[#E5B84B] text-[#F8F9FA]'
                        : 'border-transparent text-[#B0B6C3] hover:text-[#F8F9FA]'
                    }`}
                  >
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
      <main className="mx-auto w-full max-w-[1400px] px-8 py-8">
        {/* STUDENTS */}
        {activeSection === 'students' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
                  Students
                </h2>
                <p className="mt-1 text-[15px] text-[#B0B6C3]">
                  Select rows with checkboxes to send or resend tickets.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleExcelButtonClick}
                  disabled={uploadingExcel}
                  className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#2C303A] bg-[#181A20] px-5 text-[15px] font-medium text-[#F8F9FA] transition-colors hover:border-[#4B5263] hover:bg-[#1F222A] disabled:opacity-50"
                >
                  {uploadingExcel ? <Loader size={14} /> : <FiUpload className="h-4 w-4" />}
                  {uploadingExcel ? 'Uploading...' : 'Upload Excel'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateStudent(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-5 text-[15px] font-bold text-[#111216] transition-colors hover:bg-[#F0C75E]"
                >
                  <FiPlus className="h-4 w-4" />
                  Add Student
                </button>
              </div>
            </div>

            {/* Single Horizontal KPI Strip */}
            <div className="grid grid-cols-1 divide-y divide-[#2C303A] rounded-[2px] border border-[#2C303A] bg-[#181A20] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-6 py-4">
                <p className="text-sm font-medium text-[#B0B6C3]">
                  Total Students
                </p>
                <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                  {studentStats.total.toLocaleString()}
                </p>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm font-medium text-[#B0B6C3]">
                  Tickets Sent
                </p>
                <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                  {studentStats.sent.toLocaleString()}
                </p>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm font-medium text-[#B0B6C3]">
                  Pending Tickets
                </p>
                <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                  {studentStats.pending.toLocaleString()}
                </p>
              </div>
            </div>

            <StudentTable
              refreshKey={studentRefreshKey}
              onStatsChange={handleStatsChange}
              onAddStudent={() => setShowCreateStudent(true)}
              onUploadExcel={handleExcelButtonClick}
              uploadingExcel={uploadingExcel}
            />
          </div>
        )}

        {/* ADMINS (Super Admin only) */}
        {activeSection === 'admins' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
                  Admins
                </h2>
                <p className="mt-1 text-[15px] text-[#B0B6C3]">
                  Teacher, HOD, and super admin portal accounts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAdmin(true)}
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-5 text-[15px] font-bold text-[#111216] transition-colors hover:bg-[#F0C75E]"
              >
                <FiPlus className="h-4 w-4" />
                Create Admin
              </button>
            </div>

            <AdminTable refreshKey={adminRefreshKey} />
          </div>
        )}

        {/* APP ADMINS (Super Admin only) */}
        {activeSection === 'appAdmins' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
                  App Admins
                </h2>
                <p className="mt-1 text-[15px] text-[#B0B6C3]">
                  Mobile scanner app accounts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateAppAdmin(true)}
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-5 text-[15px] font-bold text-[#111216] transition-colors hover:bg-[#F0C75E]"
              >
                <FiPlus className="h-4 w-4" />
                Create App Admin
              </button>
            </div>

            <AppAdminTable refreshKey={appAdminRefreshKey} />
          </div>
        )}

        {/* STATS / OVERVIEW (Super Admin only) */}
        {activeSection === 'stats' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
                  Stats / Overview
                </h2>
                <p className="mt-1 text-[15px] text-[#B0B6C3]">
                  Live ticketing and gate check-in counts.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchOverviewStats}
                disabled={statsLoading}
                className="inline-flex h-11 items-center rounded-[2px] border border-[#2C303A] bg-[#181A20] px-5 text-[15px] font-medium text-[#F8F9FA] transition-colors hover:bg-[#1F222A] disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            {statsLoading ? (
              <div className="flex justify-center rounded-[2px] border border-[#2C303A] bg-[#181A20] py-20">
                <Loader size={24} />
              </div>
            ) : statsError ? (
              <div className="rounded-[2px] border border-[#2C303A] bg-[#181A20] px-5 py-4 text-[15px] text-[#F8F9FA]">
                {statsError}
              </div>
            ) : stats ? (
              <div className="divide-y divide-[#2C303A] rounded-[2px] border border-[#2C303A] bg-[#181A20]">
                <div className="grid grid-cols-1 divide-y divide-[#2C303A] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Total Students
                    </p>
                    <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.totalStudents?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Passes Sent
                    </p>
                    <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.passesSent?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Unpaid / Pending
                    </p>
                    <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.unpaid?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 divide-y divide-[#2C303A] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Tickets Scanned
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.totalTicketsScanned?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Yet To Enter
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.yetToEnter?.toLocaleString() ?? '0'}
                    </p>
                  </div>
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Entry Rate
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.entryRate ?? 0}%
                    </p>
                  </div>
                  <div className="px-6 py-5">
                    <p className="text-sm font-medium text-[#B0B6C3]">
                      Active Scanners
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#F8F9FA]">
                      {stats.activeScanners ?? 0}/{stats.totalScanners ?? 0}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>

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
