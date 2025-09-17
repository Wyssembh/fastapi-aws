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
const API_URL = "http://127.0.0.1:8000/posts"; // Remplace par ton API
import { useNavigate } from "react-router-dom";

const ServiceTable = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [pdfPreview, setPdfPreview] = useState(null);
  const [PdfUrl, setPdfUrl] = useState([]);

  const [department, setDepartment] = useState(
    localStorage.getItem("department") || ""
  );
  useEffect(() => {
    const handleStorageChange = () => {
      setDepartment(localStorage.getItem("department") || "Non défini");
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  console.log("Département fdgfxfd reçu :", department);
  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file && file.type === "application/pdf") {
      const fileURL = URL.createObjectURL(file);
      setPdfPreview(fileURL);
    } else {
      setPdfPreview(null);
      setMessage(" Veuillez sélectionner un fichier PDF valide.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData();
    const file = e.target.elements.file.files[0];

    if (!file) {
      setMessage("Veuillez sélectionner un fichier.");
      setLoading(false);
      return;
    }

    formData.append("file", file);

    try {
      console.log("Envoi du fichier en cours...");
      const response = await fetch(
        `http://localhost:8000/upload/${department}`,
        {
          method: "POST",
          body: formData,
        }
      );

      console.log("Réponse reçue :", response);

      if (response.ok) {
        setMessage("Fichier uploadé avec succès !");
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setMessage("Erreur lors de l'upload.");
        console.error("Erreur HTTP :", response.status, response.statusText);
      }
    } catch (err) {
      console.error("Erreur lors de l'envoi :", err);
      setMessage(`Une erreur est survenue: ${err.message}`);
    } finally {
      console.log("Fin du chargement");
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchPdfUrl = async () => {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/latest-pdf/${department}`
        );
        if (!response.ok) {
          throw new Error("Erreur de connexion");
        }
        const data = await response.json();
        setPdfUrl(data.url);
        console.log("pdf  url:", data);
      } catch (error) {
        setMessage(error.message);
      }
    };

    fetchPdfUrl();
  }, [department]);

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

      <div className="content-area">
        <div className="left-panel-service">
          <div className="recent-sales">
            <div className="section-header">
              <h3 className="section-title">Uploader un fichier PDF</h3>
            </div>

            <div className="flex flex-col items-center p-6 bg-gray-100 rounded-lg shadow-md  mx-auto">
              <form onSubmit={handleSubmit} className="form-service">
                <label className="input-service-table">
                  <div className="flex justify-center items-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:border-blue-500 w-full text-center">
                    <span className="text-gray-700">Choisir un fichier</span>
                  </div>

                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    name="file"
                    onChange={handleFileChange}
                  />
                </label>

                {pdfPreview && (
                  <div className="mb-4 w-full">
                    <iframe
                      src={pdfPreview}
                      className="w-full h-64 border rounded-lg shadow-md"
                      title="Aperçu du PDF"
                    ></iframe>
                  </div>
                )}
                <br />

                <button
                  type="submit"
                  className={`w-30 px-4 mb-8 py-2 mt-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="animate-spin inline-block w-5 h-5 border-4 border-white border-t-transparent rounded-full"></span>
                  ) : (
                    "Publier"
                  )}
                </button>
              </form>

              <p className="mt-3 text-gray-700">{message}</p>
            </div>
          </div>
        </div>

        <div className="right-panel-service">
          <h2 className="flex text-3xl ">
            <FaTable className="newpaper-icon" /> Dernier tableau de service
          </h2>
          <br />

          {PdfUrl && (
            <div className="mb-4 w-full">
              <iframe
                src={PdfUrl}
                className="w-full h-110  border rounded-lg shadow-md"
                title="Aperçu du PDF"
              ></iframe>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceTable;
