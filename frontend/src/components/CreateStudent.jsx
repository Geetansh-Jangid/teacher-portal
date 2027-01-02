import { useEffect, useState } from 'react';
import { FiAlertCircle, FiX } from 'react-icons/fi';
import apiClient from '../api/client';
import { updateReveal } from '../utils/revealPointer';
import Loader from './Loader';

function CreateStudent({ onClose, onStudentCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    email: '',
    branch: '',
    Year: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loading, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/createStudent', {
        name: formData.name.trim(),
        studentId: formData.studentId.trim(),
        email: formData.email.trim(),
        branch: formData.branch,
        Year: Number(formData.Year),
      });

      if (onStudentCreated) {
        onStudentCreated(response.data?.student);
      }
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.msg ||
          'Failed to create student'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#100705]/80 p-4 md:backdrop-blur-[4px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-student-title"
        onPointerMove={updateReveal}
        className="animate-modal-enter glass-panel w-full max-w-[460px] overflow-hidden rounded-none shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
      >
        <div className="relative z-[1] flex items-start justify-between gap-4 border-b border-[rgba(214,186,124,0.08)] px-6 py-5">
          <div>
            <h2
              id="create-student-title"
              className="font-serif text-[24px] leading-tight font-semibold text-[#f3e8d3]"
            >
              Add Student
            </h2>
            <p className="mt-1 text-[13px] text-[#c0a98b]">
              Register a student record for event ticketing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="shrink-0 cursor-pointer rounded-none p-1.5 text-[#c0a98b] transition-colors hover:bg-white/[0.06] hover:text-[#f3e8d3] disabled:opacity-50"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative z-[1] space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="student-name"
              className="mb-1.5 block text-[13px] font-medium text-[#ddcab0]"
            >
              Name
            </label>
            <input
              id="student-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Student full name"
              className="ql-input h-10 px-3.5"
            />
          </div>

          <div>
            <label
              htmlFor="student-phone"
              className="mb-1.5 block text-[13px] font-medium text-[#ddcab0]"
            >
              Phone Number
            </label>
            <input
              id="student-phone"
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="10-digit phone number"
              className="ql-input h-10 px-3.5 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="student-email"
              className="mb-1.5 block text-[13px] font-medium text-[#ddcab0]"
            >
              Email
            </label>
            <input
              id="student-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="student@college.edu"
              className="ql-input h-10 px-3.5"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-branch"
                className="mb-1.5 block text-[13px] font-medium text-[#ddcab0]"
              >
                Branch
              </label>
              <select
                id="student-branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                required
                disabled={loading}
                className="ql-input ql-select h-10 pl-3.5"
              >
                <option value="">Select branch</option>
                <option value="CSE">CSE</option>
                <option value="CSAI">CSAI</option>
                <option value="AIDS">AIDS</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="EE">EE</option>
                <option value="ME">ME</option>
                <option value="CE">CE</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="student-year"
                className="mb-1.5 block text-[13px] font-medium text-[#ddcab0]"
              >
                Year
              </label>
              <select
                id="student-year"
                name="Year"
                value={formData.Year}
                onChange={handleChange}
                required
                disabled={loading}
                className="ql-input ql-select h-10 pl-3.5"
              >
                <option value="">Select year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-none border border-[rgba(248,113,113,0.22)] bg-[rgba(248,113,113,0.10)] px-3.5 py-2.5 text-[13px] leading-snug text-[#F87171]"
            >
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[rgba(214,186,124,0.08)] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="ql-btn-secondary h-9.5 px-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="ql-btn-primary h-9.5 px-4"
            >
              {loading && <Loader size={13} color="#1a0c09" />}
              <span>{loading ? 'Adding...' : 'Add Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateStudent;
