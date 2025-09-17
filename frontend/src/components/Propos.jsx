import React from "react";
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

const Propos = () => {
  const navigate = useNavigate();
  const [selectedFeature, setSelectedFeature] = React.useState(null);

  const descriptions = {
    "Gestion des congés":
      "Permet aux administrateurs de consulter, approuver ou rejeter les demandes de congés des agents en quelques clics, ils peuvent l'accepté son la refusé avec un motif de refus bien sur.",
    "Ajout des nouveautés":
      "Permet d’ajouter des actualités importantes et de les diffuser rapidement aux employés.",
    "Notifications en temps réel":
      "Grâce aux service SMTP et SMS, les utilisateurs reçoivent immédiatement les mises à jour liées à leurs congés ou aux plannings.",
    "Ajout du tableau de service":
      "Les tableaux de service (plannings) peuvent être uploadés et consultés par les agents à tout moment. Il suffit d'uploader un PDF et le soumet. ",
    "Ajout du tableau d'astreinte":
      "Ajout et affichage des tableaux d'astreinte : qui est de garde et quand, tout est accessible en ligne avec des hautes performances grace au service S3 d'AWS.",
    "Gestion des utilisateurs":
      "Les chefs services peuvent ajouter, éditer ou supprimer de comptes utilisateurs",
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

        <div className="about-dashboard">
      <h1 className="title-apropos"> À propos du Dashboard</h1>
      <p>
        Bienvenue sur le tableau de bord de <strong>gestion des congés</strong> et des 
        <strong> tâches</strong> du personnel de L'Aéroport Internationnal Djerba Zarzis. Cet outil permet aux administrateurs 
        de gérer efficacement les demandes de congés, suivre les affectations et ajouter des actualités ainsi que d'autres fonctionnalités.
      </p>

      <h2 className="subtitle"> Fonctionnalités principales :</h2>
      <ul className="feature-list">
  {Object.keys(descriptions).map((feature) => (
    <li
      key={feature}
      onClick={() => setSelectedFeature(feature)}
      style={{
        cursor: "pointer",
        fontWeight: selectedFeature === feature ? "bold" : "normal",
        marginBottom: "10px",
      }}
    >
      {feature.includes("congés") && "📆 "}
      {feature.includes("Ajout des nouveautés") && "📰 "}
      {feature.includes("Notifications") && "🔔 "}
      {feature.includes("Ajout du tableau de service") && "📄 "}
      {feature.includes("Ajout du tableau d'astreinte") && "📄 "}
      {feature.includes("Gestion des utilisateurs") && "👤 "}
      <strong>{feature}</strong>
      {selectedFeature === feature && (
        <p style={{ marginTop: "5px", color: "#555" }}>{descriptions[feature]}</p>
      )}
    </li>
  ))}
</ul>


      <h2 className="subtitle">🛠️ Technologies utilisées :</h2>
      <p>🔹 <strong>React.js</strong> pour l'interface utilisateur.</p>
      <p>🔹 <strong>FastAPI</strong> pour l'API backend.</p>
      <p>🔹 <strong> MongoDB</strong> pour la base de données.</p>
      <p>🔹 <strong>SMTP</strong> pour les notifications email.</p>
      <p>🔹 <strong>AWS</strong> pour le stockage des fichier pdf.</p>

      <h2 className="subtitle">📞 Contact & Support :</h2>
      <p>En cas de problème, veuillez contacter le chef de division informatique:</p>
        <p>+216 58396772</p>
    </div>

    </div>
    </div>
  );
};

export default Propos;
