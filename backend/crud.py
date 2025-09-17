
from bson import ObjectId
from database import users_collection,login_collection,archiveVacations_collection, vacations_collection,posts_collection,taches_collection,astreinte_collection,archive_collection,archivenews_collection
from schemas import Task, User, VacationRequest, Post
from datetime import datetime, timedelta
from fastapi import HTTPException, status



from passlib.context import CryptContext



def serialize_doc(doc):
    if doc:
        doc["_id"] = str(doc["_id"])  
    return doc

# Create user
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
async def create_user(user: User):
    user_dict = user.dict()
    result = await users_collection.insert_one(user_dict)
    hashed_password = pwd_context.hash(user.password)
    login={"matricule":user.matricule, "password":hashed_password}
    await login_collection.insert_one(login)
    user_dict["_id"] = str(result.inserted_id)
    return user_dict


async def delete_user(id: str):
    try:
        obj_id = ObjectId(id)  
    except:
        raise HTTPException(status_code=400, detail="ID invalide")

    result = await users_collection.delete_one({"_id": obj_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="employé non trouvé")
    
    return {"message": "employé supprimé avec succès"}



# Get user by cin
async def get_user(matricule: str):
    user = await users_collection.find_one({"matricule": matricule})
    return serialize_doc(user)

# Get all users
async def get_users():
    users = await users_collection.find().to_list(100)  
    return [serialize_doc(user) for user in users]

async def get_user_email(matricule: int):
    user = await users_collection.find_one({"matricule": matricule}, {"_id": 0, "email": 1})
    return user["email"] if user else None

import logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

#submit vacation
async def submit_vacation(matricule:str,vacation: VacationRequest):
    vacation_dict = vacation.dict(exclude_none=True)
    vacation_dict["submitted_at"] = datetime.now() 
    user=await users_collection.find_one({"matricule":matricule})
    
 
    result = await vacations_collection.insert_one(vacation_dict)

    vacation_dict["_id"] = str(result.inserted_id)
    return vacation_dict

async def get_vacations_by_user(matricule: str):
    vacations = await vacations_collection.find({"matricule": matricule}).to_list(length=None)  
    return [serialize_doc(vacation) for vacation in vacations]

async def getvacations():
    vacations = await vacations_collection.find().to_list(100)
    return [serialize_doc(vacation) for vacation in vacations]


async def get_cin(username:str):
    user = await users_collection.find_one({"username":username})
    return user["cin"]

async def get_department(matricule:str):
    user = await users_collection.find_one({"matricule":matricule})
    return {"department": user["department"]}

async def getvacationsdepartment(department:str):
    vacations = await vacations_collection.find({'department': department}).to_list(25)
    return [serialize_doc(vacation) for vacation in vacations]

async def create_post(post:Post):
    post_dict = post.dict()
    post_dict["submitted_at"] = datetime.utcnow()
    result = await posts_collection.insert_one(post_dict)
    post_dict["_id"] = str(result.inserted_id)
    return post_dict


async def get_posts():
    posts = await posts_collection.find().to_list(100)
    return [serialize_doc(post) for post in posts]


async def delete_post(post_id: str):
    try:
        obj_id = ObjectId(post_id)  # Convertir en ObjectId
    except:
        raise HTTPException(status_code=400, detail="ID invalide")

    result = await posts_collection.delete_one({"_id": obj_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post non trouvé")
    
    return {"message": "Post supprimé avec succès"}


async def create_tache(tache:Task):
    tache_dict = tache.dict()
    result = await taches_collection.insert_one(tache_dict)
    tache_dict["_id"] = str(result.inserted_id)
    return tache_dict



async def update_tache(_id: str, tache: Task): 
    tache_dict = tache.dict()  
    
    result = await taches_collection.update_one(
        { "_id": ObjectId(_id) },    
        { "$set": tache_dict }      
    )

    if result.modified_count == 1:
        return { "message": "Tâche mise à jour avec succès" }
    else:
        return { "message": "Aucune tâche mise à jour ou tâche introuvable" }

async def get_tache():
    tache = await taches_collection.find().to_list(100)
    return [serialize_doc(tache) for tache in tache]

async def get_archived_tache():
    old_tache = await archive_collection.find().to_list(length=None)
    return [serialize_doc(tache) for tache in old_tache]


async def get_archived_news():
    old_news = await archivenews_collection.find().to_list(length=None)
    return [serialize_doc(news) for news in old_news]


async def get_archived_vacations(department:str):
    old_vacations = await archiveVacations_collection.find({'department': department}).to_list(length=None)
    return [serialize_doc(vacations) for vacations in old_vacations]


async def delete_task(task_id: str):
    try:
        obj_id = ObjectId(task_id)  
    except:
        raise HTTPException(status_code=400, detail="ID invalide")

    result = await taches_collection.delete_one({"_id": obj_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="tache non trouvé")
    
    return {"message": "tache supprimé avec succès"}

async def get_astreinte():                                              
    astreintes = await astreinte_collection.find().to_list(100)  
    return [serialize_doc(astreinte) for astreinte in astreintes]


