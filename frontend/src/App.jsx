import { Route, Routes } from "react-router-dom";
import AdminProtectWrapper from "./components/AdminProtectWrapper";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <AdminProtectWrapper>
            <Dashboard />
          </AdminProtectWrapper>
        }
      />
    </Routes>
  );
}

export default App;
