import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { adminDataContext } from '../context/AdminContext';
import Loader from './Loader';

export default function AdminProtectWrapper({ children }) {
  const token = localStorage.getItem('token');
  const navigate = useNavigate();
  const { setAdmin } = useContext(adminDataContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    apiClient
      .get('/adminProfile')
      .then((response) => {
        if (response.status === 200) {
          setAdmin(response.data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login');
      });
  }, [token, navigate, setAdmin]);

  if (isLoading) {
    return (
      <div className="casino-felt-bg flex min-h-screen items-center justify-center p-4">
        <div className="neo-card flex items-center gap-3 rounded-[4px] bg-[#FFF8E7] px-6 py-4 text-[15px] font-bold text-[#0B0D0C]">
          <Loader size={18} color="#0B0D0C" />
          <span>Dealing your table...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
