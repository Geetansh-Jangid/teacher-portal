import { useEffect, useState } from 'react';
import { FiShield, FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
import Loader from './Loader';

function AdminTable({ refreshKey = 0, onNotify }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAdmins = async () => {
      try {
        const response = await apiClient.get('/getAdmins');
        if (active) setAdmins(response.data?.admins || []);
      } catch (error) {
        console.error('Failed to fetch admins:', error.response?.data || error.message);
        if (active && onNotify) {
          onNotify(error.response?.data?.msg || 'Failed to fetch admins', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAdmins();
    return () => {
      active = false;
    };
  }, [refreshKey, onNotify]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this admin account?')) return;

    try {
      await apiClient.delete('/deleteAdmin', { data: { id } });
      setAdmins((prev) => prev.filter((admin) => admin._id !== id));
      if (onNotify) onNotify('Admin account removed.', 'warn');
    } catch (error) {
      console.error('Delete admin failed:', error.response?.data || error.message);
      if (onNotify) onNotify(error.response?.data?.msg || 'Failed to delete admin', 'error');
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
        <table className="w-full min-w-[680px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b-[3px] border-[#0B0D0C] bg-[#141816] text-[13px] font-bold tracking-[0.07em] text-[#FFF8E7] uppercase">
              <th className="px-6 py-4">Name</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {admins.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-20 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[4px] border-[2.5px] border-[#0B0D0C] bg-[#FFC93C] text-[#0B0D0C] shadow-[4px_4px_0_#0B0D0C]">
                      <FiShield className="h-6 w-6 stroke-[2.5]" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#0B0D0C]">No Admins Found</h3>
                    <p className="mt-1.5 text-sm font-medium text-[#37413C]">
                      Use Create Admin to add a faculty or organizer account.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              admins.map((admin) => (
                <tr
                  key={admin._id}
                  className="border-b-2 border-[#0B0D0C]/15 transition-colors hover:bg-[#FFF0C2]"
                >
                  <td className="px-6 py-4 font-bold text-[#0B0D0C]">{admin.name}</td>
                  <td className="px-5 py-4 font-medium text-[#37413C]">{admin.email}</td>
                  <td className="px-5 py-4">
                    {admin.role === 'superadmin' ? (
                      <span className="inline-flex rounded-[2px] border-2 border-[#0B0D0C] bg-[#FFC93C] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                        Super Admin
                      </span>
                    ) : (
                      <span className="inline-flex rounded-[2px] border-2 border-[#0B0D0C] bg-[#F5EBD1] px-2.5 py-1 font-mono text-xs font-bold text-[#0B0D0C] uppercase shadow-[2px_2px_0_#0B0D0C]">
                        Admin
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {admin.role === 'superadmin' ? (
                      <span className="font-mono text-xs font-bold tracking-[0.06em] text-[#37413C] uppercase">
                        Protected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(admin._id)}
                        title="Delete admin"
                        aria-label={`Delete ${admin.name}`}
                        className="neo-btn-sm inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#FFF8E7] text-[#0B0D0C] hover:bg-[#E63946] hover:text-[#FFF8E7]"
                      >
                        <FiTrash2 className="h-4 w-4 stroke-[2.5]" />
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
        <div className="flex items-center justify-between border-t-[2.5px] border-[#0B0D0C] bg-[#F5EBD1] px-6 py-3 font-mono text-xs font-bold tracking-[0.06em] text-[#37413C] uppercase tabular-nums">
          <span>
            ♦ {admins.length} {admins.length === 1 ? 'account' : 'accounts'}
          </span>
          <span>Admin Directory</span>
        </div>
      )}
    </section>
  );
}

export default AdminTable;
