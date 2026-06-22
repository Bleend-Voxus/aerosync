import json
import os
import time

from estado import estado_dron

# =========================
# RUTA DEL ESTADO EN DISCO
# (debe coincidir con ESTADO_PATH en motor_dron.cpp)
# =========================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

ESTADO_PATH = os.path.join(BASE_DIR, "estado.json")

# =========================
# ÚLTIMO ESTADO VÁLIDO
# (cache para evitar saltos cuando el JSON está corrupto)
# =========================

_ultimo_estado_valido = None


# =========================
# LEER ESTADO DESDE DISCO
# con reintentos para evitar condición de carrera
# =========================

def leer_estado_cpp():

    global _ultimo_estado_valido

    # Hasta 3 intentos con pausa corta entre ellos
    # por si C++ está escribiendo el archivo en ese momento
    for intento in range(3):

        try:

            with open(ESTADO_PATH, "r", encoding="utf-8") as archivo:
                contenido = archivo.read()

            estado = json.loads(contenido)

            # Validar que tenga los campos mínimos y que x,y sean números
            if (
                "x" in estado and
                "y" in estado and
                isinstance(estado["x"], (int, float)) and
                isinstance(estado["y"], (int, float))
            ):
                # Lectura válida: guardar en cache
                _ultimo_estado_valido = estado
                return estado

        except (FileNotFoundError, json.JSONDecodeError, OSError):

            # Archivo no existe o a medias: esperar y reintentar
            if intento < 2:
                time.sleep(0.005)  # 5ms entre reintentos

    # Todos los intentos fallaron:
    # devolver el último estado válido conocido (no x:0,y:0)
    return _ultimo_estado_valido


# =========================
# GENERAR TELEMETRÍA
# =========================

def generar_telemetria():

    estado_cpp = leer_estado_cpp()

    if estado_cpp:

        return {

            "x":
            estado_cpp.get("x", estado_dron["x"]),

            "y":
            estado_cpp.get("y", estado_dron["y"]),

            "bateria":
            estado_cpp.get("bateria", estado_dron["bateria"]),

            "velocidad":
            estado_cpp.get("velocidad", estado_dron["velocidad"]),

            "altitud":
            estado_cpp.get("altitud", estado_dron["altitud"]),

            "angulo":
            estado_cpp.get("angulo", estado_dron["angulo"]),

            "estado":
            estado_cpp.get("estado", estado_dron["estado"]),

            "waypoint_actual":
            estado_cpp.get("waypoint_actual", estado_dron["waypoint_actual"])

        }

    # Fallback: C++ aún no escribió nada válido
    return {

        "x":            estado_dron["x"],
        "y":            estado_dron["y"],
        "bateria":      estado_dron["bateria"],
        "velocidad":    estado_dron["velocidad"],
        "altitud":      estado_dron["altitud"],
        "angulo":       estado_dron["angulo"],
        "estado":       estado_dron["estado"],
        "waypoint_actual": estado_dron["waypoint_actual"]

    }