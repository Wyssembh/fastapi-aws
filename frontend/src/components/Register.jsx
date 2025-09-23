import React, { useState } from "react";
import "../styles/index.css";
import img from "../assets/img.png";
import { useNavigate } from "react-router-dom"; // Hook pour la redirection

const Login = () => {
  const [matricule, setMatricule] = useState("");
  const [password, setPassword] = useState("");
  const [ConfirmedPassword, setConfirmedPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Initialisation de la navigation

  const verifyPassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecialChar = /[\W_]/.test(password); // Vérifie la présence d'un caractère spécial

    return (
      password.length >= minLength && hasUpperCase && hasDigit && hasSpecialChar
    );
  };

  const handleRegister = async (event) => {
    if (password !== ConfirmedPassword) {
      alert("Erreur", "Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    event.preventDefault(); // Empêche le rechargement de la page

    if (!matricule || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (!verifyPassword(password)) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un caractère spécial."
      );
      return;
    }

    try {
      const response = await fetch("https://emnio.wissem-bouhamda.com/register/boss", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ matricule, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("succée", "Compte crée avec succée");
        navigate("/");
      } else {
        setError(data.detail);
      }
    } catch (err) {
      setError(`Une erreur est survenue : ${err.message}`);
    }
  };

  return (
    <div className=" w-full bg-[#E6E6FA]">
      <div className="login-container">
        <div className="carreau">
          <div className="leftSectionreg">
             <img   
                 className="logo-login"        
                  src="https://www.oaca.nat.tn/o/landrick-theme/images/logo-dark.png"
                  alt="Logo"
              />
            <h1 className="text-left text-4xl font-semibold text-black mb-4">
              Créer un compte !
            </h1>
            <form onSubmit={handleRegister}>
              <div className="mb-8">
                <label className="text-lg font-medium text-gray-700">
                  Matricule
                </label>
                <input
                  className="w-full h-10 border-2 border-gray-300 rounded-xl p-4 mt-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="text"
                  placeholder="Entrer votre matricule"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                />
              </div>

              <div className="mb-6">
                <label className="text-lg font-medium text-gray-700">
                  Mot de Passe
                </label>
                <input
                  className="w-full h-10 border-2 border-gray-300 rounded-xl p-4 mt-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 mb-8"
                  type="password"
                  placeholder="Entrer un mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <input
                  className="w-full h-10 border-2 border-gray-300 rounded-xl p-4 mt-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 mb-8"
                  type="password"
                  placeholder=" confirmer mot de passe"
                  value={ConfirmedPassword}
                  onChange={(e) => setConfirmedPassword(e.target.value)}
                />
              </div>

              <div className="mb-6">
                {error && <p className="text-red-500">{error}</p>}

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-500 text-white rounded-xl text-lg font-bold hover:bg-blue-600 transition-all mb-8"
                >
                  Connexion
                </button>
              </div>
              <div className="flex justify-center">
                <p className="font-medium text-base text-gray-700">
                  Vous avez déja un compte ?
                </p>
                <button
                  type="button"
                  className="text-blue-500 font-medium ml-2 underline"
                >
                  Se connecter
                </button>
              </div>
            </form>
          </div>
          <div
            className="rightSectionreg"
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="ecrit">
              <h1 className="text-4xl font-semibold text-white-800 ml-4">
                Bienvenue !
              </h1>
              <p className="font-medium text-lg text-white-500 mt-4 ml-4">
                Bienvenu dans notre application ! Veuillez saisir vos
                informations pour créer votre compte.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
