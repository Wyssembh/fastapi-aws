import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Register from "./components/Register";
import Sidebar from "./components/Sidebar";
import Login from "./components/Form";
import PasswordRenesialization from "./components/PasswordRenesialization";
import Dashboard from "./components/Dashboard";
import Employe from './components/Employe';
import News from './components/News';
import ServiceTable from './components/ServiceTable';
import AstreinteTable from './components/AstreinteTable';
import Profile from './components/Profile'
import Tasks from './components/Tasks'
import Settings from "./components/Settings";
import Employes from "./components/Employe";
import Propos from "./components/Propos";
import Archive from "./components/Archive";
function MainLayout() {
  const location = useLocation(); 

  const showSidebar = !['/', '/Login', '/PasswordRenesialization', '/Register'].includes(location.pathname);
  return (
    <div className="g-light-bg flex w-full text-text-primary text-base leading-relaxed">
      {showSidebar && <Sidebar />} 
      
      <div className={`flex-1 overflow-auto ${showSidebar ? 'ml-[400px]' : ''}`}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/PasswordRenesialization" element={<PasswordRenesialization />} />
          <Route path="/Register" element={<Register />} />
          <Route path="/Dashboard" element={<Dashboard />} />
          <Route path="/employe" element={< Employe/>} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/news" element={<News />} />
          <Route path="/serviceTable" element={<ServiceTable />} />
          <Route path="/astreinteTable" element={<AstreinteTable />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/Employes" element={<Employe />} />
          <Route path="/apropos" element={<Propos />} />
          <Route path="/archive" element={<Archive />} />



        </Routes>
      </div>
    </div>
  );
}


function App() {
  return (
    <Router>
      <MainLayout />
    </Router>
  );
}

export default App;
