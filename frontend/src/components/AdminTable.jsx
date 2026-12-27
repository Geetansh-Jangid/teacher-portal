import React, { useEffect, useState } from 'react';
import { FiShield, FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
import Loader from './Loader';

function AdminTable({ refreshKey = 0 }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/getAdmins');
      setAdmins(response.data?.admins || []);
    } catch (error) {
      console.error('Failed to fetch admins:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [refreshKey]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this admin account?')) return;

    try {
      await apiClient.delete('/deleteAdmin', { data: { id } });
      setAdmins((prev) => prev.filter((admin) => admin._id !== id));
    } catch (error) {
      console.error('Delete admin failed:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Failed to delete admin');
    }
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
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-[#2C303A] bg-[#121318] text-[13px] font-semibold tracking-[0.04em] text-[#B0B6C3] uppercase">
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#2C303A]">
            {admins.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3]">
                      <FiShield className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#F8F9FA]">
                      No admins found
                    </h3>
                    <p className="mt-1 text-[15px] text-[#B0B6C3]">
                      Use Create Admin to add a faculty or HOD account.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              admins.map((admin) => (
                <tr key={admin._id} className="transition-colors hover:bg-[#1F222A]">
                  <td className="px-5 py-4 font-medium text-[#F8F9FA]">
                    {admin.name}
                  </td>
                  <td className="px-5 py-4 text-[#B0B6C3]">{admin.email}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-[2px] border px-2.5 py-1 font-mono text-xs font-medium uppercase ${
                        admin.role === 'superadmin'
                          ? 'border-[#E5B84B]/40 bg-[#E5B84B]/10 text-[#E5B84B]'
                          : 'border-[#2C303A] bg-[#121318] text-[#B0B6C3]'
                      }`}
                    >
                      {admin.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {admin.role === 'superadmin' ? (
                      <span className="text-sm font-medium text-[#B0B6C3]">
                        Protected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(admin._id)}
                        title="Delete admin"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3] transition-colors hover:border-[#D92B4B] hover:text-[#D92B4B]"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {admins.length > 0 && (
        <div className="border-t border-[#2C303A] px-5 py-3 font-mono text-xs tabular-nums text-[#B0B6C3]">
          {admins.length} accounts
        </div>
      )}
    </section>
  );
}

export default AdminTable;
