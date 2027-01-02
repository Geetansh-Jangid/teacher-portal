import { useEffect, useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
import { updateReveal } from '../utils/revealPointer';
import Loader from './Loader';

function AppAdminTable({ refreshKey = 0, onNotify }) {
  const [appAdmins, setAppAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAppAdmins = async () => {
      try {
        const response = await apiClient.get('/getAppAdmins');
        if (active) setAppAdmins(response.data?.data || []);
      } catch (error) {
        console.error('Failed to fetch app admins:', error.response?.data || error.message);
        if (active && onNotify) {
          onNotify(error.response?.data?.msg || 'Failed to fetch app admins', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAppAdmins();
    return () => {
      active = false;
    };
  }, [refreshKey, onNotify]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this app admin account?')) return;

    try {
      await apiClient.delete('/deleteAppAdmin', { data: { id } });
      setAppAdmins((prev) => prev.filter((item) => item._id !== id));
      if (onNotify) onNotify('App admin account removed.', 'warn');
    } catch (error) {
      console.error('Delete app admin failed:', error.response?.data || error.message);
      if (onNotify) onNotify(error.response?.data?.msg || 'Failed to delete app admin', 'error');
    }
  };

  if (loading) {
    return (
      <div
        onPointerMove={updateReveal}
        className="glass-panel flex items-center justify-center gap-2.5 rounded-none py-20 text-[13.5px] text-[#c0a98b]"
      >
        <Loader size={18} color="#c9a46f" />
        <span>Loading app admins...</span>
      </div>
    );
  }

  return (
    <section
      onPointerMove={updateReveal}
      className="glass-panel overflow-hidden rounded-none"
    >
      <div className="relative z-[1] overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[rgba(214,186,124,0.08)] bg-white/[0.02] text-[12px] font-medium text-[#a98f73]">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[rgba(214,186,124,0.07)]">
            {appAdmins.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-16 text-center">
                  <h3 className="text-[16px] font-semibold text-[#f3e8d3]">
                    No app admins found
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#c0a98b]">
                    Use Create App Admin to add a mobile QR scanner account.
                  </p>
                </td>
              </tr>
            ) : (
              appAdmins.map((appAdmin) => (
                <tr
                  key={appAdmin._id}
                  className="transition-colors hover:bg-[#351a14]/80"
                >
                  <td className="px-5 py-4 text-[14.5px] font-medium text-[#f3e8d3]">
                    {appAdmin.name}
                  </td>
                  <td className="px-5 py-4 text-[13.5px] text-[#c0a98b]">
                    {appAdmin.email}
                  </td>
                  <td className="px-5 py-4">
                    {appAdmin.isLoggedIn ? (
                      <span className="inline-flex items-center gap-1.5 rounded-none bg-[rgba(188,203,148,0.10)] px-2.5 py-0.5 text-[12px] font-medium text-[#bccb94]">
                        <span className="h-1.5 w-1.5 rounded-none bg-[#bccb94]" aria-hidden="true" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-none bg-white/[0.05] px-2.5 py-0.5 text-[12px] font-medium text-[#c0a98b]">
                        <span className="h-1.5 w-1.5 rounded-none bg-[#93785c]" aria-hidden="true" />
                        <span>Offline</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-[13.5px] text-[#c0a98b] tabular-nums">
                    {appAdmin.createdAt
                      ? new Date(appAdmin.createdAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(appAdmin._id)}
                      title="Delete app admin"
                      aria-label={`Delete ${appAdmin.name}`}
                      className="cursor-pointer rounded-none p-2 text-[#c0a98b] transition-colors hover:bg-[rgba(248,113,113,0.10)] hover:text-[#F87171]"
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
        <div className="relative z-[1] border-t border-[rgba(214,186,124,0.08)] px-5 py-3 text-[12.5px] text-[#93785c] tabular-nums">
          {appAdmins.length} {appAdmins.length === 1 ? 'account' : 'accounts'}
        </div>
      )}
    </section>
  );
}

export default AppAdminTable;
