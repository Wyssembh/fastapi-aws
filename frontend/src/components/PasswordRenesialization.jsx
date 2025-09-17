import React, { useState } from "react";
import "../styles/resetPassword.css";
const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleReset = async (event) => {
    event.preventDefault();

    if (!email) {
      setError("Veuillez entrer votre email.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8000/forgot-password/boss",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Un email de récupération a été envoyé !");
        setError("");
      } else {
        setError(data.message || "Erreur lors de la récupération.");
      }
    } catch (err) {
      setError(`Une erreur est survenue: ${err.message}`);
    }
  };

  return (
    <div className="reset-container">
      <div className="form-container">
        <div className="title">
          <h2>Réinitialisation du mot de passe</h2>
        </div>
        {message && <p className="message success">{message}</p>}
        {error && <p className="message error">{error}</p>}
        <div className="form">
          <form onSubmit={handleReset} className="form-group">
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="Entrez votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          
              <button type="submit" className="button">
                 Réinitialiser le mot de passe
              </button>
          
          </form>
          
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
