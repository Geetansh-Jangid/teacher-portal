import { useEffect, useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import apiClient from '../api/client';
import { updateReveal } from '../utils/revealPointer';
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
      <div
        onPointerMove={updateReveal}
        className="glass-panel flex items-center justify-center gap-2.5 rounded-none py-20 text-[13.5px] text-[#8FA399]"
      >
        <Loader size={18} color="#C9A96E" />
        <span>Loading admins...</span>
      </div>
    );
  }

  return (
    <section
      onPointerMove={updateReveal}
      className="glass-panel overflow-hidden rounded-none"
    >
      <div className="relative z-[1] overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[rgba(214,186,124,0.08)] bg-white/[0.02] text-[12px] font-medium text-[#7A9085]">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[rgba(214,186,124,0.07)]">
            {admins.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-16 text-center">
                  <h3 className="text-[16px] font-semibold text-[#F3EFE6]">
                    No admins found
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#8FA399]">
                    Use Create Admin to add a faculty or organizer account.
                  </p>
                </td>
              </tr>
            ) : (
              admins.map((admin) => (
                <tr
                  key={admin._id}
                  className="transition-colors hover:bg-[#152922]/80"
                >
                  <td className="px-5 py-4 text-[14.5px] font-medium text-[#F3EFE6]">
                    {admin.name}
                  </td>
                  <td className="px-5 py-4 text-[13.5px] text-[#8FA399]">
                    {admin.email}
                  </td>
                  <td className="px-5 py-4">
                    {admin.role === 'superadmin' ? (
                      <span className="inline-flex rounded-none bg-[rgba(201,169,110,0.14)] px-2.5 py-0.5 text-[12px] font-medium text-[#C9A96E]">
                        Super Admin
                      </span>
                    ) : (
                      <span className="inline-flex rounded-none bg-white/[0.05] px-2.5 py-0.5 text-[12px] font-medium text-[#C5D2CB]">
                        Admin
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {admin.role === 'superadmin' ? (
                      <span className="text-[12.5px] text-[#5E746A]">
                        Protected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(admin._id)}
                        title="Delete admin"
                        aria-label={`Delete ${admin.name}`}
                        className="cursor-pointer rounded-none p-2 text-[#8FA399] transition-colors hover:bg-[rgba(248,113,113,0.10)] hover:text-[#F87171]"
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
        <div className="relative z-[1] border-t border-[rgba(214,186,124,0.08)] px-5 py-3 text-[12.5px] text-[#5E746A] tabular-nums">
          {admins.length} {admins.length === 1 ? 'account' : 'accounts'}
        </div>
      )}
    </section>
  );
}

export default AdminTable;
