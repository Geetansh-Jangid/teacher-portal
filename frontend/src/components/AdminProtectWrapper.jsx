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
      <div className="obsidian-canvas flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-[#F3EFE6]">
        <img
          src="/logo-f.png"
          alt="Student Council"
          decoding="async"
          className="h-16 w-auto object-contain opacity-95"
        />
        <div className="flex items-center gap-2.5 rounded-full bg-white/[0.04] border border-[rgba(214,186,124,0.14)] px-4 py-2 text-[13px] text-[#8FA399]">
          <Loader size={15} color="#C9A96E" />
          <span>Loading portal...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
