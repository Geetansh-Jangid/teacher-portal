import { useState } from 'react';
import { FiAlertCircle, FiX } from 'react-icons/fi';
import apiClient from '../api/client';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D0C]/75 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-lg overflow-hidden rounded-[4px] border-[3px] border-[#0B0D0C] bg-[#FFF8E7] shadow-[8px_8px_0_#0B0D0C]">
        <div className="casino-stripe h-2.5 w-full border-b-[3px] border-[#0B0D0C]" />
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between border-b-[2.5px] border-[#0B0D0C] pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B0D0C]">Add Student</h2>
              <p className="mt-1 text-sm font-medium text-[#37413C]">
                Register a student record for event ticketing.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="neo-btn-sm flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#F5EBD1] text-[#0B0D0C] hover:bg-[#FFC93C]"
            >
              <FiX className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Student full name"
                className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium placeholder:text-[#6B726E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase">
                Phone Number
              </label>
              <input
                type="text"
                name="studentId"
                value={formData.studentId}
                onChange={handleChange}
                required
                placeholder="10-digit phone number"
                className="neo-input h-12 w-full rounded-[2px] px-4 font-mono text-[15px] font-medium tabular-nums placeholder:text-[#6B726E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="student@college.edu"
                className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium placeholder:text-[#6B726E]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase">
                  Branch
                </label>
                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  required
                  className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium"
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
                <label className="mb-1.5 block text-sm font-bold tracking-[0.04em] text-[#0B0D0C] uppercase">
                  Year
                </label>
                <select
                  name="Year"
                  value={formData.Year}
                  onChange={handleChange}
                  required
                  className="neo-input h-12 w-full rounded-[2px] px-4 text-[15px] font-medium"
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
                className="flex items-start gap-2.5 rounded-[2px] border-[2.5px] border-[#0B0D0C] bg-[#E63946] px-4 py-3 text-sm font-bold text-[#FFF8E7] shadow-[3px_3px_0_#0B0D0C]"
              >
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5]" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="neo-btn h-11 rounded-[2px] bg-[#F5EBD1] px-5 text-sm font-bold text-[#0B0D0C] uppercase hover:bg-[#FFF8E7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="neo-btn inline-flex h-11 items-center gap-2 rounded-[2px] bg-[#FFC93C] px-6 text-sm font-extrabold text-[#0B0D0C] uppercase hover:bg-[#FFD666]"
              >
                {loading && <Loader size={14} color="#0B0D0C" />}
                {loading ? 'Adding...' : 'Add Student'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateStudent;
