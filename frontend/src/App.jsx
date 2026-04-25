import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import JobDashboard from './pages/JobDashboard';
import JobDetails from './pages/JobDetails';
import MyWork from './pages/MyWork';
import Community from './pages/Community';
import Profile from './pages/Profile';
import Safety from './pages/Safety';
import Dashboard from './pages/Dashboard';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!token) return null;

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/jobs', label: 'Find Jobs' },
    { to: '/my-work', label: 'My Work' },
    { to: '/community', label: 'Community' },
    { to: '/safety', label: 'Safety' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-1 sm:space-x-6 overflow-x-auto">
            <Link to="/jobs" className="flex items-center px-2 py-2 text-primary font-bold text-xl flex-shrink-0">SheBuilds</Link>
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition flex-shrink-0 ${location.pathname === link.to || (link.to === '/jobs' && location.pathname.startsWith('/jobs/')) ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:text-primary hover:bg-slate-50'}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center space-x-4 flex-shrink-0">
            <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:bg-slate-100 transition">
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center font-bold text-white text-xs">
                {user?.name?.charAt(0) || '?'}
              </div>
              <span className="text-sm font-semibold text-slate-700 hidden sm:inline">{user?.name}</span>
            </Link>
            <button onClick={logout} className="text-xs text-red-500 font-semibold hover:text-red-700 transition">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/jobs" element={<JobDashboard />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/my-work" element={<MyWork />} />
            <Route path="/community" element={<Community />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
