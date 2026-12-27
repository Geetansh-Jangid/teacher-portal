import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import apiClient from '../api/client';
import Loader from './Loader';

function CreateAdmin({ onClose, onAdminCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin',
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
      const response = await apiClient.post('/createAdmin', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });

      if (onAdminCreated) {
        onAdminCreated(response.data?.admin);
      }
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.msg ||
          'Failed to create admin'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[2px] border border-[#2C303A] bg-[#181A20] p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between border-b border-[#2C303A] pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#F8F9FA]">
              Create Admin
            </h2>
            <p className="mt-1 text-sm text-[#B0B6C3]">
              Create a new faculty or HOD portal account.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-[2px] p-1 text-[#B0B6C3] transition-colors hover:text-[#F8F9FA]"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#B0B6C3]">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={50}
              placeholder="Admin name"
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/60 outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#B0B6C3]">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="admin@example.com"
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/60 outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#B0B6C3]">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] placeholder-[#B0B6C3]/60 outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#B0B6C3]">
              Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              className="h-12 w-full rounded-[2px] border border-[#353A47] bg-[#121318] px-4 text-[15px] text-[#F8F9FA] outline-none focus:border-[#E5B84B] focus:ring-1 focus:ring-[#E5B84B]"
            >
              <option value="admin">Admin</option>
              <option value="superadmin">Super Admin</option>
            </select>
          </div>

          {error && (
            <div className="rounded-[2px] border border-[#D92B4B]/50 bg-[#D92B4B]/15 px-4 py-3 text-sm text-[#F8F9FA]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-12 rounded-[2px] border border-[#2C303A] bg-[#121318] px-6 text-[15px] font-medium text-[#B0B6C3] transition-colors hover:text-[#F8F9FA] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-[#E5B84B] bg-[#E5B84B] px-6 text-[15px] font-semibold text-[#111216] transition-colors hover:bg-[#F0C75E] disabled:opacity-60"
            >
              {loading && <Loader size={15} color="#111216" />}
              {loading ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateAdmin;
