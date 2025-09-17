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
import { useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000/posts"; // Remplace par ton API

const News = () => {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        const response = await fetch(API_URL);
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newPost = { title, content };
    if (title.trim() === "" && content.trim() === "") {
      setError("Veuiller entrer tous les champs");
      return;
    }
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPost),
      });

      if (response.ok) {
        const newNews = await response.json();
        setNewsData((prevData) => [...prevData, newNews]);
        setTitle("");
        setContent("");
      } else {
        throw new Error("Erreur lors de la publication");
      }
    } catch (error) {
      setError(error.message);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette actualité ?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${postId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setNewsData((prevData) =>
          prevData.filter((item) => item._id !== postId)
        );
      } else {
        throw new Error("Erreur lors de la suppression");
      }
    } catch (error) {
      setError(error.message);
    }
  };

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

      <div className="content-area">
        <div className="left-panel-news">
          <div className="recent-sales">
            <div className="section-header">
              <h3 className="section-title">Nouveautés</h3>
            </div>

            <div className="form-news">
              <form onSubmit={handleSubmit}>
                <div className="mb-8">
                  <label className="label-news">Titre</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Entrer le titre de l'actualité"
                    className="input-news"
                  />
                </div>

                <div className="mb-4">
                  <label className="label-news">Contenu</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Entrer le contenu de l'actualité"
                    rows="5"
                    className="input-news"
                  ></textarea>
                </div>
                <p>{error}</p>

                <button type="submit" className="submit-news">
                  Publier
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="right-panel-news">
          <h2 className="flex text-3xl">
            <FaNewspaper className="newpaper-icon" /> Actualités
          </h2>
          <ul>
            {newsData
              .slice()
              .reverse()
              .map((item) => (
                <li key={item.id} className="news-item">
                  <div className="flex justify-between items-center gap-4">
                    <h3 className="news-title">{item.title}</h3>

                    <button
                      className="  px-3 py-1  hover:scale-140  transition duration-300 p-2 rounded-full text-xl"
                      onClick={() => handleDelete(item._id)}
                    >
                      ✖
                    </button>
                  </div>
                  <p className="news-content">{item.content}</p>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default News;
