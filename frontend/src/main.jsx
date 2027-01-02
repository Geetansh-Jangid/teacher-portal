import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import AdminContext from './context/AdminContext.jsx';
import { initM3Physics } from './utils/m3Ripple.js';

initM3Physics();

createRoot(document.getElementById('root')).render(
  <AdminContext>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AdminContext>
);
