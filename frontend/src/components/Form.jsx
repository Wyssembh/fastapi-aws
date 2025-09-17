import React, { useState } from "react";
import "../styles/index.css";
import img from "../assets/img.png";
import { useNavigate } from "react-router-dom"; // Hook pour la redirection
import { IonIcon } from "@ionic/react";
import { eyeOutline, eyeOffOutline } from "ionicons/icons";

const Login = () => {
  const [matricule, setMatricule] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Initialisation de la navigation
  const [showPassword, setShowPassword] = useState(false); // État pour afficher/masquer le mot de passe

  const handleLogin = async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page

    if (!matricule || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/login/boss", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ matricule, password }),
      });

      const data = await response.json();
      console.log("dpepepepepepeppe  :", data.department);

      if (response.ok) {
        localStorage.setItem("department", data.department);
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("matricule", matricule);
        navigate("/Dashboard", {
          /*,{ state: { department: "pompier" } }*/
        });
      } else {
        setError(data.detail || "Erreur de connexion");
      }
    } catch (err) {
      setError(`Une erreur est survenue: ${err.message}`);
    }
  };

  return (
    <div className="login-container">
      <div className="carreau">
        <div
          className="leftSection"
          style={{
            backgroundImage: `url(${img})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
        
          
          <div className="ecrit">
     
            <h1 className="text-4xl font-semibold text-white">Bienvenue !</h1>
            <p className="font-medium text-lg text-white-500 mt-4">
              Heureux de vous revoir ! Veuillez renseigner vos informations de
              connexion .
            </p>
          </div>
        </div>

        <div className="rightSection">
        <img   
            className="logo-login"        
            src="https://www.oaca.nat.tn/o/landrick-theme/images/logo-dark.png"
            alt="Logo"
          />
          <h1 className="text-left text-4xl font-semibold text-black-800 mb-8">
            Bienvenue !
          </h1>
          <form onSubmit={handleLogin}>
            <div className="mb-8">
              <label className="text-xl font-medium text-gray-700 mb-3 block">
                Matricule
              </label>
              <input
                className="w-full h-12 border-2 border-gray-300 rounded-xl p-5 text-xl mt-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500  "
                type="text"
                placeholder="Entrer votre matricule"
                value={matricule}
                onChange={(e) => setMatricule(e.target.value)}
              />
            </div>

            {/* Champ Mot de Passe */}
            <div className="mb-8">
              <label className="text-xl font-medium text-gray-700  mb-10">
                Mot de Passe
              </label>
              <div className="mb-8 relative">
                <input
                  className="w-full h-12 border-2 border-gray-300 rounded-xl p-5 text-xl mt-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type={showPassword ? "text" : "password"}
                  placeholder="Entrer votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-4 right-5 text-gray-500"
                >
                  <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} size="small" />
                </button>
              </div>

            </div>

            <div className="flex justify-end mb-8">
              <button
                type="button"
                className="text-blue-500 text-sm font-medium hover:underline"
                onClick={() => navigate("/PasswordRenesialization")}
              >
                Mot de passe oublié ?
              </button>
            </div>

            <div className="mb-6">
              {error && <p className="text-red-500">{error}</p>}
              <button
                type="submit"
                className="w-full h-10 bg-blue-500 text-white rounded-xl text-xl font-bold p-4 hover:bg-blue-600 transition-all mb-8"
              >
                Connexion
              </button>
            </div>

            {/* Lien vers l'inscription */}
            <div className="flex justify-center">
              <p className="font-medium text-base text-gray-700">
                Vous n'avez pas de compte ?
              </p>
              <button
                type="button"
                className="text-blue-500 font-medium ml-2 underline"
                onClick={() => navigate("/Register")}
              >
                Créer un compte
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
