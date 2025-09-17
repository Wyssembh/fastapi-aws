@echo off

echo Activation de l'environnement virtuel...
call C:\Users\User\projects\sql_alshemy\myvenv\Scripts\activate

echo Lancement du serveur FastAPI...
start cmd /k "cd /d C:\Users\User\projects\sql_alshemy && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Lancement du serveur React...
start cmd /k "cd /d C:\Users\User\projects\tsx\web-app && npm run dev"


echo Lancement du serveur ReactNative...
start cmd /k "cd /d C:\Users\User\Desktop\my-app && npm start && a"


