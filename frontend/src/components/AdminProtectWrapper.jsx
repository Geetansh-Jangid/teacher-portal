import React, { useContext, useEffect, useState } from 'react';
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
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <Loader size={20} />
      </div>
    );
  }

  return <>{children}</>;
}
