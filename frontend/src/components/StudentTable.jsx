import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiCheck,
  FiMail,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
} from 'react-icons/fi';
import apiClient from '../api/client';
import Loader from './Loader';

function getTicketState(student) {
  if (student.ticketStatus === 'QUEUED' || student.ticketStatus === 'PROCESSING') {
    return 'processing';
  }
  if (student.ticketStatus === 'FAILED') {
    return 'failed';
  }
  if (student.isPaid || student.ticketStatus === 'SENT') {
    return 'sent';
  }
  return 'pending';
}

function TicketBadge({ student }) {
  const state = getTicketState(student);

  if (state === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] shadow-[2px_2px_0_#0B0D0C]">
        <Loader size={11} color="#0B0D0C" />
        SENDING
      </span>
    );
  }

  if (state === 'sent') {
    return (
      <span className="inline-flex items-center gap-1 rounded-[2px] border-2 border-[#0B0D0C] bg-[#4ADE80] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] shadow-[2px_2px_0_#0B0D0C]">
        <FiCheck className="h-3.5 w-3.5 stroke-[3]" />
        SENT
      </span>
    );
  }

  if (state === 'failed') {
    return (
      <span className="inline-flex items-center rounded-[2px] border-2 border-[#0B0D0C] bg-[#E63946] px-2.5 py-1 font-mono text-xs font-bold text-[#FFF8E7] shadow-[2px_2px_0_#0B0D0C]">
        FAILED
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-[2px] border-2 border-[#0B0D0C] bg-[#F5EBD1] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] shadow-[2px_2px_0_#0B0D0C]">
      PENDING
    </span>
  );
}

function StudentTable({
  refreshKey = 0,
  onStatsChange,
  onAddStudent,
  onUploadExcel,
  uploadingExcel = false,
  onNotify,
}) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkSending, setBulkSending] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (onNotify) onNotify(msg, type);
    },
    [onNotify]
  );

  const fetchStudents = useCallback(async () => {
    try {
      const response = await apiClient.get('/getStudents');
      setStudents(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch students:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/getStudents')
      .then((response) => {
        if (active) setStudents(response.data?.data || []);
      })
      .catch((error) => {
        console.error('Failed to fetch students:', error.response?.data || error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const counts = useMemo(() => {
    let sent = 0;
    let failed = 0;
    let processing = 0;
    for (const s of students) {
      const st = getTicketState(s);
      if (st === 'sent') sent += 1;
      else if (st === 'failed') failed += 1;
      else if (st === 'processing') processing += 1;
    }
    const pending = students.length - sent;
    return { total: students.length, sent, pending, failed, processing };
  }, [students]);

  useEffect(() => {
    if (!onStatsChange) return;
    onStatsChange(counts);
  }, [counts, onStatsChange]);

  useEffect(() => {
    if (counts.processing === 0) return undefined;

    const interval = setInterval(() => {
      fetchStudents();
    }, 1500);

    return () => clearInterval(interval);
  }, [counts.processing, fetchStudents]);

  const validSelectedIds = useMemo(() => {
    if (selectedIds.size === 0) return selectedIds;
    const validIds = new Set(students.map((s) => s._id));
    const next = new Set([...selectedIds].filter((id) => validIds.has(id)));
    return next.size === selectedIds.size ? selectedIds : next;
  }, [students, selectedIds]);

  const branchOptions = useMemo(() => {
    const unique = new Set(students.map((s) => s.branch).filter(Boolean));
    return [...unique].sort();
  }, [students]);

  const yearOptions = useMemo(() => {
    const unique = new Set(
      students.map((s) => s.Year).filter((y) => y !== undefined && y !== null && y !== '')
    );
    return [...unique].sort((a, b) => Number(a) - Number(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      if (query) {
        const haystack = [
          student.name,
          student.email,
          student.studentId,
          student.branch,
          student.Year !== undefined ? String(student.Year) : '',
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      if (branchFilter !== 'all' && student.branch !== branchFilter) return false;
      if (yearFilter !== 'all' && String(student.Year) !== yearFilter) return false;
      if (statusFilter !== 'all' && getTicketState(student) !== statusFilter) return false;

      return true;
    });
  }, [students, search, branchFilter, yearFilter, statusFilter]);

  const visibleIds = filteredStudents.map((s) => s._id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => validSelectedIds.has(id));
  const someVisibleSelected =
    visibleIds.some((id) => validSelectedIds.has(id)) && !allVisibleSelected;

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student record?')) return;

    try {
      await apiClient.delete('/deleteStudent', { data: { id } });
      setStudents((prev) => prev.filter((student) => student._id !== id));
      notify('Student record deleted.', 'warn');
    } catch (error) {
      console.error('Delete failed:', error.response?.data || error.message);
      notify(error.response?.data?.msg || 'Failed to delete student', 'error');
    }
  };

  const sendTicketForStudent = async (student) => {
    if (student.ticketStatus === 'QUEUED' || student.ticketStatus === 'PROCESSING') {
      return;
    }

    if (!student.isPaid) {
      setStudents((prev) =>
        prev.map((s) =>
          s._id === student._id ? { ...s, ticketStatus: 'QUEUED' } : s
        )
      );
    }

    const response = await apiClient.patch('/send-ticket', { id: student._id });

    if (response.data?.isPaid === true) {
      setStudents((prev) =>
        prev.map((s) =>
          s._id === student._id
            ? { ...s, isPaid: true, ticketStatus: response.data.ticketStatus || s.ticketStatus }
            : s
        )
      );
    } else if (
      response.data?.isPaid === false &&
      response.data?.ticketStatus !== 'QUEUED'
    ) {
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, isPaid: false } : s))
      );
    }
  };

  const handleSingleTicket = async (student) => {
    try {
      await sendTicketForStudent(student);
      notify(`Ticket action sent for ${student.name}.`, 'success');
    } catch (error) {
      console.error('Ticket error:', error.response?.data || error.message);
      notify(error.response?.data?.msg || 'Ticket action failed', 'error');
      fetchStudents();
    }
  };

  const handleBulkSendTickets = async () => {
    const targets = students.filter((s) => validSelectedIds.has(s._id));
    if (targets.length === 0 || bulkSending) return;

    setBulkSending(true);
    try {
      for (const student of targets) {
        await sendTicketForStudent(student);
      }
      setSelectedIds(new Set());
      notify(`Queued tickets for ${targets.length} student${targets.length === 1 ? '' : 's'}.`, 'success');
    } catch (error) {
      console.error('Bulk ticket error:', error.response?.data || error.message);
      notify(error.response?.data?.msg || 'Some tickets failed to queue', 'error');
      fetchStudents();
    } finally {
      setBulkSending(false);
    }
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    branchFilter !== 'all' ||
    yearFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setBranchFilter('all');
    setYearFilter('all');
    setStatusFilter('all');
  };

  const statusPills = [
    { id: 'all', label: 'All', count: counts.total, activeBg: 'bg-[#0B0D0C] text-[#FFF8E7]' },
    { id: 'sent', label: 'Sent', count: counts.sent, activeBg: 'bg-[#4ADE80] text-[#0B0D0C]' },
    {
      id: 'pending',
      label: 'Pending',
      count: students.filter((s) => getTicketState(s) === 'pending').length,
      activeBg: 'bg-[#FFC93C] text-[#0B0D0C]',
    },
    { id: 'failed', label: 'Failed', count: counts.failed, activeBg: 'bg-[#E63946] text-[#FFF8E7]' },
  ];

  if (loading) {
    return (
      <div className="neo-card flex items-center justify-center rounded-[2px] bg-[#FFF8E7] py-20">
        <Loader size={28} color="#0B0D0C" />
      </div>
    );
  }

  return (
    <section className="neo-card overflow-hidden rounded-[2px] bg-[#FFF8E7]">
      {/* Filter Bar */}
      <div className="space-y-4 border-b-[3px] border-[#0B0D0C] bg-[#F5EBD1] px-5 py-4">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full flex-1 lg:max-w-md">
            <label
              htmlFor="student-search"
              className="mb-1.5 block text-xs font-bold tracking-[0.06em] text-[#0B0D0C] uppercase"
            >
              Search Roster
            </label>
            <div className="relative">
              <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#0B0D0C]" />
              <input
                id="student-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, phone, branch, year"
                className="neo-input h-11 w-full rounded-[2px] pr-4 pl-10 text-[15px] font-medium placeholder-[#37413C]/65"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="filter-branch"
                className="mb-1.5 block text-xs font-bold tracking-[0.06em] text-[#0B0D0C] uppercase"
              >
                Branch
              </label>
              <select
                id="filter-branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="neo-input h-11 min-w-[130px] rounded-[2px] px-3.5 text-[15px] font-medium"
              >
                <option value="all">All</option>
                {branchOptions.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-year"
                className="mb-1.5 block text-xs font-bold tracking-[0.06em] text-[#0B0D0C] uppercase"
              >
                Year
              </label>
              <select
                id="filter-year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="neo-input h-11 min-w-[130px] rounded-[2px] px-3.5 text-[15px] font-medium"
              >
                <option value="all">All</option>
                {yearOptions.map((year) => (
                  <option key={year} value={String(year)}>
                    Year {year}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="mb-1.5 block text-xs font-bold tracking-[0.06em] text-[#0B0D0C] uppercase"
              >
                Ticket Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="neo-input h-11 min-w-[140px] rounded-[2px] px-3.5 text-[15px] font-medium"
              >
                <option value="all">All</option>
                <option value="sent">Sent</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="neo-btn-sm inline-flex h-11 items-center gap-1.5 rounded-[2px] bg-[#E63946] px-4 text-sm font-bold text-[#FFF8E7] hover:bg-[#C1121F]"
              >
                <FiX className="h-4 w-4" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Interactive Status Quick-Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {statusPills.map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`neo-btn-sm inline-flex h-9 items-center gap-2 rounded-[2px] px-3 text-xs font-bold uppercase ${
                  active ? pill.activeBg : 'bg-[#FFF8E7] text-[#0B0D0C] hover:bg-[#FFE8A3]'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`rounded-[2px] border border-[#0B0D0C]/40 px-1.5 py-0.5 font-mono text-[11px] tabular-nums leading-none ${
                    active ? 'bg-black/15' : 'bg-[#F5EBD1]'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Bulk Action Bar */}
      {validSelectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#0B0D0C] bg-[#FFC93C] px-5 py-3.5">
          <p className="text-[15px] font-bold text-[#0B0D0C]">
            <span className="rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFF8E7] px-2 py-0.5 font-mono font-bold tabular-nums">
              {validSelectedIds.size}
            </span>{' '}
            selected — Send Tickets
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              disabled={bulkSending}
              className="neo-btn-sm h-10 rounded-[2px] bg-[#FFF8E7] px-4 text-sm font-bold text-[#0B0D0C] hover:bg-[#F5EBD1]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleBulkSendTickets}
              disabled={bulkSending}
              className="neo-btn-sm inline-flex h-10 items-center gap-2 rounded-[2px] bg-[#0B0D0C] px-5 text-sm font-bold text-[#FFC93C] hover:bg-[#1E2421]"
            >
              {bulkSending ? <Loader size={14} color="#FFC93C" /> : <FiMail className="h-4 w-4" />}
              {bulkSending ? 'Sending...' : `Send Tickets (${validSelectedIds.size})`}
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b-[3px] border-[#0B0D0C] bg-[#141816] text-[13px] font-bold tracking-[0.06em] text-[#FFF8E7] uppercase">
              <th className="w-14 px-5 py-4 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all visible students"
                  checked={allVisibleSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someVisibleSelected;
                  }}
                  onChange={toggleSelectAll}
                  className="casino-checkbox"
                />
              </th>
              <th className="px-4 py-4">Name</th>
              <th className="px-4 py-4">Email</th>
              <th className="px-4 py-4">Phone Number</th>
              <th className="px-4 py-4">Branch</th>
              <th className="px-4 py-4">Year</th>
              <th className="px-4 py-4 text-center">Ticket</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y-2 divide-[#0B0D0C]/15">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center">
                    <div className="neo-card-sm mb-4 flex h-16 w-16 items-center justify-center rounded-[2px] bg-[#FFC93C] text-3xl font-bold text-[#0B0D0C]">
                      ♠
                    </div>
                    <h3 className="text-xl font-bold text-[#0B0D0C]">
                      {students.length === 0 ? 'No students on the table yet' : 'No matching students'}
                    </h3>
                    <p className="mt-1.5 text-[15px] text-[#37413C]">
                      {students.length === 0
                        ? 'Upload an Excel spreadsheet or add a student to start issuing tickets.'
                        : 'Clear your active filters or try a different search term.'}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      {onUploadExcel && (
                        <button
                          type="button"
                          onClick={onUploadExcel}
                          disabled={uploadingExcel}
                          className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFF8E7] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#F5EBD1]"
                        >
                          <FiUpload className="h-4 w-4" />
                          Upload Excel
                        </button>
                      )}
                      {onAddStudent && (
                        <button
                          type="button"
                          onClick={onAddStudent}
                          className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFC93C] px-5 text-[15px] font-bold text-[#0B0D0C] hover:bg-[#FFD666]"
                        >
                          <FiPlus className="h-4 w-4 stroke-[3]" />
                          Add Student
                        </button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = validSelectedIds.has(student._id);
                const state = getTicketState(student);
                const isProcessing = state === 'processing';

                return (
                  <tr
                    key={student._id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[#FFE8A3]' : 'hover:bg-[#FFF0C2]'
                    }`}
                  >
                    <td className="px-5 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${student.name}`}
                        checked={isSelected}
                        onChange={() => toggleRow(student._id)}
                        className="casino-checkbox"
                      />
                    </td>
                    <td className="px-4 py-4 font-bold text-[#0B0D0C]">
                      {student.name}
                    </td>
                    <td className="px-4 py-4 text-[#37413C]">{student.email}</td>
                    <td className="px-4 py-4 font-mono text-sm font-medium tabular-nums text-[#0B0D0C]">
                      {student.studentId}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs font-bold text-[#0B0D0C]">
                        {student.branch}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono text-sm font-bold tabular-nums text-[#0B0D0C]">
                      {student.Year}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <TicketBadge student={student} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleSingleTicket(student)}
                          disabled={isProcessing}
                          title={state === 'sent' ? 'Resend / toggle ticket' : 'Send ticket'}
                          className="neo-btn-sm inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#FFC93C] text-[#0B0D0C] hover:bg-[#FFD666]"
                        >
                          <FiMail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student._id)}
                          title="Delete student"
                          className="neo-btn-sm inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#FFF8E7] text-[#0B0D0C] hover:bg-[#E63946] hover:text-[#FFF8E7]"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredStudents.length > 0 && (
        <div className="flex items-center justify-between border-t-[3px] border-[#0B0D0C] bg-[#F5EBD1] px-5 py-3 font-mono text-xs font-bold tabular-nums text-[#0B0D0C]">
          <span>
            SHOWING {filteredStudents.length} OF {students.length} STUDENTS
          </span>
          <span aria-hidden="true" className="tracking-widest">
            ♠ <span className="text-[#E63946]">♥</span> ♦ ♣
          </span>
        </div>
      )}
    </section>
  );
}

export default StudentTable;
