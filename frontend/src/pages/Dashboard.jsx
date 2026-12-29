import React, { useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './dashboard.css';
import sdcLogo from '../assets/logo.png';
import { FiSun, FiMoon, FiChevronDown, FiShield } from 'react-icons/fi';
import StudentTable from '../components/StudentTable';
import AdminTable from '../components/AdminTable';
import CreateStudent from '../components/CreateStudent';
import CreateAdmin from '../components/CreateAdmin';
import AppAdminTable from '../components/AppAdminTable';
import CreateAppAdmin from '../components/CreateAppAdmin';
import Loader from '../components/Loader';

import { IoStatsChartSharp } from "react-icons/io5";
import { GrUserAdmin } from "react-icons/gr";
import { RiFileExcel2Fill } from "react-icons/ri";
import { IoPersonAddSharp } from "react-icons/io5";
import { PiStudentBold } from "react-icons/pi";
import { GiCloudRing } from "react-icons/gi";
import { PiApplePodcastsLogoFill } from "react-icons/pi";
import { IoIosCreate } from "react-icons/io";

import { adminDataContext } from '../context/AdminContext';

const API_URL = import.meta.env.VITE_BACKEND_URL;

function Dashboard() {
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const [showCreateAppAdmin, setShowCreateAppAdmin] = useState(false);
  const [appAdminRefreshKey, setAppAdminRefreshKey] = useState(0);

  const { admin } = useContext(adminDataContext);

  const [activeSection, setActiveSection] = useState('students');
  const [theme, setTheme] = useState(
    () => localStorage.getItem('sdc-dashboard-theme') || 'light'
  );
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sdc-dashboard-theme', theme);
  }, [theme]);

  const adminName = admin?.name?.trim() || 'Administrator';

  const adminInitials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const [showCreateStudent, setShowCreateStudent] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);

  const [uploadingExcel, setUploadingExcel] = useState(false);

  const fileInputRef = useRef(null);

  const isSuperAdmin = admin?.role === "superadmin";

  // --------------------------------
  // Excel upload
  // --------------------------------

  const handleExcelButtonClick = () => {
    if (uploadingExcel) return;
    fileInputRef.current?.click();
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];

    // Allows selecting the same file again
    e.target.value = '';

    if (!file) return;

    setUploadingExcel(true);

    try {
      const token = localStorage.getItem('token');

      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(
        `${API_URL}/uploadExcel`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Excel upload response:", response.data);

      const summary = response.data.summary;

      alert(
        `Excel uploaded successfully!\n\n` +
        `Total rows: ${summary?.totalRows ?? 0}\n` +
        `Inserted: ${summary?.inserted ?? 0}\n` +
        `Skipped: ${summary?.skipped ?? 0}\n` +
        `Duplicates: ${summary?.duplicateSkipped ?? 0}`
      );

      window.location.reload();

    } catch (error) {
      console.error(
        "Excel upload failed:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.msg ||
        "Excel upload failed"
      );

    } finally {
      setUploadingExcel(false);
    }
  };

  // --------------------------------
  // Student created
  // --------------------------------

  const handleStudentCreated = () => {
    setShowCreateStudent(false);
    window.location.reload();
  };

  // --------------------------------
  // Admin created
  // --------------------------------

  const handleAdminCreated = () => {
    setShowCreateAdmin(false);
    window.location.reload();
  };

  // --------------------------------
  // App Admin created
  // --------------------------------

  const handleAppAdminCreated = () => {
    setShowCreateAppAdmin(false);
    setAppAdminRefreshKey(prev => prev + 1);
  };

  // --------------------------------
  // Fetch statistics
  // --------------------------------

  const fetchStats = async () => {
  try {
    setStatsLoading(true);

    const token = localStorage.getItem("token");

    const response = await axios.get(
      `${API_URL}/stats`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setStats(response.data.stats);
    setShowStatsModal(true);

  } catch (error) {
    console.error(
      "Failed to fetch stats:",
      error.response?.data || error.message
    );

    alert(
      error.response?.data?.msg ||
      "Failed to fetch statistics"
    );

  } finally {
    setStatsLoading(false);
  }
};


// 👇 YAHAN ADD KARNA HAI

// --------------------------------
// Statistics calculations
// --------------------------------

const scannedCount = Number(stats?.totalTicketsScanned) || 0;
const yetToEnterCount = Number(stats?.yetToEnter) || 0;

const totalTickets = scannedCount + yetToEnterCount;

const scannedPercent = totalTickets > 0
  ? Math.round((scannedCount / totalTickets) * 100)
  : 0;

const activeScanners = Number(stats?.activeScanners) || 0;
const totalScanners = Number(stats?.totalScanners) || 0;

const activeScannerPercent = totalScanners > 0
  ? Math.min((activeScanners / totalScanners) * 100, 100)
  : 0;


// 👇 Iske baad tumhara existing return



  return (
    <div className="dashboard" data-theme={theme}>

      {/* HEADER */}

      <header className="sdc-header">
        <div className="sdc-header__inner">

          <div className="sdc-brand">
            <img
              className="sdc-brand__logo"
              src={sdcLogo}
              alt="Student Council JECRC logo"
            />

            <div className="sdc-brand__copy">
              <span className="sdc-brand__name">
                SDC <span>PORTAL</span>
              </span>

              <span className="sdc-brand__subtitle">
                JECRC Foundation
              </span>
            </div>
          </div>

          <div className="sdc-page-title">
            <span className="sdc-page-title__eyebrow">
              STUDENT COUNCIL
            </span>

            <h1>
              Dashboard<span>.</span>
            </h1>
          </div>

          <div className="sdc-header__tools">

            <button
              type="button"
              className="sdc-theme-toggle"
              onClick={() =>
                setTheme(current =>
                  current === 'light' ? 'dark' : 'light'
                )
              }
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light'
                ? <FiMoon size={18} />
                : <FiSun size={18} />
              }

              <span>
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </span>
            </button>

            <div className="sdc-profile-wrap">

              <button
                type="button"
                className="sdc-profile-trigger"
                onClick={() => setProfileOpen(open => !open)}
                aria-expanded={profileOpen}
                aria-label="Open administrator profile menu"
              >
                <span className="sdc-avatar">
                  {adminInitials || 'AD'}
                </span>

                <span className="sdc-profile-copy">
                  <strong>{adminName}</strong>
                  <small>{admin?.role || 'Admin'}</small>
                </span>

                <FiChevronDown
                  className={`sdc-profile-chevron ${profileOpen ? 'is-open' : ''}`}
                />
              </button>

              {profileOpen && (
                <div className="sdc-profile-menu">

                  <div className="sdc-profile-menu__identity">
                    <span className="sdc-avatar sdc-avatar--menu">
                      {adminInitials || 'AD'}
                    </span>

                    <div>
                      <strong>{adminName}</strong>
                      <small>
                        {admin?.email || 'Signed in administrator'}
                      </small>
                    </div>
                  </div>

                  <div className="sdc-profile-menu__role">
                    <FiShield size={15} />
                    <span className="capitalize">
                      {admin?.role || 'Admin'} access
                    </span>
                  </div>

                </div>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}

      <main className="max-w-7xl mx-auto px- py-8">

        {/* WORKSPACE NAVIGATION */}

        <section
          className="sdc-workspace"
          aria-label="Dashboard workspace"
        >

          <div className="sdc-workspace__top">

            <div className="sdc-section-nav">

              <div className="sdc-section-nav__intro">
                <span className="sdc-section-nav__eyebrow">
                  WORKSPACE
                </span>

                <strong>Manage portal</strong>
              </div>

              <div
                className="sdc-section-nav__tabs"
                role="tablist"
                aria-label="Management sections"
              >

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'students'}
                  onClick={() => setActiveSection('students')}
                  className={`sdc-section-tab ${
                    activeSection === 'students' ? 'is-active' : ''
                  }`}
                >
                  <PiStudentBold size={18} />
                  <span>Students</span>
                </button>

                {isSuperAdmin && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSection === 'admins'}
                    onClick={() => setActiveSection('admins')}
                    className={`sdc-section-tab ${
                      activeSection === 'admins' ? 'is-active' : ''
                    }`}
                  >
                    <GiCloudRing size={18} />
                    <span>Admins</span>
                  </button>
                )}

                {isSuperAdmin && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSection === 'appAdmins'}
                    onClick={() => setActiveSection('appAdmins')}
                    className={`sdc-section-tab ${
                      activeSection === 'appAdmins' ? 'is-active' : ''
                    }`}
                  >
                    <PiApplePodcastsLogoFill size={19} />
                    <span>App Admins</span>
                  </button>
                )}

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={fetchStats}
                    disabled={statsLoading}
                    className="sdc-section-tab sdc-section-tab--stats"
                  >
                    <IoStatsChartSharp size={17} />
                    <span>
                      {statsLoading ? 'Loading…' : 'View Stats'}
                    </span>
                  </button>
                )}

              </div>
            </div>
          </div>

          {/* QUICK ACTIONS */}

          <div className="sdc-quick-actions">

            <div className="sdc-quick-actions__intro">
              <span className="sdc-section-nav__eyebrow">
                QUICK ACTIONS
              </span>

              <strong>Get things done</strong>
            </div>

            <div className="sdc-quick-actions__buttons">

              <button
                type="button"
                onClick={() => setShowCreateStudent(true)}
                className="sdc-action-btn sdc-action-btn--primary"
              >
                <IoPersonAddSharp size={16} />
                <span>Add Student</span>
              </button>

              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => setShowCreateAdmin(true)}
                  className="sdc-action-btn"
                >
                  <GrUserAdmin size={16} />
                  <span>Create Admin</span>
                </button>
              )}

              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => setShowCreateAppAdmin(true)}
                  className="sdc-action-btn"
                >
                  <IoIosCreate size={17} />
                  <span>Create App Admin</span>
                </button>
              )}

              {isSuperAdmin && (
                <>
                  <button
                    type="button"
                    onClick={handleExcelButtonClick}
                    disabled={uploadingExcel}
                    className="sdc-action-btn sdc-action-btn--excel"
                  >
                    {uploadingExcel
                      ? <Loader />
                      : <RiFileExcel2Fill size={17} />
                    }

                    <span>
                      {uploadingExcel ? 'Uploading…' : 'Upload Excel'}
                    </span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelUpload}
                    className="hidden"
                  />
                </>
              )}

            </div>
          </div>

        </section>

        {/* CONTENT */}

        {activeSection === 'students' && (
          <StudentTable />
        )}

        {activeSection === 'admins' && isSuperAdmin && (
          <AdminTable />
        )}

        {activeSection === 'appAdmins' && isSuperAdmin && (
          <AppAdminTable
            refreshKey={appAdminRefreshKey}
          />
        )}

      </main>

      {/* CREATE STUDENT POPUP */}

      {showCreateStudent && (
        <CreateStudent
          onClose={() => setShowCreateStudent(false)}
          onStudentCreated={handleStudentCreated}
        />
      )}

      {/* CREATE ADMIN POPUP */}

      {showCreateAdmin && isSuperAdmin && (
        <CreateAdmin
          onClose={() => setShowCreateAdmin(false)}
          onAdminCreated={handleAdminCreated}
        />
      )}

      {/* CREATE APP ADMIN POPUP */}

      {showCreateAppAdmin && isSuperAdmin && (
        <CreateAppAdmin
          onClose={() => setShowCreateAppAdmin(false)}
          onAppAdminCreated={handleAppAdminCreated}
        />
      )}

      {/* STATISTICS MODAL */}

     {showStatsModal && (
  
    <div className="sdc-stats-overlay fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-6">

    <div className="sdc-stats-modal bg-slate-50 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto">

      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 sm:px-8 py-5 flex items-center justify-between">

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
            SDC Portal / Analytics
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Event Statistics
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Freshers 2026 · Event overview
          </p>
        </div>

        <button
          onClick={() => setShowStatsModal(false)}
          className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-2xl transition"
          aria-label="Close statistics"
        >
          ×
        </button>

      </div>

      <div className="p-5 sm:p-8">

        {statsLoading ? (

          <div className="flex justify-center py-16">
            <Loader />
          </div>

        ) : stats ? (

          <div className="space-y-6">

            {/* TOP KPI CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* TOTAL STUDENTS */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-slate-500">
                    Total Students
                  </p>
                  <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                    👨‍🎓
                  </span>
                </div>

                <h3 className="text-3xl font-bold text-slate-900 mt-4">
                  {(Number(stats.totalStudents) || 0).toLocaleString()}
                </h3>

                <p className="text-xs text-slate-400 mt-2">
                  Total student records
                </p>
              </div>

              {/* PASSES SENT */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-slate-500">
                    Passes Sent
                  </p>
                  <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
                    🎟️
                  </span>
                </div>

                <h3 className="text-3xl font-bold text-slate-900 mt-4">
                  {(Number(stats.passesSent) || 0).toLocaleString()}
                </h3>

                <p className="text-xs text-slate-400 mt-2">
                  Total passes successfully sent
                </p>
              </div>

              {/* UNPAID */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-slate-500">
                    Unpaid
                  </p>
                  <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
                    ₹
                  </span>
                </div>

                <h3 className="text-3xl font-bold text-slate-900 mt-4">
                  {(Number(stats.unpaid) || 0).toLocaleString()}
                </h3>

                <p className="text-xs text-slate-400 mt-2">
                  Pending payment records
                </p>
              </div>

            </div>


            {/* TICKET ANALYTICS */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

              {/* DONUT CHART */}
              <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                <div className="mb-6">
                  <h3 className="text-lg font-bold text-slate-900">
                    Ticket Entry Analytics
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Scanned tickets compared with pending entries
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-around gap-6">

                  <div
                    className="relative w-48 h-48 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: `conic-gradient(#2563eb 0% ${scannedPercent}%, #e2e8f0 ${scannedPercent}% 100%)`
                    }}
                  >

                    <div className="w-32 h-32 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
                      <span className="text-3xl font-bold text-slate-900">
                        {scannedPercent}%
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        Entry rate
                      </span>
                    </div>

                  </div>

                  <div className="space-y-5 w-full sm:w-auto">

                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-blue-600 shrink-0" />

                      <div>
                        <p className="text-sm text-slate-500">
                          Tickets Scanned
                        </p>
                        <p className="text-xl font-bold text-slate-900">
                          {scannedCount.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-slate-200 shrink-0" />

                      <div>
                        <p className="text-sm text-slate-500">
                          Yet To Enter
                        </p>
                        <p className="text-xl font-bold text-slate-900">
                          {yetToEnterCount.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs text-slate-400">
                        Total tickets considered
                      </p>
                      <p className="text-lg font-bold text-slate-800">
                        {totalTickets.toLocaleString()}
                      </p>
                    </div>

                  </div>

                </div>
              </div>


              {/* ENTRY RATE */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                <h3 className="text-lg font-bold text-slate-900">
                  Entry Progress
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Current event attendance
                </p>

                <div className="mt-8">
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-sm text-slate-500">
                      Completion
                    </span>

                    <span className="text-2xl font-bold text-blue-600">
                      {scannedPercent}%
                    </span>
                  </div>

                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-700"
                      style={{ width: `${scannedPercent}%` }}
                    />
                  </div>

                  <div className="flex justify-between mt-3 text-xs text-slate-400">
                    <span>0%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-blue-50 rounded-xl">
                  <p className="text-xs text-blue-600 font-semibold uppercase">
                    Current Entry Status
                  </p>

                  <p className="text-lg font-bold text-blue-900 mt-1">
                    {scannedCount.toLocaleString()} / {totalTickets.toLocaleString()}
                  </p>

                  <p className="text-xs text-blue-700 mt-1">
                    Tickets scanned so far
                  </p>
                </div>

              </div>

            </div>


            {/* SCANNER ANALYTICS */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Scanner Activity
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Active scanners versus total scanners
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900">
                    {activeScanners} / {totalScanners}
                  </p>
                  <p className="text-xs text-slate-500">
                    Active scanners
                  </p>
                </div>

              </div>

              <div className="mt-5 w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                  style={{ width: `${activeScannerPercent}%` }}
                />
              </div>

              <div className="flex justify-between mt-3 text-xs text-slate-400">
                <span>{activeScannerPercent.toFixed(0)}% active</span>
                <span>{totalScanners - activeScanners} inactive</span>
              </div>

            </div>

          </div>

        ) : (

          <div className="text-center py-12 text-slate-500">
            No statistics available.
          </div>

        )}

        {/* FOOTER */}
        <div className="flex justify-end mt-7">
          <button
            onClick={() => setShowStatsModal(false)}
            className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-700 transition"
          >
            Close Dashboard
          </button>
        </div>

      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default Dashboard;