import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  FiMail,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
} from 'react-icons/fi';
import apiClient from '../api/client';
import { updateReveal } from '../utils/revealPointer';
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
      <span className="inline-flex items-center gap-1.5 rounded-none bg-[rgba(201,169,110,0.14)] px-2.5 py-0.5 text-[12px] font-medium text-[#c9a46f]">
        <Loader size={10} color="#c9a46f" />
        <span>Sending</span>
      </span>
    );
  }

  if (state === 'sent') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-none bg-[rgba(188,203,148,0.10)] px-2.5 py-0.5 text-[12px] font-medium text-[#bccb94]">
        <span className="h-1.5 w-1.5 rounded-none bg-[#bccb94]" aria-hidden="true" />
        <span>Sent</span>
      </span>
    );
  }

  if (state === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-none bg-[rgba(248,113,113,0.10)] px-2.5 py-0.5 text-[12px] font-medium text-[#F87171]">
        <span className="h-1.5 w-1.5 rounded-none bg-[#F87171]" aria-hidden="true" />
        <span>Failed</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-none bg-[rgba(229,181,103,0.10)] px-2.5 py-0.5 text-[12px] font-medium text-[#E5B567]">
      <span className="h-1.5 w-1.5 rounded-none bg-[#E5B567]" aria-hidden="true" />
      <span>Pending</span>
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
  const deferredSearch = useDeferredValue(search);
  const [branchFilter, setBranchFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkSending, setBulkSending] = useState(false);
  const queuedWatchRef = useRef(new Set());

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
    let pendingOnly = 0;
    for (const s of students) {
      const st = getTicketState(s);
      if (st === 'sent') sent += 1;
      else if (st === 'failed') failed += 1;
      else if (st === 'processing') processing += 1;
      else pendingOnly += 1;
    }
    const pending = students.length - sent;
    return { total: students.length, sent, pending, pendingOnly, failed, processing };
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

  useEffect(() => {
    if (queuedWatchRef.current.size === 0) return;

    const byId = new Map(students.map((s) => [s._id, s]));
    const sentNames = [];

    for (const id of [...queuedWatchRef.current]) {
      const s = byId.get(id);
      if (!s) {
        queuedWatchRef.current.delete(id);
        continue;
      }
      if (s.ticketStatus === 'SENT') {
        queuedWatchRef.current.delete(id);
        sentNames.push(s.name);
      } else if (s.ticketStatus === 'FAILED') {
        queuedWatchRef.current.delete(id);
      }
    }

    if (sentNames.length === 1) {
      notify(`Ticket sent to ${sentNames[0]}.`, 'success');
    } else if (sentNames.length > 1) {
      notify(`Tickets sent to ${sentNames.length} students.`, 'success');
    }
  }, [students, notify]);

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
    const query = deferredSearch.trim().toLowerCase();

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
  }, [students, deferredSearch, branchFilter, yearFilter, statusFilter]);

  const visibleIds = useMemo(
    () => filteredStudents.map((s) => s._id),
    [filteredStudents]
  );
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
      return null;
    }

    if (!student.isPaid) {
      setStudents((prev) =>
        prev.map((s) =>
          s._id === student._id ? { ...s, ticketStatus: 'QUEUED' } : s
        )
      );
    }

    const response = await apiClient.patch('/send-ticket', { id: student._id });
    const data = response.data;

    if (data?.ticketStatus === 'QUEUED') {
      queuedWatchRef.current.add(student._id);
    }

    if (data?.isPaid === true) {
      setStudents((prev) =>
        prev.map((s) =>
          s._id === student._id
            ? { ...s, isPaid: true, ticketStatus: data.ticketStatus || s.ticketStatus }
            : s
        )
      );
    } else if (data?.isPaid === false && data?.ticketStatus !== 'QUEUED') {
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, isPaid: false } : s))
      );
    }

    return data;
  };

  const handleSingleTicket = async (student) => {
    try {
      const data = await sendTicketForStudent(student);
      if (data?.isPaid === true && data?.ticketStatus === 'SENT') {
        notify(`Ticket sent to ${student.name}.`, 'success');
      }
    } catch (error) {
      console.error('Ticket error:', error.response?.data || error.message);
      queuedWatchRef.current.delete(student._id);
      fetchStudents();
    }
  };

  const handleBulkSendTickets = async () => {
    const targets = students.filter((s) => validSelectedIds.has(s._id));
    if (targets.length === 0 || bulkSending) return;

    setBulkSending(true);
    let alreadySentCount = 0;
    try {
      for (const student of targets) {
        try {
          const data = await sendTicketForStudent(student);
          if (data?.isPaid === true && data?.ticketStatus === 'SENT') {
            alreadySentCount += 1;
          }
        } catch (error) {
          console.error('Bulk ticket error:', error.response?.data || error.message);
          queuedWatchRef.current.delete(student._id);
        }
      }
      setSelectedIds(new Set());
      if (alreadySentCount === 1) {
        notify('Ticket sent to 1 student.', 'success');
      } else if (alreadySentCount > 1) {
        notify(`Tickets sent to ${alreadySentCount} students.`, 'success');
      }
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
    { id: 'all', label: 'All', count: counts.total },
    { id: 'sent', label: 'Sent', count: counts.sent },
    { id: 'pending', label: 'Pending', count: counts.pendingOnly },
    { id: 'failed', label: 'Failed', count: counts.failed },
  ];

  if (loading) {
    return (
      <div
        onPointerMove={updateReveal}
        className="glass-panel flex items-center justify-center gap-2.5 rounded-none py-20 text-[13.5px] text-[#c0a98b]"
      >
        <Loader size={18} color="#c9a46f" />
        <span>Loading students...</span>
      </div>
    );
  }

  return (
    <section
      onPointerMove={updateReveal}
      className="glass-panel overflow-hidden rounded-none"
    >
      {/* Unified Filter & Search Toolbar */}
      <div className="relative z-[1] flex flex-col gap-2 border-b border-[rgba(214,186,124,0.08)] px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Inline Segmented Status Filter Pills */}
        <div
          role="group"
          aria-label="Filter by ticket status"
          className="flex shrink-0 flex-nowrap items-center gap-0.5 overflow-x-auto rounded-none bg-white/[0.03] p-0.5"
        >
          {statusPills.map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(pill.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none px-2.5 py-1 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#351a14] text-[#f3e8d3] shadow-[0_1px_2px_rgba(0,0,0,0.3)]'
                    : 'text-[#c0a98b] hover:text-[#f3e8d3]'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`text-[11.5px] tabular-nums ${
                    active ? 'text-[#c9a46f]' : 'text-[#93785c]'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Branch & Year Selects */}
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
          <div className="relative min-w-[180px] flex-1 lg:w-[220px] lg:flex-initial">
            <FiSearch className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#93785c]" />
            <input
              id="student-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search students"
              placeholder="Search name, email, phone..."
              className="ql-input h-8 pr-2.5 pl-8 text-[13px]"
            />
          </div>

          <select
            id="filter-branch"
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="ql-input ql-select h-8 w-auto min-w-[112px] pl-2.5 text-[13px]"
          >
            <option value="all">All branches</option>
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>

          <select
            id="filter-year"
            aria-label="Filter by year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="ql-input ql-select h-8 w-auto min-w-[98px] pl-2.5 text-[13px]"
          >
            <option value="all">All years</option>
            {yearOptions.map((year) => (
              <option key={year} value={String(year)}>
                Year {year}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-none px-2 text-[12.5px] font-medium text-[#c0a98b] transition-colors hover:bg-white/[0.05] hover:text-[#f3e8d3]"
            >
              <FiX className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Contextual Bulk Action Bar */}
      {validSelectedIds.size > 0 && (
        <div className="relative z-[1] flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(214,186,124,0.14)] bg-[#351a14]/85 px-4 py-2.5">
          <p className="text-[13px] font-medium text-[#f3e8d3] tabular-nums">
            <span className="text-[#c9a46f]">{validSelectedIds.size}</span> selected
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              disabled={bulkSending}
              className="ql-btn-secondary h-8 px-3 text-[12.5px]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleBulkSendTickets}
              disabled={bulkSending}
              className="ql-btn-primary h-8 px-3.5 text-[12.5px]"
            >
              {bulkSending ? (
                <Loader size={12} color="#1a0c09" />
              ) : (
                <FiMail className="h-3.5 w-3.5" />
              )}
              <span>{bulkSending ? 'Sending...' : 'Issue Selected Passes'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Dark, Breathable Data Table */}
      <div className="relative z-[1] overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[rgba(214,186,124,0.08)] bg-white/[0.02] text-[12px] font-medium text-[#a98f73]">
              <th className="w-11 px-4 py-3 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all visible students"
                  checked={allVisibleSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someVisibleSelected;
                  }}
                  onChange={toggleSelectAll}
                  className="ql-checkbox"
                />
              </th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Branch</th>
              <th className="px-4 py-3 font-medium">Year</th>
              <th className="px-4 py-3 font-medium">Ticket</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[rgba(214,186,124,0.07)]">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-16 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <h3 className="text-[16px] font-semibold text-[#f3e8d3]">
                      {students.length === 0
                        ? 'No students yet'
                        : 'No matching students'}
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[#c0a98b]">
                      {students.length === 0
                        ? 'Upload an Excel file or add a student to begin issuing passes.'
                        : 'Clear your filters or try a different search term.'}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      {onUploadExcel && (
                        <button
                          type="button"
                          onClick={onUploadExcel}
                          disabled={uploadingExcel}
                          className="ql-btn-secondary h-9 px-3.5 text-[13px]"
                        >
                          <FiUpload className="h-3.5 w-3.5 text-[#c0a98b]" />
                          <span>Upload Excel</span>
                        </button>
                      )}
                      {onAddStudent && (
                        <button
                          type="button"
                          onClick={onAddStudent}
                          className="ql-btn-primary h-9 px-3.5 text-[13px]"
                        >
                          <FiPlus className="h-3.5 w-3.5" />
                          <span>Add Student</span>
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
                      isSelected
                        ? 'bg-[#351a14] shadow-[inset_2px_0_0_#c9a46f]'
                        : 'hover:bg-[#351a14]/80'
                    }`}
                  >
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${student.name}`}
                        checked={isSelected}
                        onChange={() => toggleRow(student._id)}
                        className="ql-checkbox"
                      />
                    </td>
                    <td className="px-4 py-4 text-[14.5px] font-medium text-[#f3e8d3]">
                      {student.name}
                    </td>
                    <td className="px-4 py-4 text-[13.5px] text-[#c0a98b]">
                      {student.email}
                    </td>
                    <td className="px-4 py-4 text-[13.5px] text-[#c0a98b] tabular-nums">
                      {student.studentId}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block rounded-none bg-white/[0.04] px-2 py-0.5 text-xs text-[#ddcab0]">
                        {student.branch}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block rounded-none bg-white/[0.04] px-2 py-0.5 text-xs text-[#ddcab0] tabular-nums">
                        {student.Year}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <TicketBadge student={student} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleSingleTicket(student)}
                          disabled={isProcessing}
                          title={state === 'sent' ? 'Resend / toggle ticket' : 'Send ticket'}
                          aria-label={
                            state === 'sent'
                              ? `Resend or toggle ticket for ${student.name}`
                              : `Send ticket to ${student.name}`
                          }
                          className="cursor-pointer rounded-none p-2 text-[#c0a98b] transition-colors hover:bg-white/[0.06] hover:text-[#f3e8d3] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FiMail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student._id)}
                          title="Delete student"
                          aria-label={`Delete ${student.name}`}
                          className="cursor-pointer rounded-none p-2 text-[#c0a98b] transition-colors hover:bg-[rgba(248,113,113,0.10)] hover:text-[#F87171]"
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
        <div className="relative z-[1] border-t border-[rgba(214,186,124,0.08)] px-4 py-3 text-[12.5px] text-[#93785c] tabular-nums">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      )}
    </section>
  );
}

export default StudentTable;
