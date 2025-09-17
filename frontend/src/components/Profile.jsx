import "../styles/news.css"; // Ajoute des styles si nécessaire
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
import {
  Avatar,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import { Lock, Logout } from "@mui/icons-material";

const API_URL = "http://127.0.0.1:8000/update-password"; // Remplace par ton endpoint

const Profile = () => {
  const [user, setUser] = useState("");
  const [matricule, setMatricule] = useState(
    localStorage.getItem("matricule") || ""
  );

  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("access_token") || ""
  );

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("department") || "Non défini");
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
    localStorage.setItem("darkMode", isDarkMode);
  }, [isDarkMode]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      setSuccess(null);
      return;
    }
    console.log("token received :", token);

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          old_password: currentPassword,
          new_password: newPassword,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la mise à jour du mot de passe");
      }

      setSuccess("Mot de passe mis à jour avec succès !");
      setError(null);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
      setSuccess(null);
    }
  };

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
    const fetchUserdata = async () => {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/users/${matricule}`
        );
        if (!response.ok) {
          throw new Error("Erreur de connexion");
        }
        const data = await response.json();
        setUser(data);
        console.log(data);
      } catch (error) {
        throw new Error(error);
      }
    };

    fetchUserdata();
  }, [matricule]);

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
            <span>Mon compte</span>
          </div>
        </div>
      </div>

      <div className="user-infoo">
        <h1 className="section-title"> Informations personnelles :</h1>
        <div className="user-info-container">
          <div className="user-info-item">
            <p>
              <strong>Nom :</strong>
            </p>
            <p>{user.lastname}</p>
            <p>
              <strong>Prénom :</strong>
            </p>
            <p>{user.username}</p>
            <p>
              <strong>Matricule :</strong>
            </p>
            <p>{matricule}</p>
            <p>
              <strong>Téléphone :</strong>
            </p>
            <p>{user.telephone}</p>
          </div>
          <div className="user-info-item">
            <p>
              <strong>Email :</strong>
            </p>
            <p>{user.email}</p>
            <p>
              <strong>Adresse :</strong>
            </p>
            <p>{user.address}</p>
            <p>
              <strong>Département :</strong>
            </p>
            <p>{user.department}</p>
            <p>
              <strong>Poste :</strong>
            </p>
            <p>{user.poste}</p>
          </div>
        </div>

        <div className="left-panel-news">
          <h1 className="section-title"> Mode sombre </h1>

          <div className="ModeSombre">
            <p className="font-bold text-xl mt-10 mb-8">
              Activer le mode Sombre:
            </p>

            <label className="switch">
              <input
                type="checkbox"
                checked={isDarkMode}
                onChange={() => setIsDarkMode(!isDarkMode)}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <h1 className="section-title"> Changer de mot de passe </h1>

          <h1 className="font-bold text-xl">Modifier le mot de passe:</h1>

          <form onSubmit={handlePasswordChange} className="password-form">
            <div className="form-size">
              <div className="mb-4">
                <label>Mot de passe actuel :</label>
                <input
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="entrer ton mot de passe actuel"
                  className="input-password"
                />
              </div>

              <div className="mb-4">
                <label>Nouveau mot de passe :</label>
                <input
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="entrer un nouveau mot de passe"
                  className="input-password"
                />
              </div>

              <div className="mb-4">
                <label>Confirmer le mot de passe :</label>
                <input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="confirmer le mot de passe "
                  className="input-password"
                />
              </div>

              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}

              <button type="submit" className="submit-news">
                Modifier
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
