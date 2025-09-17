import React, { useState, useEffect } from "react";
import "../styles/news.css"; 
import { useNavigate } from "react-router-dom"; 

const API_URL = "http://127.0.0.1:8000/update-password"; // Remplace par ton endpoint

const Settings = () => {
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token") || "");

  const navigate = useNavigate();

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
            "Authorization": `Bearer ${token}`,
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
            <h2>Bonjour! <i className="bx bxs-hand"></i></h2>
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

      <div className="left-panel-news">
        <h1 className="font-bold text-3xl mb-8">Paramètres</h1>
        <div className="ModeSombre">
          <p className="font-bold text-xl mt-10 mb-8">Activer le mode Sombre:</p>

          {/* Switch Button for Dark Mode */}
          <label className="switch">
            <input 
              type="checkbox" 
              checked={isDarkMode} 
              onChange={() => setIsDarkMode(!isDarkMode)} 
            />
            <span className="slider round"></span>
          </label>
        </div>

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

          <button type="submit" className="submit-news">Modifier</button>
        </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
