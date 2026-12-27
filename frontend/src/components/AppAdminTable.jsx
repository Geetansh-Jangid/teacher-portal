import React, { useEffect, useState } from 'react';
import { FiSmartphone, FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
import Loader from './Loader';

function AppAdminTable({ refreshKey = 0 }) {
  const [appAdmins, setAppAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppAdmins = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/getAppAdmins');
      setAppAdmins(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch app admins:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Failed to fetch app admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppAdmins();
  }, [refreshKey]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this app admin account?')) return;

    try {
      await apiClient.delete('/deleteAppAdmin', { data: { id } });
      setAppAdmins((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.error('Delete app admin failed:', error.response?.data || error.message);
      alert(error.response?.data?.msg || 'Failed to delete app admin');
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
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#222226] bg-[#09090B] text-[11px] font-medium tracking-[0.08em] text-[#71717A] uppercase">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2 text-center">Status</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#222226]">
            {appAdmins.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-xs text-[#71717A]">
                  <div className="flex flex-col items-center gap-2">
                    <FiSmartphone className="h-4 w-4 text-[#71717A]" />
                    <span>No app admins found</span>
                  </div>
                </td>
              </tr>
            ) : (
              appAdmins.map((appAdmin) => (
                <tr key={appAdmin._id} className="transition-colors hover:bg-[#16161A]">
                  <td className="px-3 py-2 font-medium text-[#F4F4F5]">{appAdmin.name}</td>
                  <td className="px-3 py-2 text-[#71717A]">{appAdmin.email}</td>
                  <td className="px-3 py-2 text-center">
                    {appAdmin.isLoggedIn ? (
                      <span className="inline-flex rounded-[2px] border border-[#10B981]/30 bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#10B981] uppercase">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex rounded-[2px] border border-[#222226] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#71717A] uppercase">
                        Offline
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs tabular-nums text-[#71717A]">
                    {appAdmin.createdAt
                      ? new Date(appAdmin.createdAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(appAdmin._id)}
                      title="Delete app admin"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#222226] bg-[#09090B] text-[#71717A] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
                    >
                      <FiTrash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {appAdmins.length > 0 && (
        <div className="border-t border-[#222226] px-4 py-2 font-mono text-[11px] tabular-nums text-[#71717A]">
          {appAdmins.length} accounts
        </div>
      )}
    </section>
  );
}

export default AppAdminTable;
