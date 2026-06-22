#define _USE_MATH_DEFINES

#include <iostream>
#include <fstream>
#include <cmath>
#include <thread>
#include <chrono>
#include <filesystem>

#include "json.hpp"

using json = nlohmann::json;

// =========================
// ESTADO DEL DRON
// =========================

struct EstadoDron {

    double x = 0;
    double y = 0;

    double velocidad = 1;
    double bateria = 100;
    double angulo = 0;
    double altitud = 30;

    bool volando = false;

    int waypoint_actual = 1;

    std::string estado = "IDLE";
};

EstadoDron dron;

// =========================
// RUTAS ABSOLUTAS (CLAVE)
// =========================

const std::string MISION_PATH =
"C:/Users/usuario/Desktop/Entrega de Programacion3/python/mision.json";

const std::string ESTADO_PATH =
"C:/Users/usuario/Desktop/Entrega de Programacion3/python/estado.json";

// =========================
// GUARDAR ESTADO
// =========================

void guardar_estado() {

    json j;

    j["x"] = dron.x;
    j["y"] = dron.y;
    j["velocidad"] = dron.velocidad;
    j["bateria"] = dron.bateria;
    j["angulo"] = dron.angulo;
    j["altitud"] = dron.altitud;
    j["waypoint_actual"] = dron.waypoint_actual;
    j["estado"] = dron.estado;
    j["volando"] = dron.volando;

    std::ofstream archivo(ESTADO_PATH);

    if (!archivo.is_open()) {
        std::cout << "ERROR escribiendo estado.json\n";
        return;
    }

    archivo << j.dump(4);
}

// =========================
// MAIN LOOP
// =========================

int main() {

    std::cout << "Motor C++ iniciado..." << std::endl;

    std::ifstream archivo(MISION_PATH);

    if (!archivo.is_open()) {
        std::cout << "No se pudo abrir mision.json" << std::endl;
        return 1;
    }

    json mission;
    archivo >> mission;

    auto ruta = mission["route"];

    if (ruta.empty()) {
        std::cout << "Ruta vacia" << std::endl;
        return 1;
    }

    dron.velocidad = mission["speed"];
    dron.estado = "AUTO";
    dron.volando = true;

    dron.x = ruta[0]["x"];
    dron.y = ruta[0]["y"];

    guardar_estado();

    // =========================
    // LOOP PRINCIPAL
    // =========================

    while (dron.volando) {

        if (dron.waypoint_actual >= ruta.size()) {

            dron.estado = "COMPLETADO";
            dron.volando = false;

            guardar_estado();
            break;
        }

        auto objetivo = ruta[dron.waypoint_actual];

        double dx = objetivo["x"].get<double>() - dron.x;
        double dy = objetivo["y"].get<double>() - dron.y;

        double distancia = std::sqrt(dx * dx + dy * dy);

        // WAYPOINT ALCANZADO
        if (distancia < 3) {

            dron.waypoint_actual++;
            guardar_estado();

            std::this_thread::sleep_for(
                std::chrono::milliseconds(200)
            );

            continue;
        }

        // DIRECCIÓN
        double dir_x = dx / distancia;
        double dir_y = dy / distancia;

        // MOVIMIENTO
        dron.x += dir_x * dron.velocidad;
        dron.y += dir_y * dron.velocidad;

        // ÁNGULO
        dron.angulo = std::atan2(dy, dx) * 180 / M_PI;

        // BATERÍA
        dron.bateria -= 0.02;
        if (dron.bateria < 0) dron.bateria = 0;

        guardar_estado();

        std::this_thread::sleep_for(
            std::chrono::milliseconds(50)
        );
    }

    std::cout << "Misión completada" << std::endl;

    return 0;
}