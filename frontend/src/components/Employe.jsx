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

const Employes = () => {
  const navigate = useNavigate();
  const [employe, setEmploye] = useState([]);
  const [filteredEmployes, setFilteredEmployes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet employé ?")) return;

    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setEmploye(employe.filter((emp) => emp._id !== id));
        setFilteredEmployes(filteredEmployes.filter((emp) => emp._id !== id));

        alert("Employé supprimé avec succès !");
      } else {
        alert("Erreur lors de la suppression.");
      }
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    }
  };

  const [formData, setFormData] = useState({
    username: "",
    lastname: "",
    date_naissance: "",
    matricule: "",
    department: "",
    poste: "",
    cin: "",
    address: "",
    telephone: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    fetch(`${API_URL}/users`)
      .then((response) => response.json())
      .then((data) => {
        setEmploye(data);
        setFilteredEmployes(data);
      })
      .catch((error) =>
        console.error("Erreur lors du chargement des employés:", error)
      );
  }, []);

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const body = {
        ...formData,
        telephone: Number(formData.telephone), // Convertir en entier
        cin: Number(formData.cin), // Convertir en entier
      };

      const response = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        const newEmploye = await response.json();
        setEmploye([...employe, newEmploye]);
        setFormData({
          lastname: "",
          username: "",
          date_naissance: "",
          matricule: "",
          department: "",
          poste: "",
          cin: "",
          adresse: "",
          telephone: "",
          email: "",
          password: "",
        });
        alert("Employé ajouté avec succé");
      }
    } catch (err) {
      alert(`Erreur: ${err.message}`);
      setError(`Une erreur est survenue: ${err.error}`);
    }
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
                <h3 className="section-title">Ajouter un employé</h3>
              </div>
            </div>
            <div className="w-full px-6">
              <form
                onSubmit={handleSubmit}
                className="employe-form grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                {[
                  {
                    label: "Nom",
                    name: "lastname",
                    type: "text",
                    placeholder: " Entrer le nom",
                  },
                  {
                    label: "Prénom",
                    name: "username",
                    type: "text",
                    placeholder: " Entrer le prénom",
                  },
                  {
                    label: "Date de naissance",
                    name: "date_naissance",
                    type: "date",
                    placeholder: "",
                  },
                  {
                    label: "Matricule",
                    name: "matricule",
                    type: "text",
                    placeholder: " Entrer le matricule",
                  },
                  {
                    label: "Département",
                    name: "department",
                    type: "select",
                    placeholder: "Sélectionner un département",
                    options: [
                      { label: "Achat et gestion de stock", value: "Achat et gestion de stock" },
                      { label: "Agents", value: "agents" },
                      { label: "Assurance sociale,médicale et maladie", value: "Assurance sociale,médicale et maladie" },
                      { label: "Climatisation et hydrolique", value: "Climatisation et hydrolique" },
                      { label: "Controle local", value: "Controle local" },
                      { label: "Courant faible et sonorisation", value: "Courant faible et sonorisation" },
                      { label: "Environement et soin du milieu", value: "Environement et soin du milieu" },
                      { label: "Equipement aéroport", value: "Equipement aéroport" },
                      { label: "Equipement de la navigation aéréiene", value: "Equipement de la navigation aéréiene" },
                      { label: "Equipement électrique", value: "Equipement électrique" },
                      { label: "Equipement radio", value: "Equipement radio" },
                      { label: "Equipement réseaux", value: "Equipement réseaux" },
                      { label: "Exploitation de la base aéréiene", value: "Exploitation de la base aéréiene" },
                      { label: "Finance", value: "Finance" },
                      { label: "Informatique", value: "Informatique" },
                      { label: "Maintenance générale et infrastructure", value: "Maintenance générale et infrastructure" },
                      { label: "Radar", value: "Radar" },
                      { label: "SSLIA", value: "pompier" },
                      { label: "Tour de controle", value: "Tour de controle" },
                      { label: "Z.M passerelles téléscopique", value: "Z.M passerelles téléscopique" }

                    ]
                  },
                  {
                    label: "Poste",
                    name: "poste",
                    type: "text",
                    placeholder: " Entrer le poste",
                  },
                  {
                    label: "CIN",
                    name: "cin",
                    type: "text",
                    placeholder: " Entrer le CIN",
                  },
                  {
                    label: "Adresse",
                    name: "address",
                    type: "text",
                    placeholder: " Entrer l'adresse",
                  },
                  {
                    label: "Téléphone",
                    name: "telephone",
                    type: "tel",
                    placeholder: " Entrer le téléphone",
                  },
                  {
                    label: "Email",
                    name: "email",
                    type: "email",
                    placeholder: " Entrer l'email",
                  },
                  {
                    label: "Mot de passe",
                    name: "password",
                    type: "text",
                    placeholder: " entrer le mot de passe",
                  },
                ].map((field, index) => (
                  <div key={index} className="flex flex-col">
                   <label className="font-medium">{field.label}</label>

                    {field.type === "select" ? (
                    <select  className="border-[1px] border-gray-300 p-2 rounded-xl w-full h-9 pl-8" name={field.name} value={formData[field.name]}
                    onChange={handleChange}>
                      <option value="" disabled>{field.placeholder}</option>
                      {field.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      name={field.name} // Ajouté pour correspondre à formData
                      className="border-[1px] border-gray-300 p-2 rounded-xl w-full h-9 pl-8"
                      value={formData[field.name]}
                      placeholder={field.placeholder}
                      onChange={handleChange}
                    />
                 
                  )}
                   
                  </div>
                ))}

                <div className="col-span-1 md:col-span-3 btn-container">
                  <button type="submit" className="submit-employe">
                    Ajouter l'employé
                  </button>
                  <p className="mt-3 text-green-700">{error}</p>
                </div>
              </form>
            </div>

            <div className="recent-sales">
              <div className="section-header">
                <h3 className="section-title">Employés </h3>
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
                    <th>matricule</th>
                    <th>cin</th>
                    <th>poste</th>
                    <th>departement</th>
                    <th>téléphone</th>
                    <th>email</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployes.length > 0 ? (
                    filteredEmployes
                      .slice() // Crée une copie de l'array pour éviter la mutation directe
                      .reverse() // Inverse l'ordre des congés
                      .map((employe, index) => (
                        <tr key={employe._id || index}>
                          <td>
                            <div className="seller">
                              <span className="seller-name">
                                {employe.username} {employe.lastname}
                              </span>
                            </div>
                          </td>

                          <td>{employe.matricule}</td>
                          <td>{employe.cin}</td>
                          <td>{employe.poste}</td>
                          <td>{employe.department}</td>
                          <td>{employe.telephone}</td>
                          <td>{employe.email}</td>

                          <td>
                            <button
                              className="reject-button"
                              onClick={() => handleDelete(employe._id)}
                            >
                              supprimer
                            </button>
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
    </div>
  );
};

export default Employes;
