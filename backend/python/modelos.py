from pydantic import BaseModel
from typing import List


# =========================
# MODELO DE PUNTO
# =========================

class Punto(BaseModel):

    x: float
    y: float


# =========================
# MODELO DE MISIÓN
# =========================

class Mision(BaseModel):

    drone_id: str

    status: str

    speed: float

    altitude: float

    route: List[Punto]