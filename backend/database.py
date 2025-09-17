
import os
from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = "mongodb+srv://wyssem_db:Wissem0430a*@pfe-cluster.os0k6e7.mongodb.net/?retryWrites=true&w=majority&appName=pfe-cluster"
# MONGO_URL = os.getenv("MONGO_URL")
client = AsyncIOMotorClient(MONGO_URL, tls=True)

db = client["pfe"] 
users_collection = db["users"]
vacations_collection = db["vacations"]
posts_collection=db["posts"]
pdf_collection = db["pdfs"]
login_collection=db["login"]
taches_collection=db["taches"]
activity_collection=db["activity_collection"]
astreinte_collection=db["astreinte"]
archive_collection=db["archive"]
archivenews_collection=db["newsarchive"]
archiveVacations_collection=db["vacationarchive"]

def get_db():
    return db