import "../styles/news.css"; 
import React, { useEffect, useState } from "react";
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
  FaNewspaper,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";

const API_URL = "http://127.0.0.1:8000/archived-tasks"; // Remplace par ton API
const API_URL_news = "http://127.0.0.1:8000/archived-news"; // Remplace par ton API
const API_URL_vacations = "http://127.0.0.1:8000/archived-vacations"; // Remplace par ton API

const News = () => {
  const [taskData, setTaskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newsData, setNewsData] = useState([]);
  const [employe] = useState([]);
  const [filteredEmployes, setFilteredEmployes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedJustification, setSelectedJustification] = useState(null);
  const [department, setDepartment] = useState(
    localStorage.getItem("department") || ""
  );
  const [matricule, setMatricule] = useState(
    localStorage.getItem("matricule") || ""
  );
  const navigate = useNavigate();

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Filtrage des employés en fonction de la recherche
    const filtered = employe.filter(
      (emp) =>
        emp.username.toLowerCase().includes(query.toLowerCase()) ||
        emp.lastname.toLowerCase().includes(query.toLowerCase()) ||
        emp.department.toLowerCase().includes(query.toLowerCase()) ||
        emp.matricule.toLowerCase().includes(query.toLowerCase())
    );

    console.log(filtered);
    setFilteredEmployes(filtered);
  };
  console.log(filteredEmployes);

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
  console.log("departement reçu :", department);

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
    fetch(`${API_URL_vacations}/${department}`)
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
    setSelectedJustification(justificationUrl); // On stocke l'URL de l'image
    setShowModal(true); // On ouvre le modal
  };

  const closeModal = () => {
    setShowModal(false); // On ferme le modal
    setSelectedJustification(null); // On réinitialise l'URL de l'image
  };

  useEffect(() => {
    const fetchTaskData = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error("Erreur de connexion");
        }
        const data = await response.json();
        setTaskData(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTaskData();
  }, []);

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        const response = await fetch(API_URL_news);
        if (!response.ok) {
          throw new Error("Erreur de connexion");
        }
        const data = await response.json();
        setNewsData(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsData();
  }, []);

  if (loading) return <p>Chargement en cours...</p>;

  return (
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

      {/* Recent Sales */}
      <div className="recent-sales max-h-[500px] overflow-y-auto px-2">
        <div className="section-header">
          <h3 className="section-title">Congés </h3>
          <div className="search-bar">
            <input
              type="text"
              placeholder="rechrche employé"
              aria-label="Search"
              value={searchQuery}
              onChange={handleSearch}
            />
            <i className="bx bx-search"></i>
          </div>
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
            </tr>
          </thead>
          <tbody>
            {leaves.length > 0 ? (
              leaves
                .filter(
                  (leave) =>
                    leave.username
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    leave.lastname
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    leave.department
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    leave.matricule
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase())
                )
                .reverse()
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

                    <td>{format(new Date(leave.start_date), "dd/MM/yyyy")}</td>
                    <td>{format(new Date(leave.end_date), "dd/MM/yyyy")}</td>
                    <td>{leave.type}</td>
                    <td>
                      <button
                        onClick={() => openModal(leave.justification_url)}
                        className="justification-button"
                      >
                        Voir le justificatif
                      </button>
                    </td>
                    <td>{leave.status}</td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan="7">Aucun congé disponible pour ce département.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <br />

      <div className="content-area">
        <div>{error}</div>

        <div className="right-panel-archive">
          <h2 className="flex text-3xl">
            <FaTasks className="newpaper-icon" /> Tâches
          </h2>
          <div className="max-h-[500px] overflow-y-auto px-2">
            <ul>
              {taskData
                .slice()
                .reverse()
                .map((item) => (
                  <li
                    key={item.id}
                    className="news-item mb-4 p-2  rounded shadow"
                  >
                    <div className="flex justify-between items-center gap-4">
                      <h3 className="news-title">{item.title}</h3>
                    </div>
                    <p className="news-content">
                      {item.content}
                      <br />
                      <span className="text-sm text-gray-600">
                        le{" "}
                        {new Date(item.selectedDate).toLocaleDateString(
                          "en-CA"
                        )}
                      </span>
                    </p>
                    <p className="news-date text-sm text-gray-500">
                      🗓️ {new Date(item.submitted_at).toLocaleString()}
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      <br />
      <div className="right-panel-archive">
        <h2 className="flex text-3xl">
          <FaBell className="newpaper-icon" /> Actualités
        </h2>
        <div className="max-h-[500px] overflow-y-auto px-2">
          <ul>
            {newsData
              .slice()
              .reverse()
              .map((item) => (
                <li
                  key={item.id}
                  className="news-item mb-4 p-2  rounded shadow"
                >
                  <div className="flex justify-between items-center gap-4">
                    <h3 className="news-title">{item.title}</h3>
                  </div>
                  <p className="news-content">
                    {item.content}
                    <br />
                  </p>
                  <p className="news-date text-sm text-gray-500">
                    🗓️ {new Date(item.submitted_at).toLocaleString()}
                  </p>
                </li>
              ))}
          </ul>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlayy" onClick={closeModal}>
          <div className="modal-contentt" onClick={(e) => e.stopPropagation()}>
            {selectedJustification ? (
              <img
                src={selectedJustification}
                alt="Justificatif"
                className="modal-imagee"
              />
            ) : (
              <p>Justificatif introuvable</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
