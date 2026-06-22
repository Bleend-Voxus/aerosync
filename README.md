# 🚁 AeroSync

AeroSync es un sistema de simulación y control de drones que integra múltiples módulos de software para gestión de telemetría, simulación de vuelo, backend de control y un panel web de visualización.

---

## 📌 Descripción del proyecto

Este proyecto está compuesto por varios componentes:

- **Backend (Python):** Manejo de estado del dron, telemetría y lógica de misión.
- **Simulación (C++):** Motor de simulación del comportamiento del dron.
- **Frontend Web:** Interfaz básica en HTML, CSS y JavaScript.
- **Web Panel (PHP):** Panel de monitoreo y consulta de datos.
- **Base de datos:** Archivo SQL para estructura y persistencia de información.

---

## 🧠 Tecnologías utilizadas

- Python
- C++
- JavaScript
- HTML5 / CSS3
- PHP
- SQL
- Git & GitHub

---

## 📂 Estructura del proyecto

```
aerosync/
│
├── backend/
│ └── python/
│   ├── servidor.py
│   ├── telemetria.py
│   ├── estado.py
│   ├── modelos.py
│   ├── estado.json
│   └── mision.json
│
├── frontend/
│ ├── css/
│   └── style.css
│ └── js/
│   └── script.js
│
├── simulation/
│ └── C++/
│   ├── motor_dron.cpp
│   └── json.hpp
│
├── web-panel/
│ └── PHP/
│   ├── conexion.php
│   └── historial.php
│
├── aerosync.sql
├── index.html
└── .gitignore
```

---

## ⚙️ Funcionalidades principales

- Simulación del comportamiento de un dron
- Gestión de estados y misiones
- Envío y almacenamiento de telemetría
- Visualización de datos en panel web
- Integración de múltiples lenguajes en un solo sistema

---

## 🚀 Cómo ejecutar el proyecto

### Backend (Python)
```bash
cd backend/python
python servidor.py
Simulación (C++)

Compilar con:

g++ motor_dron.cpp -o motor
./motor
Frontend

Abrir:

index.html
Web Panel (PHP)

Requiere servidor local tipo XAMPP:

http://localhost/web-panel/PHP/
📌 Estado del proyecto

✔ Versión inicial funcional
✔ Estructura modular
✔ Integración multi-lenguaje
```
## 👨‍💻 Autor

Javier Quevedo
Proyecto académico / personal de programación y simulación de sistemas

## 📈 Mejoras futuras

API REST para comunicación entre módulos
Dashboard más avanzado en frontend
Base de datos real (MySQL/PostgreSQL)
Simulación física más realista
Comunicación en tiempo real (WebSockets)

## 📜 Licencia

Uso académico / educativo.
