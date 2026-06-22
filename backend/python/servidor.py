import json
import asyncio
import subprocess
import os
import mysql.connector

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from modelos import Mision
from estado import estado_dron
from telemetria import generar_telemetria

# =========================
# PATHS ABSOLUTOS
# =========================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CPP_EXE = r"C:\Users\usuario\Desktop\Entrega de Programacion3\C++\motor_dron.exe"

MISION_PATH = os.path.join(BASE_DIR, "mision.json")

# =========================
# MYSQL — FREESQLDATABASE
# =========================

def conectar_mysql():

    return mysql.connector.connect(
        host     = "",
        port     = 3306,
        user     = "",
        password = "",
        database = ""
    )

def guardar_mision_mysql(datos: Mision):

    try:

        conn   = conectar_mysql()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO misiones
                (drone_id, waypoints, velocidad, altitud, estado)
            VALUES
                (%s, %s, %s, %s, %s)
        """, (
            datos.drone_id,
            len(datos.route),
            datos.speed,
            datos.altitude,
            "ENVIADA"
        ))

        conn.commit()
        cursor.close()
        conn.close()

        print("Misión guardada en MySQL")

    except Exception as e:

        print(f"ERROR MySQL: {e}")

# =========================
# FASTAPI
# =========================

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# =========================
# HEALTH
# =========================

@app.get("/api/health")
async def health_check():
    return {"estado": "online"}

# =========================
# MISIÓN
# =========================

@app.post("/api/mission")
async def recibir_mision(datos: Mision):

    print("\nMISIÓN RECIBIDA")
    print(datos)

    # =========================
    # GUARDAR MISIÓN EN JSON
    # =========================

    with open(MISION_PATH, "w", encoding="utf-8") as archivo:
        json.dump(datos.dict(), archivo, indent=4, ensure_ascii=False)

    # =========================
    # GUARDAR MISIÓN EN MYSQL
    # =========================

    guardar_mision_mysql(datos)

    # =========================
    # ESTADO
    # =========================

    estado_dron["velocidad"] = datos.speed
    estado_dron["altitud"]   = datos.altitude
    estado_dron["estado"]    = "AUTO"
    estado_dron["volando"]   = True

    # =========================
    # INICIAR C++
    # =========================

    try:

        subprocess.Popen(
            [CPP_EXE],
            cwd=os.path.dirname(CPP_EXE)
        )

        print("Motor C++ iniciado")

    except Exception as e:

        print(f"ERROR MOTOR C++: {e}")

        return {"error": "No se pudo iniciar el motor C++"}

    # =========================
    # RESPUESTA
    # =========================

    return {
        "mensaje"        : "MISSION uplink confirmed",
        "estado_dron"    : "ARMED",
        "bateria"        : estado_dron["bateria"],
        "signal"         : "STRONG",
        "waypoint_actual": estado_dron["waypoint_actual"],
        "gps"            : "LOCKED",
        "modo"           : "AUTO"
    }

# =========================
# WEBSOCKET
# =========================

@app.websocket("/ws/drone")
async def websocket_dron(websocket: WebSocket):

    await websocket.accept()
    print("WebSocket conectado")

    try:
        while True:

            telemetria = generar_telemetria()
            await websocket.send_json(telemetria)

            await asyncio.sleep(0.1)

    except Exception as e:
        print(f"ERROR WEBSOCKET: {e}")

    finally:
        print("WebSocket desconectado")