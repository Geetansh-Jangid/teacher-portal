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
      <div className="flex items-center justify-center rounded-[2px] border border-[#222226] bg-[#111113] py-14">
        <Loader size={18} />
      </div>
    );
  }

  return (
    <section className="rounded-[2px] border border-[#222226] bg-[#111113]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#222226] bg-[#09090B] text-[11px] font-medium tracking-[0.08em] text-[#71717A] uppercase">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#222226]">
            {admins.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-xs text-[#71717A]">
                  <div className="flex flex-col items-center gap-2">
                    <FiShield className="h-4 w-4 text-[#71717A]" />
                    <span>No admins found</span>
                  </div>
                </td>
              </tr>
            ) : (
              admins.map((admin) => (
                <tr key={admin._id} className="transition-colors hover:bg-[#16161A]">
                  <td className="px-3 py-2 font-medium text-[#F4F4F5]">{admin.name}</td>
                  <td className="px-3 py-2 text-[#71717A]">{admin.email}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex rounded-[2px] border border-[#222226] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#71717A] uppercase">
                      {admin.role}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    {admin.role === 'superadmin' ? (
                      <span className="text-[11px] text-[#71717A]">Protected</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(admin._id)}
                        title="Delete admin"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#222226] bg-[#09090B] text-[#71717A] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
                      >
                        <FiTrash2 className="h-3 w-3" />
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
        <div className="border-t border-[#222226] px-4 py-2 font-mono text-[11px] tabular-nums text-[#71717A]">
          {admins.length} accounts
        </div>
      )}
    </section>
  );
}

export default AdminTable;
