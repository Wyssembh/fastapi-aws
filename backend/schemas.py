
from typing import Optional
from pydantic import BaseModel, Field
from datetime import date, datetime



class User(BaseModel):
    username: str
    matricule: str
    password: Optional[str] = None
    lastname: Optional[str] = None
    date_naissance: Optional[str] = None
    poste: Optional[str] = None
    email: Optional[str] = None
    telephone: Optional[int] = None
    cin: Optional[int] = None
    address: Optional[str] = None
    department: Optional[str] = None


class VacationRequest(BaseModel):
    matricule:Optional[str] = None
    username:Optional[str] = None
    lastname: Optional[str] = None
    department: Optional[str] = None
    start_date: date
    end_date: date
    type: str
    submitted_at: datetime = datetime.now() 
    status: str = "pending"
    motif_refus:Optional[str] = None
    justification_url:Optional[str] = None
    

class Post(BaseModel):
    title: str
    content: str
    address: Optional[str] = None

class Task(BaseModel):
    title: str
    content: str   
    selectedDate: datetime   
    submitted_at: datetime = Field(default_factory=datetime.now)

    



