import React, { useEffect,useState } from "react";
import {  FaTh, FaCalendarAlt, FaUser,FaArchive , FaBell, FaCog, FaSignOutAlt, FaTable,FaTasks,FaClipboardList } from "react-icons/fa";
import '../styles/Sidebar.css';
import { Link } from "react-router-dom"; // Assure-toi d'importer Link
import { useNavigate } from "react-router-dom"; // Hook pour la redirection

const Sidebar = () => {
const [department, setDepartment] = useState(
  localStorage.getItem("department") || ""
);
  const [activeItem, setActiveItem] = useState("Dashboard");
  const navigate = useNavigate(); // Initialisation de la navigation
  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    const department = localStorage.getItem("department"); // Stocké après connexion
    setDepartment(department);
  }, []);
  const baseMenuItems = [
    { name: "Dashboard", icon: <FaTh />, path: "/dashboard" },
    { name: "Employés", icon: <FaUser />, path: "/employe" },
    { name: "Tableau d'astreinte", icon: <FaClipboardList />, path: "/astreinteTable" },
    { name: "Archive", icon: <FaArchive />, path: "/archive" },
  ];
  
  if (department === "pompier") {
    baseMenuItems.push({
      name: "Tâches pompier",
      icon: <FaTasks />,
      path: "/tasks",
    });
  }
  
  const menuItems = baseMenuItems;

  
  const handleMenuClick = (item) => {
    if (item.restricted && department !== "pompier") {
      alert("Accès refusé : Vous devez être pompier pour accéder à cette section !");
    } else {
      setActiveItem(item.name);
      navigate(item.path);
    }
  };
  const openModal = () => {
    setShowModal(true); // On ouvre le modal
  };

  const closeModal = () => {
    setShowModal(false);  // On ferme le modal
  };
  return (
    <div className="sidebar" style={{ width: "250px" }}>
      
      <div className="logo-oaca">
      <img   
      className="logo-image"        
       src="https://www.oaca.nat.tn/o/landrick-theme/images/logo-dark.png"
        alt="Logo"
         />
            
          
      </div>

      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <div
            key={item.name}
            to={item.path}
            style={{ textDecoration: "none" }} 
          >
            <div
              className={`sidebar-item ${activeItem === item.name ? "active" : ""}`}
              tabIndex="0"
              role="button"
              aria-label={item.name}
              onClick={() => handleMenuClick(item)}
            >
              <div className="sidebar-item-content">
                <span className="sidebar-item-icon">{item.icon}</span>
                <span className="sidebar-item-name">{item.name}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sidebar-menu" style={{ marginTop: "auto" }}>
        <div
          //className="sidebar-item"
          tabIndex="0"
          role="button"
          aria-label="Logout"
          //onClick={() => navigate("/")}
           onClick={() => openModal()}
          className="justification-button"
        >
          <FaSignOutAlt />
        </div>
      </div>

      {showModal && (
       <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <p className="font-bold mb-8">Vous êtes sûr de vouloir vous déconnecter ?</p>
          <button className="logout-button" onClick={() => navigate("/")}>
            Se déconnecter
          </button>
        </div>
      </div>
     
      )}
    </div>
    
  );
  
};


export default Sidebar;




