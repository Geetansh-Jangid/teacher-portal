import { Navigate } from 'react-router-dom';

function Home() {
  const token = localStorage.getItem('token');
  return <Navigate to={token ? '/dashboard' : '/login'} replace />;
}

export default Home;
