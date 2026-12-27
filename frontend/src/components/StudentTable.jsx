import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiCheck,
  FiMail,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiUsers,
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
      <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2C303A] bg-[#121318] px-2.5 py-1 font-mono text-xs font-medium text-[#F8F9FA]">
        <Loader size={11} color="#E5B84B" />
        Sending
      </span>
    );
  }

  if (state === 'sent') {
    return (
      <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-1 font-mono text-xs font-medium text-[#10B981]">
        <FiCheck className="h-3.5 w-3.5" />
        Sent
      </span>
    );
  }

  if (state === 'failed') {
    return (
      <span className="inline-flex items-center rounded-[2px] border border-[#D92B4B]/50 bg-[#D92B4B]/15 px-2.5 py-1 font-mono text-xs font-medium text-[#F8F9FA]">
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-[2px] border border-[#2C303A] bg-[#121318] px-2.5 py-1 font-mono text-xs font-medium text-[#B0B6C3]">
      Pending
    </span>
  );
}

function StudentTable({
  refreshKey = 0,
  onStatsChange,
  onAddStudent,
  onUploadExcel,
  uploadingExcel = false,
}) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkSending, setBulkSending] = useState(false);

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
    fetchStudents();
  }, [fetchStudents, refreshKey]);

  useEffect(() => {
    if (!onStatsChange) return;
    const total = students.length;
    const sent = students.filter((s) => getTicketState(s) === 'sent').length;
    const pending = total - sent;
    onStatsChange({ total, sent, pending });
  }, [students, onStatsChange]);

  useEffect(() => {
    const processing = students.some(
      (s) => s.ticketStatus === 'QUEUED' || s.ticketStatus === 'PROCESSING'
    );
    if (!processing) return undefined;

    const interval = setInterval(() => {
      fetchStudents();
    }, 1500);

    return () => clearInterval(interval);
  }, [students, fetchStudents]);

  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const validIds = new Set(students.map((s) => s._id));
      const next = new Set([...prev].filter((id) => validIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [students]);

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
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someVisibleSelected =
    visibleIds.some((id) => selectedIds.has(id)) && !allVisibleSelected;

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
    } catch (error) {
      console.error('Delete failed:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Failed to delete student');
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
    } catch (error) {
      console.error('Ticket error:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Ticket action failed');
      fetchStudents();
    }
  };

  const handleBulkSendTickets = async () => {
    const targets = students.filter((s) => selectedIds.has(s._id));
    if (targets.length === 0 || bulkSending) return;

    setBulkSending(true);
    try {
      for (const student of targets) {
        await sendTicketForStudent(student);
      }
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Bulk ticket error:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Some tickets failed to queue');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#181A20] py-20">
        <Loader size={24} color="#E5B84B" />
      </div>
    );
  }

  return (
    <section className="rounded-[2px] border border-[#2C303A] bg-[#181A20]">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-[#2C303A] px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full flex-1 lg:max-w-md">
          <label
            htmlFor="student-search"
            className="mb-1.5 block text-[13px] font-medium text-[#B0B6C3]"
          >
            Search
          </label>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#B0B6C3]" />
            <input
              id="student-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, phone, branch, year"
              className="h-11 w-full rounded-[2px] border border-[#353A47] bg-[#121318] pr-4 pl-10 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/70 outline-none focus:border-[#E5B84B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="filter-branch"
              className="mb-1.5 block text-[13px] font-medium text-[#B0B6C3]"
            >
              Branch
            </label>
            <select
              id="filter-branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-11 min-w-[130px] rounded-[2px] border border-[#353A47] bg-[#121318] px-3.5 text-[15px] text-[#F8F9FA] outline-none focus:border-[#E5B84B]"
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
              className="mb-1.5 block text-[13px] font-medium text-[#B0B6C3]"
            >
              Year
            </label>
            <select
              id="filter-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="h-11 min-w-[130px] rounded-[2px] border border-[#353A47] bg-[#121318] px-3.5 text-[15px] text-[#F8F9FA] outline-none focus:border-[#E5B84B]"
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
              className="mb-1.5 block text-[13px] font-medium text-[#B0B6C3]"
            >
              Ticket Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 min-w-[140px] rounded-[2px] border border-[#353A47] bg-[#121318] px-3.5 text-[15px] text-[#F8F9FA] outline-none focus:border-[#E5B84B]"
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
              className="inline-flex h-11 items-center gap-1.5 rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-sm font-medium text-[#B0B6C3] transition-colors hover:text-[#F8F9FA]"
            >
              <FiX className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Contextual Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C303A] bg-[#1F222A] px-5 py-3">
          <p className="text-[15px] font-medium text-[#F8F9FA]">
            <span className="font-mono font-bold tabular-nums">{selectedIds.size}</span> selected — Send Tickets
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              disabled={bulkSending}
              className="h-10 rounded-[2px] border border-[#2C303A] bg-[#181A20] px-4 text-sm font-medium text-[#B0B6C3] transition-colors hover:text-[#F8F9FA] disabled:opacity-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleBulkSendTickets}
              disabled={bulkSending}
              className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-5 text-sm font-bold text-[#111216] transition-colors hover:bg-[#F0C75E] disabled:opacity-60"
            >
              {bulkSending ? <Loader size={13} color="#111216" /> : <FiMail className="h-4 w-4" />}
              {bulkSending ? 'Sending...' : `Send Tickets (${selectedIds.size})`}
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-[#2C303A] bg-[#121318] text-[13px] font-semibold tracking-[0.04em] text-[#B0B6C3] uppercase">
              <th className="w-14 px-5 py-3.5 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all visible students"
                  checked={allVisibleSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someVisibleSelected;
                  }}
                  onChange={toggleSelectAll}
                  className="dark-checkbox"
                />
              </th>
              <th className="px-4 py-3.5">Name</th>
              <th className="px-4 py-3.5">Email</th>
              <th className="px-4 py-3.5">Phone Number</th>
              <th className="px-4 py-3.5">Branch</th>
              <th className="px-4 py-3.5">Year</th>
              <th className="px-4 py-3.5 text-center">Ticket</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#2C303A]">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3]">
                      <FiUsers className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#F8F9FA]">
                      {students.length === 0 ? 'No students yet' : 'No matching students'}
                    </h3>
                    <p className="mt-1.5 text-[15px] text-[#B0B6C3]">
                      {students.length === 0
                        ? 'Upload an Excel sheet or add a student to start issuing tickets.'
                        : 'Clear active filters or change your search query.'}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      {onUploadExcel && (
                        <button
                          type="button"
                          onClick={onUploadExcel}
                          disabled={uploadingExcel}
                          className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#2C303A] bg-[#121318] px-5 text-[15px] font-medium text-[#F8F9FA] transition-colors hover:border-[#4B5263] hover:bg-[#1F222A] disabled:opacity-50"
                        >
                          <FiUpload className="h-4 w-4" />
                          Upload Excel
                        </button>
                      )}
                      {onAddStudent && (
                        <button
                          type="button"
                          onClick={onAddStudent}
                          className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-5 text-[15px] font-bold text-[#111216] transition-colors hover:bg-[#F0C75E]"
                        >
                          <FiPlus className="h-4 w-4" />
                          Add Student
                        </button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = selectedIds.has(student._id);
                const state = getTicketState(student);
                const isProcessing = state === 'processing';

                return (
                  <tr
                    key={student._id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[#1F222A]' : 'hover:bg-[#1F222A]'
                    }`}
                  >
                    <td className="px-5 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${student.name}`}
                        checked={isSelected}
                        onChange={() => toggleRow(student._id)}
                        className="dark-checkbox"
                      />
                    </td>
                    <td className="px-4 py-4 font-medium text-[#F8F9FA]">
                      {student.name}
                    </td>
                    <td className="px-4 py-4 text-[#B0B6C3]">{student.email}</td>
                    <td className="px-4 py-4 font-mono text-sm tabular-nums text-[#F8F9FA]">
                      {student.studentId}
                    </td>
                    <td className="px-4 py-4 text-[#B0B6C3]">{student.branch}</td>
                    <td className="px-4 py-4 font-mono text-sm tabular-nums text-[#B0B6C3]">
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
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3] transition-colors hover:border-[#E5B84B] hover:text-[#E5B84B] disabled:opacity-40"
                        >
                          <FiMail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student._id)}
                          title="Delete student"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3] transition-colors hover:border-[#D92B4B] hover:text-[#D92B4B]"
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
        <div className="flex items-center justify-between border-t border-[#2C303A] px-5 py-3 font-mono text-xs tabular-nums text-[#B0B6C3]">
          <span>
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>
      )}
    </section>
  );
}

export default StudentTable;
