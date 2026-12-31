import { useEffect, useState } from 'react';
import { FiSmartphone, FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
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
      <div className="neo-card flex items-center justify-center rounded-[4px] bg-[#FFF8E7] py-20">
        <Loader size={24} color="#0B0D0C" />
      </div>
    );
  }

  return (
    <section className="neo-card overflow-hidden rounded-[4px] bg-[#FFF8E7]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b-[3px] border-[#0B0D0C] bg-[#141816] text-[13px] font-bold tracking-[0.07em] text-[#FFF8E7] uppercase">
              <th className="px-6 py-4">Name</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4 text-center">Status</th>
              <th className="px-5 py-4">Created</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {appAdmins.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[4px] border-[2.5px] border-[#0B0D0C] bg-[#4ADE80] text-[#0B0D0C] shadow-[4px_4px_0_#0B0D0C]">
                      <FiSmartphone className="h-6 w-6 stroke-[2.5]" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#0B0D0C]">
                      No App Admins Found
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-[#37413C]">
                      Use Create App Admin to add a mobile QR scanner account.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              appAdmins.map((appAdmin) => (
                <tr
                  key={appAdmin._id}
                  className="border-b-2 border-[#0B0D0C]/15 transition-colors hover:bg-[#FFF0C2]"
                >
                  <td className="px-6 py-4 font-bold text-[#0B0D0C]">{appAdmin.name}</td>
                  <td className="px-5 py-4 font-medium text-[#37413C]">{appAdmin.email}</td>
                  <td className="px-5 py-4 text-center">
                    {appAdmin.isLoggedIn ? (
                      <span className="inline-flex items-center gap-1.5 rounded-[2px] border-2 border-[#0B0D0C] bg-[#4ADE80] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                        <span className="h-2 w-2 rounded-full border border-[#0B0D0C] bg-[#0B0D0C]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex rounded-[2px] border-2 border-[#0B0D0C] bg-[#F5EBD1] px-2.5 py-1 font-mono text-xs font-bold text-[#37413C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                        Offline
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-sm font-medium text-[#37413C] tabular-nums">
                    {appAdmin.createdAt
                      ? new Date(appAdmin.createdAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(appAdmin._id)}
                      title="Delete app admin"
                      aria-label={`Delete ${appAdmin.name}`}
                      className="neo-btn-sm inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#FFF8E7] text-[#0B0D0C] hover:bg-[#E63946] hover:text-[#FFF8E7]"
                    >
                      <FiTrash2 className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {appAdmins.length > 0 && (
        <div className="flex items-center justify-between border-t-[2.5px] border-[#0B0D0C] bg-[#F5EBD1] px-6 py-3 font-mono text-xs font-bold tracking-[0.06em] text-[#37413C] uppercase tabular-nums">
          <span>
            ♣ {appAdmins.length} {appAdmins.length === 1 ? 'account' : 'accounts'}
          </span>
          <span>Scanner Directory</span>
        </div>
      )}
    </section>
  );
}

export default AppAdminTable;
