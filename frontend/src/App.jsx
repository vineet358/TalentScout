import './App.css';
import { Routes, Route, useLocation } from "react-router-dom";
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/signup';
import Admin from './pages/admin';
import Onboarding from './pages/Onboarding';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
function App() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const hideNavbar = ["/login", "/signup", "/register", "/admin", "/onboarding","/dashboard"].includes(path);

  return (
    <div>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </div>
  );
}

export default App;