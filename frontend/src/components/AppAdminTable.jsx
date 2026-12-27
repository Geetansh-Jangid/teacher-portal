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
      <div className="flex items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#181A20] py-20">
        <Loader size={24} color="#E5B84B" />
      </div>
    );
  }

  return (
    <section className="rounded-[2px] border border-[#2C303A] bg-[#181A20]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-[#2C303A] bg-[#121318] text-[13px] font-semibold tracking-[0.04em] text-[#B0B6C3] uppercase">
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5 text-center">Status</th>
              <th className="px-5 py-3.5">Created</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#2C303A]">
            {appAdmins.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3]">
                      <FiSmartphone className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#F8F9FA]">
                      No app admins found
                    </h3>
                    <p className="mt-1 text-[15px] text-[#B0B6C3]">
                      Use Create App Admin to add a mobile scanner account.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              appAdmins.map((appAdmin) => (
                <tr key={appAdmin._id} className="transition-colors hover:bg-[#1F222A]">
                  <td className="px-5 py-4 font-medium text-[#F8F9FA]">
                    {appAdmin.name}
                  </td>
                  <td className="px-5 py-4 text-[#B0B6C3]">{appAdmin.email}</td>
                  <td className="px-5 py-4 text-center">
                    {appAdmin.isLoggedIn ? (
                      <span className="inline-flex rounded-[2px] border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-1 font-mono text-xs font-medium text-[#10B981] uppercase">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex rounded-[2px] border border-[#2C303A] bg-[#121318] px-2.5 py-1 font-mono text-xs font-medium text-[#B0B6C3] uppercase">
                        Offline
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-sm tabular-nums text-[#B0B6C3]">
                    {appAdmin.createdAt
                      ? new Date(appAdmin.createdAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(appAdmin._id)}
                      title="Delete app admin"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2C303A] bg-[#121318] text-[#B0B6C3] transition-colors hover:border-[#D92B4B] hover:text-[#D92B4B]"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {appAdmins.length > 0 && (
        <div className="border-t border-[#2C303A] px-5 py-3 font-mono text-xs tabular-nums text-[#B0B6C3]">
          {appAdmins.length} accounts
        </div>
      )}
    </section>
  );
}

export default AppAdminTable;
