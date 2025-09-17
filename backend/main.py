
from collections import defaultdict
import datetime
import io
import urllib.parse
from fastapi import FastAPI, UploadFile, File, Form, Path, HTTPException, Depends
import random
import shutil
import string
from bson import ObjectId
from fastapi import FastAPI, File, HTTPException, UploadFile, WebSocket, WebSocketDisconnect, Path, Form, File, UploadFile,Request
from fastapi.params import Depends
from fastapi.security import OAuth2PasswordRequestForm
import hvac
from pymongo import MongoClient
from requests import Session
from schemas import Post, Task, User, VacationRequest
from crud import  get_archived_vacations, update_tache,create_post, create_tache, create_user, delete_post, delete_task, delete_user, get_astreinte, get_cin, get_department, get_posts, get_tache, get_user, get_user_email, get_users, get_vacations_by_user, submit_vacation,getvacations,getvacationsdepartment,get_archived_tache,get_archived_news
from motor.motor_asyncio import AsyncIOMotorClient
from database import pdf_collection, get_db, archiveVacations_collection,users_collection,vacations_collection , login_collection,activity_collection,astreinte_collection,taches_collection ,archive_collection,posts_collection,archivenews_collection
from typing import Dict, List,Optional
import motor.motor_asyncio
import logging
from fastapi.responses import HTMLResponse
from apscheduler.schedulers.asyncio import AsyncIOScheduler

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
import boto3
import os
from PIL import Image
import traceback
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException
import smtplib
import os
import tempfile
from email.message import EmailMessage
from fastapi import FastAPI, UploadFile, File, HTTPException
import boto3
from botocore.exceptions import NoCredentialsError
import os
import hvac

import urllib.parse
from fastapi import Depends
from typing import Optional
from fastapi import Depends, HTTPException, status
from jose import JWTError, jwt


app = FastAPI()

SMTP_SERVER = "smtp.gmail.com"  
SMTP_PORT = 587
SMTP_EMAIL = "wyssem.bouhamda@gmail.com" #address de l'expéditeur
SMTP_PASSWORD = "jyvr lwuc jrpi icln"  



async def send_conge_notification(user, email_recu, status, motif_refus=None):
    
    message = MIMEMultipart()
    message["From"] = SMTP_EMAIL
    message["To"] = email_recu
    message["Subject"] = "Mise à jour du statut de votre demande de congé"

    motif_text = f"\n\nMotif du refus : {motif_refus}" if status == "refusé" else ""

    body = f"""
    Bonjour {user.get("username", "Utilisateur")},

    Votre demande de congé a été mise à jour :
    - Statut : {status}
    {motif_text}
    Merci de prendre connaissance de cette mise à jour.

    Cordialement,
    Système de gestion des congés.
    """

    message.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()  # securiser la connexion
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.sendmail(SMTP_EMAIL, email_recu, message.as_string())
        server.quit()
        print("Email envoyé avec succès !")
    except Exception as e:
        print(f"Erreur lors de l'envoi du mail : {e}")

@app.get("/getdb/")
async def db():
    return get_db()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8000",
    "http://10.0.0.2:8000",
    
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  
    allow_methods=["*"], 
    allow_headers=["*"], 
)




@app.post("/users/")
async def create_user_api(user: User):
    return await create_user(user)

@app.get("/users/{matricule}")
async def get_user_api(matricule: str):
    user = await get_user(matricule)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.get("/users/")
async def get_users_api():
    return await get_users()

@app.delete("/users/{id}")
async def delete_user_api(id: str):
    return await  delete_user(id)

@app.get("/vacations")
async def get_vacation_api():
    return await getvacations()

@app.get("/vacations/{department}")
async def get_vacation_department(department:str):
    return await getvacationsdepartment(department)

@app.get("/get-department/{matricule}")
async def get_department_api(matricule:str):
    return await get_department(matricule)

@app.delete("/users/{matricule}/vacation/delete")
async def delete_vacation_api(matricule: str):
    vacation=vacations_collection.delete_one({"matricule": matricule})
    return {"message": "vacation deleted"}

@app.get("/users/{matricule}/vacations/")
async def get_vacations(matricule: str):
    return await get_vacations_by_user(matricule)


@app.post("/posts/")
async def create_post_api(post: Post):
    return await create_post(post)


@app.get("/posts/")
async def get_posts_api():
    return await get_posts()

@app.delete("/posts/{post_id}")
async def delete_post_api(post_id: str):
    return await delete_post(post_id)

from twilio.rest import Client

TWILIO_SID = "AC41cb294cb00b752bbb4e01ef0389091a"
TWILIO_TOKEN = "336aa39d25b2ebc37bef9e62764b3c9c"
TWILIO_PHONE = "+17345931442"  

async def send_conge_sms_notification(user, numero_recu, status, motif_refus=None):

    client = Client(TWILIO_SID, TWILIO_TOKEN)
    motif_text = f"\nMotif du refus: {motif_refus}" if status == "refusé" else ""
    message_body = (
        f"Bonjour {user.get('username', 'Utilisateur')},\n"
        f"Votre demande de congé a été mise à jour.\n"
        f"Statut: {status}"
        f"{motif_text}\n"
        f"Merci de prendre connaissance de cette mise à jour.\n"
        f"- Système de gestion des congés."
    )

    try:
        message = client.messages.create(
            body=message_body,
            from_=TWILIO_PHONE,
            to=numero_recu
        )
        print(f"SMS envoyé avec succès ! SID: {message.sid}")
    except Exception as e:
        print(f"Erreur lors de l'envoi du SMS : {e}")

class VacationRequestUpdate(BaseModel):
    status: str  
    motif_refus:str=None

@app.put("/users/{matricule}/vacation/status/{id}")
async def update_vacation_status(matricule: str,id:str, request: VacationRequestUpdate):
    if request.status not in ["pending", "accepté", "refusé"]:
        raise HTTPException(status_code=400, detail="Statut invalide. Utilisez 'pending', 'accepted' ou 'rejected'.")

    user = await users_collection.find_one({"matricule": matricule})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")

    email_recu = user.get("email")
    if not email_recu:
        raise HTTPException(status_code=404, detail="Email non trouvé pour cet utilisateur")

    update_fields = {"status": request.status}
    if request.status == "refusé":
        if not request.motif_refus:
            raise HTTPException(status_code=400, detail="Un motif est requis pour un refus.")
        update_fields["motif_refus"] = request.motif_refus

    try:
        object_id = ObjectId(id)
    except:
        raise HTTPException(status_code=400, detail="ID de congé invalide")

    result = await vacations_collection.update_one(
        {"_id": object_id, "matricule": matricule},   
        {"$set": update_fields}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Demande de congé non trouvée")
    telephone_number = "+216" + str(user.get("telephone"))
    print(telephone_number)
    await send_conge_notification(user, email_recu, request.status, request.motif_refus)
    #await send_conge_sms_notification(user, telephone_number , request.status, request.motif_refus)
    
    return {"mis a jour avec succées"}

async def send_tache_notification(user, email_recu, tache):
    username = user.get("username", "Utilisateur")
    title = tache.title
    description = tache.content
    date=tache.selectedDate
    message = MIMEMultipart()
    message["From"] = SMTP_EMAIL
    message["To"] = email_recu
    message["Subject"] = f"Nouvelle tâche : {title}"

    body = f"""
    Bonjour {username},

    Une nouvelle tâche le {date}  vous a été assignée :  

    {title}  
    {description}  


    Cordialement,  
    L'administration
    """

    message.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()  
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.sendmail(SMTP_EMAIL, email_recu, message.as_string())  
        server.quit()
        print(f"Email envoyé avec succès à {email_recu} !")
    except Exception as e:
        print(f"Erreur lors de l'envoi du mail à {email_recu} : {e}")

@app.post("/tasks")
async def send_tache_firefighters(tache: Task):
    firefighters = await users_collection.find({"department": "pompier"}).to_list(length=None)

    if not firefighters:
        raise HTTPException(status_code=404, detail="Aucun pompier trouvé")

    for user in firefighters:
        email_recu = user.get("email")
        if email_recu:  
            await send_tache_notification(user, email_recu, tache)
            logger.info("send tache notification succeed for %s",email_recu)
    return await create_tache(tache)


async def update_task_notification(user, email_recu, tache):
    username = user.get("username", "Utilisateur")
    title = tache.title
    description = tache.content
    date=tache.selectedDate
    message = MIMEMultipart()
    message["From"] = SMTP_EMAIL
    message["To"] = email_recu
    message["Subject"] = f"mise à jour de la tâche : {title}"

    body = f"""
    Bonjour {username},

    {title}  
     {description} 
     le {date}


    Cordialement,  
    L'administration
    """

    message.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()  
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.sendmail(SMTP_EMAIL, email_recu, message.as_string())  
        server.quit()
        print(f"Email envoyé avec succès à {email_recu} !")
    except Exception as e:
        print(f"Erreur lors de l'envoi du mail à {email_recu} : {e}")

@app.put("/tasks/{id}")
async def update_task(id:str,tache: Task):
    firefighters = await users_collection.find({"department": "pompier"}).to_list(length=None)

    if not firefighters:
        raise HTTPException(status_code=404, detail="Aucun pompier trouvé")
    for user in firefighters:
        email_recu = user.get("email")
        if email_recu:  
            await update_task_notification(user, email_recu, tache)
            logger.info("send tache notification succeed for %s",email_recu)
    return await update_tache(id,tache)

@app.get("/tasks")
async def get_taches():
    return await get_tache()


@app.delete("/tasks/{task_id}")
async def delete_tasks(task_id: str):
    return await delete_task(task_id)


async def archive_old_tasks():
    fifteen_days_ago = datetime.utcnow() - timedelta(days=15)
    cursor = taches_collection.find({
        "selectedDate": { "$lt": fifteen_days_ago }
    })

    old_tasks = []
    async for task in cursor:
        old_tasks.append(task)

    if old_tasks:
        await archive_collection.insert_many(old_tasks)
        ids_to_delete = [task["_id"] for task in old_tasks]
        await taches_collection.delete_many({ "_id": { "$in": ids_to_delete } })

    print(f"{len(old_tasks)} tâche(s) archivées.")

@app.on_event("startup")
async def archive_scheduler():
    scheduler = AsyncIOScheduler()
    scheduler.add_job(archive_old_tasks, "cron", hour=8, minute=0)  
    scheduler.start()

@app.get("/archived-tasks")
async def get_archived_taches():
    return await get_archived_tache()


async def archive_old_news():
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)

    cursor = posts_collection.find({
        "submitted_at": { "$lt": thirty_days_ago }
    })

  
    old_news = []
    async for news in cursor:
        old_news.append(news)

    if old_news:
        await archivenews_collection.insert_many(old_news)
        ids_to_delete = [news["_id"] for news in old_news]
        await posts_collection.delete_many({ "_id": { "$in": ids_to_delete } })

    print(f"{len(old_news)} actualité(s) archivées.")

@app.on_event("startup")
async def archivenews_scheduler():
    scheduler = AsyncIOScheduler()
    scheduler.add_job(archive_old_news, "cron", hour=8, minute=0)  
    scheduler.start()


@app.get("/archived-news")
async def get_archived_newss():
    return await get_archived_news()


async def archive_old_vacations():
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)

    cursor = vacations_collection.find({
        "submitted_at": { "$lt": thirty_days_ago }
    })
    old_vacations = []
    async for vacations in cursor:
        old_vacations.append(vacations)

    if old_vacations:
        await archiveVacations_collection.insert_many(old_vacations)
        ids_to_delete = [task["_id"] for task in old_vacations]
        await vacations_collection.delete_many({ "_id": { "$in": ids_to_delete } })

    print(f"{len(old_vacations)} congé(s) archivées.")

@app.on_event("startup")
async def archive_scheduler():
    scheduler = AsyncIOScheduler()
    scheduler.add_job(archive_old_vacations, "cron", hour=8, minute=0)  
    scheduler.start()

@app.get("/archived-vacations/{department}")
async def get_archived_taches(department: str):
    return await get_archived_vacations(department)


SECRET_KEY = "3545987645555ù54545fegr7"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class LoginModels(BaseModel):
    matricule :str
    password:str 


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    department: str

def create_access_token(data: dict, expires_delta: timedelta):
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@app.post("/register/employé")
async def register(request: LoginModels):
    existing_user = await login_collection.find_one({"matricule": request.matricule})
    if existing_user:
        raise HTTPException(status_code=400, detail="utilisateur existe déja")

    hashed_password = pwd_context.hash(request.password)
    
    user_data = {"username": request.username, "matricule": request.matricule, "password": hashed_password}
    await login_collection.insert_one(user_data)

    return {"message": "Utilisateur enregistré avec succès"}

@app.post("/login/employé", response_model=TokenResponse)
async def login(request: LoginModels):

    try:
        user = await login_collection.find_one({"matricule": request.matricule})
        if user is None:
            raise HTTPException(status_code=401, detail="Identifiants invalides")
        if "password" not in user:
            raise HTTPException(status_code=500, detail="Mot de passe manquant dans la base de données")

        if not pwd_context.verify(request.password, user["password"]):
            raise HTTPException(status_code=401, detail="Mot de passe incorrect")

        access_token = create_access_token(
            data={"matricule": user["matricule"]},
            expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        )

        user1 = await users_collection.find_one({"matricule": request.matricule})
        print(f"DEBUG - Utilisateur récupéré : {user1}")
        department = user1.get("department") if user1 else None
        print(f" Réponse envoyée par FastAPI : { {'access_token': access_token, 'department': department} }")

        activity_data = {
        "user_id": user1.get("matricule"),
        "action": "login" ,
        "timestamp": datetime.utcnow(),
         }
        b= await activity_collection.insert_one(activity_data)
        if b:
            print("insertion de l'activité avec succés")
        else:
            print("Erreur lors de l'insertion de l'activité")
        

        return {"access_token": access_token, "token_type": "bearer", "department": department, "matricule": user1.get("matricule")}
        
    except Exception as e:
        import traceback
        print("[ERREUR LOGIN]", traceback.format_exc())
        raise HTTPException(status_code=500, detail="Erreur serveur")


class LoginBoss(BaseModel):
    matricule :str
    password:str 

def verify_password(password: str) -> bool:
    if len(password) < 8:
        return False
    if not re.search(r"[A-Z]", password):
        return False
    if not re.search(r"\d", password):
        return False
    return True

@app.put("/register/boss")
async def register(request: LoginBoss):  
    user1 = await users_collection.find_one({"matricule": request.matricule})
    if not user1["poste"]=="chef service":
            raise HTTPException(status_code=401, detail="Vous n'êtes pas autorisé à vous connecter.")  
    

    if not verify_password(request.password):
            raise HTTPException(status_code=400, detail="Le nouveau mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre ")
    hashed_password = pwd_context.hash(request.password)

    user_data = {"password": request.password }
    _data = {"password": hashed_password}
    await login_collection.update_one(
    {"matricule": request.matricule},  
    {"$set": _data}) 
    await users_collection.update_one(
    {"matricule": request.matricule},  
    {"$set": user_data}                                
)
    return {"message": "Utilisateur enregistré avec succès"}

@app.post("/login/boss", response_model=TokenResponse)
async def login(request: LoginBoss):
    try:
        user = await login_collection.find_one({"matricule": request.matricule})
        user1 = await users_collection.find_one({"matricule": request.matricule})

        if user is None:
            raise HTTPException(status_code=401, detail="Identifiants invalides")

        if not pwd_context.verify(request.password, user["password"]):
            raise HTTPException(status_code=401, detail="Mot de passe incorrect")
        
        if not user1["poste"]=="chef service":
            raise HTTPException(status_code=401, detail="Vous n'êtes pas autorisé à vous connecter.")

        print(f"DEBUG - Utilisateur trouvé : {user}")

        access_token = create_access_token(
            data={"matricule": user["matricule"]},
            expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        )


        if "department" not in user1:
            raise HTTPException(status_code=404, detail="Département non trouvé pour cet utilisateur")

        department = user1["department"]
        matricule = user1["matricule"]
        response = {"access_token": access_token, "token_type": "bearer", "department": department , "matricule": matricule}
        print(f"DEBUG - Réponse envoyée : {response}")
        return response

    except Exception as e:
        print(f"ERREUR - {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erreur serveur: {str(e)}")


from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
import re

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

class UpdatePasswordModel(BaseModel):
    old_password: str
    new_password: str



@app.put("/update-password/")
async def update_password(
    request: UpdatePasswordModel,
    token: str = Depends(oauth2_scheme)
):
    try:
        print("Token received:", token) 
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        matricule = payload.get("matricule")

        if matricule is None:
            raise HTTPException(status_code=401, detail="Token invalide")
        
        user = await login_collection.find_one({"matricule": matricule})
        if user is None:
            raise HTTPException(status_code=404, detail="Utilisateur introuvable")

        if not pwd_context.verify(request.old_password, user["password"]):
            raise HTTPException(status_code=400, detail="Ancien mot de passe incorrect")
        
        if not verify_password(request.new_password):
            raise HTTPException(status_code=400, detail="Le nouveau mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre ")
        hashed_new_password = pwd_context.hash(request.new_password)

        await login_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": hashed_new_password}}
        )
        await users_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": request.new_password}} )

        return {"message": "Mot de passe mis à jour avec succès"}

    except jwt.ExpiredSignatureError:
        print("Token expired")
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        print("Invalid token")
        raise HTTPException(status_code=401, detail="Token invalide")
    except Exception as e:
        print("Error occurred:", str(e))
        raise HTTPException(status_code=500, detail="Erreur interne du serveur")

class PasswordResetRequest(BaseModel):
    email: str


def generate_reset_token(matricule: str):
    payload = {
        "matricule": matricule,
        "exp": datetime.utcnow() + timedelta(minutes=10)  # expiration dans 10 minutes
    }

    print("zzzzzzzzzzzzzzzzzzzzzz: ", payload)
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


def send_reset_email(to_email: str, token: str):
    msg = MIMEMultipart()
    msg['From'] = SMTP_EMAIL
    msg['To'] = to_email
    msg['Subject'] = 'Réinitialisation de votre mot de passe'
    reset_link = f"http://10.0.2.2:8000/reset-password/{token}"
    body=f"Pour réinitialiser votre mot de passe, cliquez ici : {reset_link} "
    msg.attach(MIMEText(body, 'plain'))

    try:
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls() 
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.sendmail(SMTP_EMAIL, to_email, msg.as_string())
            print(f"Email envoyé à {to_email}")
    except Exception as e:
        print(f"Erreur lors de l'envoi de l'email: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'envoi de l'email")


@app.post("/forgot-password/")
async def forgot_password(request: PasswordResetRequest):
    email = request.email
    user = await users_collection.find_one({"email": email})
    matricule=user["matricule"]
    if user:
        token = generate_reset_token(matricule)

    send_reset_email(email, token)
    return {"message": "Un email de réinitialisation a été envoyé."}


@app.get("/reset-password/{token}", response_class=HTMLResponse)
async def reset_password_form(token: str):
    return f"""
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Réinitialisation du mot de passe</title>
        <style>
          body {{
            font-family: Arial, sans-serif;
            background-color: #008080;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }}
          form {{
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 40px 40px rgba(0,0,0,0.1);
            width: 300px;
          }}
          h2 {{
            text-align: center;
            margin-bottom: 20px;
          }}
          label {{
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
          }}
          input[type="text"] {{
            width: 100%;
            padding: 10px;
            margin-bottom: 15px;
            border: 1px solid #ccc;
            border-radius: 4px;
          }}
          button {{
            width: 100%;
            padding: 10px;
            background: #007BFF;
            border: none;
            color: #fff;
            border-radius: 4px;
            cursor: pointer;
          }}
          button:hover {{
            background: #0056b3;
          }}
          ul {{
            list-style-type: none;
            padding: 0;
            margin-bottom: 15px;
            
          }}
          li {{
            margin-bottom: 5px;
            color: red; 
          }}
        </style>
      </head>
      <body>
        <form action="/reset-password/{token}" method="post" id="resetForm">
          <h2>Réinitialisation du mot de passe</h2>
          <label for="new_password">Nouveau mot de passe :</label>
          <input type="text" id="new_password" name="new_password" required>
          <label for="confirm_password">Confirmer le mot de passe :</label>
          <input type="text" id="confirm_password" name="confirm_password" required>
          
          <ul id="passwordConditions">
            <li id="condLength">Le mot de passe doit contenir au moins 8 caractères.</li>
            <li id="condUpper">Le mot de passe doit contenir au moins une majuscule.</li>
            <li id="condDigit">Le mot de passe doit contenir au moins un chiffre.</li>
            <li id="condMatch">Les mots de passe doivent correspondre.</li>
          </ul>
          
          <button type="submit">Réinitialiser</button>
        </form>
        <script>
          const newPasswordField = document.getElementById("new_password");
          const confirmPasswordField = document.getElementById("confirm_password");

          function checkConditions() {{
              const password = newPasswordField.value;
              const confirmPassword = confirmPasswordField.value;
              
              const condLength = document.getElementById("condLength");
              if(password.length >= 8) {{
                  condLength.style.display = "none"; 
              }} else {{
                  condLength.style.display = "list-item";
              }}

              const condUpper = document.getElementById("condUpper");
              if(/[A-Z]/.test(password)) {{
                  condUpper.style.display = "none";
              }} else {{
                  condUpper.style.display = "list-item";
              }}

              const condDigit = document.getElementById("condDigit");
              if(/\\d/.test(password)) {{
                  condDigit.style.display = "none";
              }} else {{
                  condDigit.style.display = "list-item";
              }}

              const condMatch = document.getElementById("condMatch");
              if(password !== "" && password === confirmPassword) {{
                  condMatch.style.display = "none";
              }} else {{
                  condMatch.style.display = "list-item";
              }}
          }}

          newPasswordField.addEventListener("input", checkConditions);
          confirmPasswordField.addEventListener("input", checkConditions);
          
          checkConditions();
        </script>
      </body>
    </html>
    """

@app.post("/reset-password/{token}", response_class=HTMLResponse)
async def reset_password(
    token: str,
    new_password: str = Form(...),
    confirm_password: str = Form(...)
):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        matricule = payload.get("matricule")

        if matricule is None:
            raise HTTPException(status_code=401, detail="Token invalide")

        user = await login_collection.find_one({"matricule": matricule})
        if user is None:
            raise HTTPException(status_code=404, detail="Utilisateur introuvable")

        if new_password != confirm_password:
            raise HTTPException(status_code=400, detail="Les mots de passe ne correspondent pas")

        if not verify_password(new_password):
            raise HTTPException(status_code=400, detail="Le nouveau mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre")

        hashed_new_password = pwd_context.hash(new_password)

        await login_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": hashed_new_password}}
        )
        await users_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": new_password}}  
        )

        return HTMLResponse("""
            <script>
            alert('Mot de passe réinitialisé avec succès ! Rendez-vous sur votre application mobile.');
            </script>
        """)
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail="Erreur interne du serveur")


def send_reset_email_boss(to_email: str, token: str):
    msg = MIMEMultipart()
    msg['From'] = SMTP_EMAIL
    msg['To'] = to_email
    msg['Subject'] = 'Réinitialisation de votre mot de passe'
    reset_link = f"http://localhost:8000/reset-password/boss/{token}"
    body=f"Pour réinitialiser votre mot de passe, cliquez sur ce lien : {reset_link} "
    msg.attach(MIMEText(body, 'plain'))

    try:
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls() 
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.sendmail(SMTP_EMAIL, to_email, msg.as_string())
            print(f"Email envoyé à {to_email}")
    except Exception as e:
        print(f"Erreur lors de l'envoi de l'email: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'envoi de l'email")

@app.post("/forgot-password/boss")
async def forgot_password(request: PasswordResetRequest):
    email = request.email
    user = await users_collection.find_one({"email": email})
    matricule=user["matricule"]
    if user:
        token = generate_reset_token(matricule)

    send_reset_email_boss(email, token)
    return {"message": "Un email de réinitialisation a été envoyé."}


@app.get("/reset-password/boss/{token}", response_class=HTMLResponse)
async def reset_password_form(token: str):
    return f"""
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Réinitialisation du mot de passe</title>
        <style>
          body {{
            font-family: Arial, sans-serif;
            background-color: #008080;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }}
          form {{
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 40px 40px rgba(0,0,0,0.1);
            width: 300px;
          }}
          h2 {{
            text-align: center;
            margin-bottom: 20px;
          }}
          label {{
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
          }}
          input[type="text"] {{
            width: 100%;
            padding: 10px;
            margin-bottom: 15px;
            border: 1px solid #ccc;
            border-radius: 4px;
          }}
          button {{
            width: 100%;
            padding: 10px;
            background: #007BFF;
            border: none;
            color: #fff;
            border-radius: 4px;
            cursor: pointer;
          }}
          button:hover {{
            background: #0056b3;
          }}
          ul {{
            list-style-type: none;
            padding: 0;
            margin-bottom: 15px;
            
          }}
          li {{
            margin-bottom: 5px;
            color: red; 
          }}
        </style>
      </head>
      <body>
        <form action="/reset-password/boss/{token}" method="post" id="resetForm">
          <h2>Réinitialisation du mot de passe</h2>
          <label for="new_password">Nouveau mot de passe :</label>
          <input type="text" id="new_password" name="new_password" required>
          <label for="confirm_password">Confirmer le mot de passe :</label>
          <input type="text" id="confirm_password" name="confirm_password" required>
          
          <ul id="passwordConditions">
            <li id="condLength">Le mot de passe doit contenir au moins 8 caractères.</li>
            <li id="condUpper">Le mot de passe doit contenir au moins une majuscule.</li>
            <li id="condDigit">Le mot de passe doit contenir au moins un chiffre.</li>
            <li id="condMatch">Les mots de passe doivent correspondre.</li>
          </ul>
          
          <button type="submit">Réinitialiser</button>
        </form>
        <script>
          const newPasswordField = document.getElementById("new_password");
          const confirmPasswordField = document.getElementById("confirm_password");

          function checkConditions() {{
              const password = newPasswordField.value;
              const confirmPassword = confirmPasswordField.value;
              
              const condLength = document.getElementById("condLength");
              if(password.length >= 8) {{
                  condLength.style.display = "none"; // message rejeté
              }} else {{
                  condLength.style.display = "list-item";
              }}

              const condUpper = document.getElementById("condUpper");
              if(/[A-Z]/.test(password)) {{
                  condUpper.style.display = "none";
              }} else {{
                  condUpper.style.display = "list-item";
              }}

              const condDigit = document.getElementById("condDigit");
              if(/\\d/.test(password)) {{
                  condDigit.style.display = "none";
              }} else {{
                  condDigit.style.display = "list-item";
              }}

              const condMatch = document.getElementById("condMatch");
              if(password !== "" && password === confirmPassword) {{
                  condMatch.style.display = "none";
              }} else {{
                  condMatch.style.display = "list-item";
              }}
          }}

          newPasswordField.addEventListener("input", checkConditions);
          confirmPasswordField.addEventListener("input", checkConditions);
          
          checkConditions();
        </script>
        
      </body>
    </html>
    """


@app.post("/reset-password/boss/{token}", response_class=HTMLResponse)
async def reset_password(
    token: str,
    new_password: str = Form(...),
    confirm_password: str = Form(...)
):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        matricule = payload.get("matricule")

        if matricule is None:
            raise HTTPException(status_code=401, detail="Token invalide")

        user = await login_collection.find_one({"matricule": matricule})
        if user is None:
            raise HTTPException(status_code=404, detail="Utilisateur introuvable")

        if new_password != confirm_password:
            raise HTTPException(status_code=400, detail="Les mots de passe ne correspondent pas")

        if not verify_password(new_password):
            raise HTTPException(status_code=400, detail="Le nouveau mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre")

        hashed_new_password = pwd_context.hash(new_password)

        await login_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": hashed_new_password}}
        )
        await users_collection.update_one(
            {"matricule": matricule},
            {"$set": {"password": new_password}}  
        )

        return HTMLResponse("""
            <script>
            alert('Mot de passe réinitialisé avec succès ! Rendez-vous sur votre Dashboard.');
            </script>
        """)
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail="Erreur interne du serveur")

import requests
from email.message import EmailMessage
import mimetypes
import smtplib

def send_email_tservice(pdf_url, pdf_filename, email_recu):
    try:
        # Télécharger le PDF depuis l'URL
        response = requests.get(pdf_url)
        response.raise_for_status()  
        pdf_data = response.content

        msg = EmailMessage()
        msg["Subject"] = "Tableau de Service disponible"
        msg["From"] = SMTP_EMAIL
        msg["To"] = email_recu
        msg.set_content("""\
        Bonjour,
        Veuillez trouver ci-joint votre tableau de service.
        Cordialement.
        """)

        maintype, subtype = mimetypes.guess_type(pdf_filename)[0].split('/')

        # Ajouter la pièce jointe
        msg.add_attachment(pdf_data, maintype=maintype, subtype=subtype, filename=pdf_filename)

        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.send_message(msg)

        print("Email envoyé avec pièce jointe téléchargée depuis l'URL.")

    except Exception as e:
        print(f"Erreur d'envoi d'email : {e}")


def send_astreinte_email(pdf_path, pdf_filename,email_recu):
    try:
        response = requests.get(pdf_path)
        response.raise_for_status()  
        pdf_data = response.content

        msg = EmailMessage()
        msg["Subject"] = "Tableau d'astreinte disponible"
        msg["From"] = SMTP_EMAIL
        msg["To"] = email_recu
        msg.set_content("""\
        Bonjour,
        Veuillez trouver ci-joint votre tableau d'astreinte.
        Cordialement.
        """)

        maintype, subtype = mimetypes.guess_type(pdf_filename)[0].split('/')

        msg.add_attachment(pdf_data, maintype=maintype, subtype=subtype, filename=pdf_filename)

        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.send_message(msg)

        print("Email envoyé avec pièce jointe téléchargée depuis l'URL.")

    except Exception as e:
        print(f"Erreur d'envoi d'email : {e}")


VAULT_ADDR = "http://127.0.0.1:8200/"
VAULT_TOKEN = "hvs.QGhgAc8QHUJxNqd5sc0oYMrC"  

#VAULT_TOKEN = os.getenv("VAULT_TOKEN")
def get_aws_data(path):
    try:
        client = hvac.Client(url=VAULT_ADDR, token=VAULT_TOKEN)
        
        if not client.is_authenticated():
            raise Exception("Vault authentication failed.")
        
        secret = client.secrets.kv.v2.read_secret_version(path=path)
        
        return secret["data"]["data"]  
    except Exception as e:
        print(f"Error retrieving secret data: {e}")
        return None

secret_data = get_aws_data("wiss")
#AWS_ACCESS_KEY="AKIART2WAVLUNXUX5XXW"#secret_data["access_key"]
#AWS_SECRET_KEY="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"#secret_data["secret_key"]

from dotenv import load_dotenv
import os

load_dotenv()

AWS_ACCESS_KEY=os.getenv("AWS_ACCESS_KEY")
AWS_SECRET_KEY=os.getenv("AWS_SECRET_KEY")
if secret_data:
    print(AWS_ACCESS_KEY)

else:
    print("Failed to retrieve secret data.")



service_BUCKET_NAME = "tableau-de-service-oaca"
astreinte_BUCKET_NAME="tableau-astreinte-oaca"
AWS_REGION = "eu-west-1" 

s3_client = boto3.client(
    "s3",
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY,
    region_name=AWS_REGION
)

@app.post("/upload/{department}")
async def upload_pdf(department:str,file: UploadFile = File(...), background_tasks: BackgroundTasks = BackgroundTasks()):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Seuls les fichiers PDF sont autorisés")
    sanitized_filename = file.filename.replace(" ", "_")
    encoded_filename = urllib.parse.quote(sanitized_filename)   
    department_file_name = f"{department}_{encoded_filename}"

    try:
        s3_client.upload_fileobj(    
            file.file,
            service_BUCKET_NAME,
            department_file_name,
            ExtraArgs={"ContentType": "application/pdf", 'ACL': 'public-read'}
        )
        file_url = f"https://{service_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{department_file_name}"

        users = await users_collection.find({"department": department}).to_list(length=None)
        for user in users:
             email_recu = user.get("email")
             background_tasks.add_task( send_email_tservice, file_url , encoded_filename,email_recu)
             logger.info("pdf envoyée avec succès pour l'utilisateur : %s", email_recu)

        return file_url
        
        
    
    except NoCredentialsError:
        raise HTTPException(status_code=500, detail="Problème d'authentification avec AWS S3")
    


@app.get("/latest-pdf/{department}")
async def get_latest_pdf_by_department(department: str):

    try:
        response = s3_client.list_objects_v2(Bucket=service_BUCKET_NAME, Prefix=f"{department}_")
        if "Contents" not in response:
            raise HTTPException(status_code=404, detail="Aucun fichier trouvé")

        latest_file = max(response["Contents"], key=lambda x: x["LastModified"])
        file_url = f"https://{service_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{latest_file['Key']}"
        return {"url": file_url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload-astreinte/{department}")
async def upload_pdf(department:str,file: UploadFile = File(...), background_tasks: BackgroundTasks = BackgroundTasks()):

    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Seuls les fichiers PDF sont autorisés")
    sanitized_filename = file.filename.replace(" ", "_")
    encoded_filename = urllib.parse.quote(sanitized_filename)   
    department_file_name = f"{department}_{encoded_filename}"

    try:
        s3_client.upload_fileobj(
            file.file,
            astreinte_BUCKET_NAME,
            department_file_name,
            ExtraArgs={"ContentType": "application/pdf", 'ACL': 'public-read'}
        )

 
        file_url = f"https://{astreinte_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{department_file_name}"
    
        users = await users_collection.find({"department": department}).to_list(length=None)

        if not users:
            raise HTTPException(status_code=404, detail="Aucun utilisateur trouvé")

        try:
            for user in users:
                email_recu = user.get("email")
                background_tasks.add_task(send_astreinte_email, file_url, sanitized_filename, email_recu)
                logger.info("PDF envoyé avec succès pour l'utilisateur : %s", email_recu)

            return {"message": "Fichier uploadé avec succès et email envoyé", "url": file_url}

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'upload: {str(e)}")


@app.get("/latest-pdf/astreinte/{department}")
async def get_latest_pdf(department:str):
    try:
        response = s3_client.list_objects_v2(Bucket=astreinte_BUCKET_NAME, Prefix=f"{department}_")
        if "Contents" not in response:
            raise HTTPException(status_code=404, detail="Aucun fichier trouvé")

        last_file = max(response["Contents"], key=lambda x: x["LastModified"])
        file_url = f"https://{astreinte_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{last_file['Key']}"
        return {"url": file_url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.post("/submit-vacation/{matricule}")
async def submit_vacation_api(
    matricule: str = Path(...),
    start_date: str = Form(...),
    end_date: str = Form(...),
    type: str = Form(...),
    file: Optional[UploadFile] = File(None)
):
    vacation_dict = {
        "start_date": start_date,
        "end_date": end_date,
        "type": type,
        "submitted_at": datetime.now(),
        "status": "en cours"
    }

    user = await users_collection.find_one({"matricule": matricule})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")

    existing_vacation = await vacations_collection.find_one({
        "matricule": matricule,
        "start_date": start_date,
        "end_date": end_date,
        "type": type
    })

    if existing_vacation:
        raise HTTPException(status_code=409, detail="Demande de congé déjà existante.")
    if end_date < start_date :
        raise HTTPException(status_code=401, detail="La date de fin ne peut pas être antérieure à la date de début.")
    vacation_dict.update({
        "matricule": user["matricule"],
        "username": user["username"],
        "lastname": user["lastname"],
        "department": user["department"]
    })

   
    if file:
        file_extension = file.filename.split(".")[-1].lower()
        if file_extension not in ["jpg", "jpeg", "png"]:
            raise HTTPException(status_code=422, detail="Type de fichier non autorisé.")

        try:
            contents = await file.read() 
            import io
            file_object = io.BytesIO(contents)
           # image = Image.open(file.file)
            """
            image = image.convert("RGB")

            max_size = (5024, 5024)
            image.thumbnail(max_size, Image.Resampling.LANCZOS)

            compressed_image_io = io.BytesIO()
            if file_extension in ["jpg", "jpeg"]:
                image.save(compressed_image_io, format="JPEG", quality=100)
            elif file_extension == "png":
                image.save(compressed_image_io, format="PNG", optimize=True)

            compressed_image_io.seek(0)
            """
            file_key = f"justificatifs/{matricule}_{int(datetime.now().timestamp())}.{file_extension}"

            s3_client.upload_fileobj(
                file_object,
                service_BUCKET_NAME,
                file_key,
                ExtraArgs={"ACL": "public-read", "ContentType": file.content_type}
            )

            file_url = f"https://{service_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{file_key}"
            vacation_dict["justification_url"] = file_url

        except Exception as e:
            print("🚨 Une erreur s’est produite lors de l’upload ou la compression :")
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Erreur interne : {str(e)}")

    result = await vacations_collection.insert_one(vacation_dict)
    vacation_dict["_id"] = str(result.inserted_id)

    return vacation_dict




@app.get("/stats/{department}")
async def get_statistics(department: str):
    today = datetime.utcnow()
    pending_leaves = await vacations_collection.count_documents({
        "$and": [
            {"status": "en cours"},
            {"department": department}
        ]
    })
    return {
        "pending_leaves": pending_leaves,
    }

@app.get("/usage-stats")
async def get_weekly_usage():
    today = datetime.utcnow()
    last_week = today - timedelta(days=7)
    pipeline = [
        {
            "$match": {
                "timestamp": {"$gte": last_week}, 
                "action": "login"
            }
        },
        {
            "$project": {
                "day": {
                    "$dateToString": {"format": "%Y-%m-%d", "date": "$timestamp"}
                }
            }
        },
        {
            "$group": {"_id": "$day", "count": {"$sum": 1}}
        },
        {
            "$sort": {"_id": 1}
        }
    ]

    usage_data = await activity_collection.aggregate(pipeline).to_list(length=7)

    usage_dict = {entry["_id"]: entry["count"] for entry in usage_data}

    stats = []
    for i in range(7):
        day = (last_week + timedelta(days=i)).strftime("%Y-%m-%d")
        stats.append({"date": day, "users": usage_dict.get(day, 0)})

    return stats

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import locale

locale.setlocale(locale.LC_TIME, 'fr_FR.UTF-8')

async def envoyer_email_rappel(user, email_recu, titre, date_prevue):
    if isinstance(date_prevue, str):
        date_obj = datetime.strptime(date_prevue, "%Y-%m-%d") 
    else:
        date_obj = date_prevue

    date_formatee = date_obj.strftime("%A %d %B %Y").capitalize()  # "Lundi 05 mai 2025"

    
    message = MIMEMultipart()
    message["From"] = SMTP_EMAIL
    message["To"] = email_recu
    message["Subject"] = "Rappel : tâche prévue demain"


    body = f"""
    Bonjour {user.get("username", "Utilisateur")},

    Ceci est un rappel que la tâche **{titre}** est prévue pour le {date_formatee}.

    Bonne journée !

    """

    message.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls() 
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.sendmail(SMTP_EMAIL, email_recu, message.as_string()) 
        server.quit()
        print("Email envoyé avec succès !")
    except Exception as e:
        print(f"Erreur lors de l'envoi du mail : {e}")


async def envoyer_rappel():
    today = datetime.now().date()
    target_date = today + timedelta(days=1)

    start = datetime.combine(target_date, datetime.min.time())
    end = datetime.combine(target_date, datetime.max.time())

    taches = await taches_collection.find({
        "selectedDate": {"$gte": start, "$lte": end}
    }).to_list(length=100)
    logger.info("Nombre de tâches pour %s : %d", target_date, len(taches))


    firefighters = await users_collection.find({"department": "pompier"}).to_list(length=None)
    if not firefighters:
        raise HTTPException(status_code=404, detail="Aucun pompier trouvé")
    else:
        for f in firefighters:
            logger.info("Pompier trouvé : %s (%s)", f.get("username"), f.get("email"))

    for tache in taches:
        titre = tache.get("title", "Tâche sans titre")
        date_prevue = tache.get("selectedDate")

        for user in firefighters:
            email_recu = user.get("email")
            if email_recu:  
                await envoyer_email_rappel(user, email_recu, titre,date_prevue)
                logger.info("send rappel notification succeed for %s",email_recu)

        await taches_collection.update_one(
                    {"_id": tache["_id"]},
                    {"$set": {
                        "rappel_envoye": True,
                        "rappel_envoye_at": datetime.now()
                    }}
                )

        tache["_id"] = str(tache["_id"])  


@app.get("/rappels/")
async def get_rappel():
    today = datetime.now().date()
    target_date = today + timedelta(days=1)

    start = datetime.combine(today, datetime.min.time())
    end = datetime.combine(target_date, datetime.max.time())
    
    taches = await taches_collection.find({
            "selectedDate": {"$gte": start, "$lte": end},
    }).to_list(length=100)

    for tache in taches:
            tache["_id"] = str(tache["_id"])

    return taches


@app.on_event("startup")
async def start_scheduler():
    scheduler = AsyncIOScheduler()
    scheduler.add_job(envoyer_rappel, "cron", hour=8, minute=0)  
    scheduler.start()
import uvicorn
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000)

@app.get("/")
def get_hello():
    return ("hello world!")
