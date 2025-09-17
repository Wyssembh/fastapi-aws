import '../styles/news.css';  // Ajoute des styles si nécessaire
import React, { useEffect, useState } from "react";
import { FaTh, FaCalendarAlt, FaUser, FaBell, FaCog, FaSignOutAlt, FaTable, FaTasks, FaClipboardList, FaNewspaper } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const API_URL = "http://127.0.0.1:8000/tasks"; // Remplace par ton API

const News = () => {
  const [taskData, setTaskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  
  const navigate = useNavigate();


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
  
  useEffect(() => {
    fetchTaskData();
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (title.trim() === '' || content.trim() === '') {
      setError("Veuillez remplir tous les champs");
      return;
    }
  
    const newPost = {
      title,
      content,
      selectedDate: selectedDate.toISOString().split('T')[0],
    };
  
    setError(null);
  
    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newPost),
        }
      );
  
      if (response.ok) {
        const updatedTask = await response.json();
  
        if (isEditing) {
          await fetchTaskData();  // Recharge les données depuis le backend
          alert("Tâche modifiée avec succès !");
        } else {
          setTaskData((prevData) => [...prevData, updatedTask]);
          alert("Mission ajoutée avec succès !");
        }
  
        setTitle('');
        setContent('');
        setSelectedDate(new Date());
        setIsEditing(false);
        setEditId(null);
  
      } else {
        const errorData = await response.json();
        console.error("Erreur lors de la publication :", errorData);
        throw new Error(errorData.detail || "Erreur lors de la publication");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  
  
  const handleEdit = (item) => {
    setTitle(item.title);
    setContent(item.content);
    setSelectedDate(new Date(item.selectedDate));
    setEditId(item._id); // on garde l'id pour l'update
    setIsEditing(true);
  };
  
  
  const handleDelete = async (taskId) => {
    {/*if (!window.confirm("Voulez-vous vraiment supprimer cette actualité ?")) {
      return;
    }*/}
  
    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "DELETE",
      });
  
      if (response.ok) {
        setTaskData((prevData) => prevData.filter((item) => item._id !== taskId));
      } else {
        throw new Error("Erreur lors de la suppression");
      }
    } catch (error) {
      setError(error.message);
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
            <h2>
              Bonjour! <i className="bx bxs-hand"></i>
            </h2>
            <p>Commencez votre journée avec un sourire</p>
          </div>
        </div>
        <div className="header-right">
         
          <div className="account-button" role="button" tabIndex="0">
            <i className="bx bx-user-circle"></i>
            <span onClick={() => navigate("/profile")} >Mon compte</span>
            </div>
        </div>
      </div>

      <div className="content-area">
        <div className="left-panel-news">
          <div className="recent-sales">
            <div className="section-header">
              <h3 className="section-title">Mission pour les pompiers</h3>
            </div>

            <div className="form-news">
              <form onSubmit={handleSubmit}>
                <div className="mb-8">
                  <label className="label-news">Titre</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Entrer le titre de la mission"
                    className="input-news"
                  />
                </div>

                <div className="mb-4">
                  <label className="label-news">Description</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Entrer le texte de la mission"
                    rows="5"
                    className="input-news"
                  ></textarea>
                </div>
                <div className="mb-8">
                  <label className="label-news mr-8">Date de la mission :</label>
                  <DatePicker
                    selected={selectedDate}
                    value={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                    dateFormat="yyyy-MM-dd"
                    className="input-news"
                  />
                </div>

                <p>{error}</p>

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
            </div>
          </div>
        </div>

        <div className="right-panel-news">
          <h2 className="flex text-3xl">
            <FaTasks  className="newpaper-icon" /> Tâches
          </h2>
          <ul>
          {taskData.slice().reverse().map((item) => (  
            
            <li key={item.id} className="news-item">
                <div className="flex justify-between items-center gap-4">
                    <h3 className="news-title">{item.title}</h3>
                    <div className="flex gap-2 ml-auto">
                    <button
                      className="px-3 py-1 hover:scale-110 transition duration-300 p-2 rounded-full text-xl cursor-pointer"
                      onClick={() => handleEdit(item)}
                    >
                      ✎
                    </button>

                    <button 
                      className="px-3 py-1 hover:scale-110 transition duration-300 p-2 rounded-full text-xl cursor-pointer"
                      onClick={() => handleDelete(item._id)}
                    >
                      ✖
                    </button>

                    </div>
                </div>   
                <p className="news-content">
                    {item.content}<br />
                    <span className="text-sm text-gray-600">le {new Date(item.selectedDate).toLocaleDateString('en-CA')}</span>
                    </p>     
                <p className="news-date">🗓️ {new Date(item.submitted_at).toLocaleString()}</p>
                
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default News;
