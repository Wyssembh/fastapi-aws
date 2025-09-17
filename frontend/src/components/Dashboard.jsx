import React, { useEffect, useState } from "react";
import "./style.css";

import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  FaTh,
  FaCalendarAlt,
  FaUser,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaTable,
  FaTasks,
  FaClipboardList,
  FaInfoCircle,
} from "react-icons/fa";
//import { useLocation } from "react-router-dom";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { FaUsers, FaClock, FaChartLine } from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BarChart, Bar } from "recharts";

const API_URL = "http://127.0.0.1:8000";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stat, setStat] = useState([]);
  const [stats, setStats] = useState([]);

  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedJustification, setSelectedJustification] = useState(null);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [department, setDepartment] = useState(
    localStorage.getItem("department") || ""
  );
  const [matricule, setMatricule] = useState(
    localStorage.getItem("matricule") || ""
  );

  const CircleStat = ({ value }) => {
    return (
      <div class="donut-chart">
        <p className="chart-value">Congés en cours</p>
        <svg
          class="donut-chart-svg"
          viewBox="0 0 120 120"
          width="200"
          height="200"
        >
          <circle class="donut-ring" cx="60" cy="60" r="50"></circle>

          <circle
            class="donut-segment donut-segment-1"
            cx="60"
            cy="60"
            r="50"
            stroke-dasharray="60 40"
            stroke-dashoffset="0"
          ></circle>

          <circle
            class="donut-segment donut-segment-2"
            cx="60"
            cy="60"
            r="50"
            stroke-dasharray="40 60"
            stroke-dashoffset="60"
          ></circle>
        </svg>

        <div class="chart-overlay">
          <div class="chart-label">Total</div>
          <div class="chart-value">{value} demandes</div>
        </div>
      </div>
    );
  };
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:8000/usage-stats");
        if (!response.ok)
          throw new Error("Erreur de récupération des statistiques");
        const data = await response.json();
        setStat(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchStats();
  }, []);
const fetchStat = async () => {
  try {
    const response = await fetch(`${API_URL}/stats/${department}`);
    if (!response.ok)
      throw new Error("Erreur de récupération des statistiques");
    const data = await response.json();
    setStats(data);
  } catch (error) {
    console.error(error);
  }
};

useEffect(() => {
  fetchStat();
}, []);


  useEffect(() => {
    const handleStorageChange = () => {
      setDepartment(localStorage.getItem("department") || "Non défini");
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const storedDepartment = localStorage.getItem("department");
    if (storedDepartment) {
      setDepartment(storedDepartment);
    }
  }, []);

  console.log("Département reçu :", department);

  useEffect(() => {
    const handleStorageChange = () => {
      setMatricule(localStorage.getItem("matricule") || "Non défini");
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const storedMatricule = localStorage.getItem("matricule");
    if (storedMatricule) {
      setMatricule(storedMatricule);
    }
  }, []);

  console.log("matricule reçu :", matricule);

  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://cdn.jsdelivr.net/npm/boxicons@2.1.4/css/boxicons.min.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const actions = [
    { icon: <FaBell />, label: "Nouveautés", path: "/news" },
    { icon: <FaTable />, label: "Tableau de service", path: "/serviceTable" },
    { icon: <FaInfoCircle />, label: "À propos", path: "/apropos" },
  ];

  useEffect(() => {
    fetch(`${API_URL}/vacations/${department}`)
      .then((response) => response.json())
      .then((data) => {
        console.log("Données récupérées :", data); // 🔍 Vérifie si chaque élément a un ID
        setLeaves(data);
      })
      .catch((error) =>
        console.error("Erreur lors du chargement des congés :", error)
      );
  }, [department]);

  const openModal = (justificationUrl) => {
    setSelectedJustification(justificationUrl); 
    setShowModal(true); 
  };

  const closeModal = () => {
    setShowModal(false); 
    setSelectedJustification(null); 
  };

  const updateStatus = (matricule, id, status) => {
    let body = { status };
    console.log("Mise à jour du statut pour :", { matricule, id, status });
    if (status === "refusé") {
      if (!rejectionReason.trim()) {
        alert("Veuillez entrer un motif de refus.");
        return;
      }
      body.motif_refus = rejectionReason;
    }
    console.log("Envoi de la requête avec :", { matricule, id, body });

    fetch(`${API_URL}/users/${matricule}/vacation/status/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        alert("Status de congé mis a jour avec succée", data.message);

        setLeaves((prevLeaves) => {
          return prevLeaves.map((leave) =>
            leave._id === id
              ? {
                  ...leave,
                  status,
                  motif_refus: status === "refusé" ? rejectionReason : "",
                }
              : leave
          );
        });
        fetchStat(); // 🔄 Met à jour les stats après le changement

  
      })
      .catch((error) => {
        console.error("Erreur lors de la mise à jour du statut :", error);
        alert("Erreur : Impossible de mettre à jour le statut.");
      });
  };

  return (
    <div className="body">
      <div className="main-content flex-1 flex">
        <div className="header">
          <div className="greeting">
            <div className="avatar">
              <img
                src="https://tse4.mm.bing.net/th?id=OIP.u1oPrCyBNHRtXKu9nAI4HQHaHa&pid=Api&P=0&h=220"
                alt="Avatar"
              />
            </div>
            <div className="greeting-text">
              <h2>
                Bonjour! <i className="bx bxs-hand"></i>
              </h2>
              <p>Commencez votre journée avec un sourire</p>
            </div>
          </div>
          <div className="header-right">
           
            <div className="account-button" role="button" tabIndex="0">
              <i className="bx bx-user-circle"></i>
              <span onClick={() => navigate("/profile")}>Mon compte</span>
            </div>
          </div>
        </div>

        <div className="content-area">
          <div className="left-panel">
            <div className="cards-section">
              <div className="section-header">
                <h3 className="section-title">fonctionalités</h3>
              </div>
            </div>
            <div className="flex justify-between">
              <div className="mr-8">
                <div className="quick-actions-container">
                  {actions.map((action, index) => (
                    <div
                      key={index}
                      className="action-button"
                      tabIndex="0"
                      role="button"
                      aria-label={action.label}
                      onClick={() => navigate(action.path)} // Navigation au clic
                    >
                      <div className="action-icon">{action.icon}</div>
                      <p className="action-text">{action.label}</p>
                    </div>
                  ))}
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="80%" height={300}>
                    <BarChart data={stat}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="users" fill="#8884d8" />
                    </BarChart>
                    <h2 className="text-m font-bold">
                      Bilan Hebdomadaire de l'Utilisation par les Utilisateurs
                    </h2>
                  </ResponsiveContainer>
                </div>
              </div>
              <CircleStat value={stats.pending_leaves} />
            </div>

            {/* Recent Sales */}
            <div className="recent-sales">
              <div className="section-header">
                <h3 className="section-title">Congés </h3>
              </div>
              <table className="sales-table">
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>Date de soumission</th>

                    <th>Date de début</th>
                    <th>Date de fin</th>
                    <th>Type</th>
                    <th>Justificatif</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.length > 0 ? (
                    leaves
                      .slice() // Crée une copie de l'array pour éviter la mutation directe
                      .reverse() // Inverse l'ordre des congés
                      .map((leave, index) => (
                        <tr key={leave._id || index}>
                          <td>
                            <div className="seller">
                              <div className="seller-avatar">
                                <img
                                  src={
                                    "https://tse4.mm.bing.net/th?id=OIP.hSz5AC1n5t9glUJlDnjEnQHaHa&pid=Api&P=0&h=220"
                                  }
                                  alt={leave.employee_name}
                                />
                              </div>
                              <span className="seller-name">
                                {leave.username} {leave.lastname}
                              </span>
                            </div>
                          </td>
                          <td>
                          {format(new Date(leave.submitted_at), "dd/MM/yyyy")}
                          </td>

                          <td>
                            {format(new Date(leave.start_date), "dd/MM/yyyy")}
                          </td>
                          <td>
                            {format(new Date(leave.end_date), "dd/MM/yyyy")}
                          </td>
                          <td>{leave.type}</td>
                          <td>
                            <button
                              onClick={() => openModal(leave.justification_url)}
                              className="justification-button"
                            >
                              Voir le justificatif
                            </button>
                          </td>
                          <td>
                            <div
                              className={`status ${
                                leave.status === "accepté"
                                  ? "status-accepted"
                                  : leave.status === "refusé"
                                  ? "status-rejected"
                                  : "status-pending"
                              }`}
                            >
                              <i className="bx bxs-circle"></i>{" "}
                              {leave.status.charAt(0).toUpperCase() +
                                leave.status.slice(1)}
                            </div>
                          </td>

                          <td>
                            <div className="flex justify-between items-center -ml-10">
                              <button
                                className="accept-button "
                                onClick={() =>
                                  updateStatus(
                                    leave.matricule,
                                    leave._id,
                                    "accepté"
                                  )
                                }
                              >
                                Accepter  
                              </button>
                              <button
                                className="reject-button -ml-10"
                                onClick={() => setSelectedLeave(leave)}
                              >
                                Refuser
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan="7">
                        Aucun congé disponible pour ce département.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

     
      {showModal && (
        <div className="modal-overlayr" onClick={closeModal}>
          <div className="modal-contentr" onClick={(e) => e.stopPropagation()}>
            {selectedJustification ? (
              <img
                src={selectedJustification}
                alt="Justificatif"
                className="modal-imager"
              />
            ) : (
              <p>Justificatif introuvable</p>
            )}
          </div>
        </div>
      )}

      {selectedLeave && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Motif de refus</h3>
            <textarea
              placeholder="entrer un motif de refus"
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <button
              onClick={() => {
                updateStatus(
                  selectedLeave.matricule,
                  selectedLeave._id,
                  "refusé"
                );
                setSelectedLeave(null);
              }}
            >
              Confirmer
            </button>
            <button onClick={() => setSelectedLeave(null)}>Annuler</button>
          </div>
        </div>
      )}


      
    </div>
  );
};

export default Dashboard;
