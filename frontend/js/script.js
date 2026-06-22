// =========================
// API
// =========================

const URL_API =
  "https://veal-circular-porridge.ngrok-free.dev";


// =========================
// WEBSOCKET
// =========================

const URL_WEBSOCKET =
  URL_API.replace(
    "https",
    "wss"
  ) + "/ws/drone";

let socket = null;


// =========================
// ELEMENTOS
// =========================

// MAPA

const mapa =
  document.getElementById('mapa');

const dron =
  document.getElementById('dron');


// =========================
// TELEMETRÍA PRINCIPAL
// =========================

const textoBateria =
  document.getElementById('bateria');

const textoVelocidad =
  document.getElementById('velocidad');

const textoAltitud =
  document.getElementById('altitud');

const textoEstado =
  document.getElementById('estado');

const contadorWaypoints =
  document.getElementById(
    'contador-waypoints'
  );


// =========================
// TELEMETRÍA AVANZADA
// =========================

// GPS

const textoLatitud =
  document.getElementById(
    'latitud'
  );

const textoLongitud =
  document.getElementById(
    'longitud'
  );

// DISTANCIA

const textoDistancia =
  document.getElementById(
    'distancia'
  );

// SEÑAL

const textoSenal =
  document.getElementById(
    'senal'
  );

// ÁNGULO

const textoAngulo =
  document.getElementById(
    'angulo'
  );

const indicadorAngulo =
  document.getElementById(
    'indicador-angulo'
  );

// BATERÍA VISUAL

const nivelBateria =
  document.getElementById(
    'nivel-bateria'
  );


// =========================
// LOGS
// =========================

const contenedorLogs =
  document.getElementById(
    'contenedor-logs'
  );


// =========================
// BOTONES
// =========================

const botonIniciar =
  document.getElementById(
    'boton-iniciar'
  );

const botonDetener =
  document.getElementById(
    'boton-detener'
  );

const botonConectar =
  document.getElementById(
    'boton-conectar'
  );


// =========================
// ESTADO DE CONEXIÓN
// =========================

const estadoConexion =
  document.getElementById(
    'estado-conexion'
  );


// =========================
// DATOS DE MISIÓN
// =========================

let waypoints = [];

let lineas = [];


// =========================
// ESTADO DEL DRON
// =========================

const estadoDron = {

  status: 'INACTIVO',

  battery: 100,

  speed: 2,

  altitude: 32,

  currentWaypoint: 0,

  // FIX: campo separado para el ángulo real del dron
  angle: 0,

  flying: false

};


// =========================
// POSICIÓN DEL DRON
// =========================

let dronX = 0;
let dronY = 0;

// FIX: Bandera para saber si la misión ya arrancó y el dron
// tiene una posición válida proveniente del backend
let misionIniciada = false;


// =========================
// ESTADO DE CONEXIÓN
// =========================

function establecerConexion() {

  estadoConexion.textContent =
    '● CONECTADO';

  estadoConexion.classList.remove(
    'desconectado'
  );

  estadoConexion.classList.add(
    'conectado'
  );

}

function establecerDesconexion() {

  estadoConexion.textContent =
    '● DESCONECTADO';

  estadoConexion.classList.remove(
    'conectado'
  );

  estadoConexion.classList.add(
    'desconectado'
  );

}


// =========================
// CONECTAR WEBSOCKET
// =========================

function conectarWebSocket() {

  socket = new WebSocket(URL_WEBSOCKET);

  // =========================
  // ABRIR CONEXIÓN
  // =========================

  socket.onopen = () => {

    agregarLog(
      'Telemetría en tiempo real conectada'
    );

  };

  // =========================
  // RECIBIR TELEMETRÍA
  // =========================

  socket.onmessage = (evento) => {

    const datos =
      JSON.parse(evento.data);

    console.log(
      'TELEMETRÍA:',
      datos
    );

    // =========================
    // ACTUALIZAR ESTADO
    // =========================

    estadoDron.battery =
      datos.bateria;

    estadoDron.speed =
      datos.velocidad;

    estadoDron.altitude =
      datos.altitud;

    estadoDron.status =
      datos.estado;

    estadoDron.currentWaypoint =
      datos.waypoint_actual;

    // FIX: leer el ángulo real desde el campo correcto del backend
    estadoDron.angle =
      datos.angulo ?? 0;

    // =========================
    // POSICIÓN
    // =========================

    // FIX: solo mover el dron visualmente si la misión ya inició
    // (el backend envía x=0, y=0 antes de que C++ arranque)
    if (misionIniciada) {

      dronX = datos.x;
      dronY = datos.y;

      // =========================
      // POSICIÓN DEL DRON EN EL DOM
      // =========================

      dron.style.left =
        dronX + 'px';

      dron.style.top =
        dronY + 'px';

      // =========================
      // ROTACIÓN
      // FIX: usar estadoDron.angle, no datos.angulo (ya guardado arriba)
      // =========================

      dron.style.transform =
        `translate(-50%, -50%) rotate(${estadoDron.angle}deg)`;

    }

    // =========================
    // ACTUALIZAR INTERFAZ
    // =========================

    actualizarTelemetria();

  };

  // =========================
  // CERRAR CONEXIÓN
  // =========================

  socket.onclose = () => {

    agregarLog(
      'WebSocket desconectado'
    );

  };

}


// =========================
// SISTEMA DE LOGS
// =========================

function agregarLog(mensaje) {

  const log =
    document.createElement('div');

  log.classList.add('log');

  const tiempo =
    new Date().toLocaleTimeString();

  log.textContent =
    `[${tiempo}] ${mensaje}`;

  contenedorLogs.prepend(log);

}


// =========================
// ACTUALIZAR TELEMETRÍA
// =========================

function actualizarTelemetria() {

  // =========================
  // TELEMETRÍA PRINCIPAL
  // =========================

  textoBateria.textContent =
    estadoDron.battery.toFixed(0) + '%';

  textoVelocidad.textContent =
    estadoDron.speed + ' m/s';

  textoAltitud.textContent =
    estadoDron.altitude + 'm';

  textoEstado.textContent =
    estadoDron.status;

  contadorWaypoints.textContent =
    `${estadoDron.currentWaypoint} / ${waypoints.length}`;

  // =========================
  // GPS
  // FIX: coordenadas hardcodeadas reemplazadas por conversión
  // proporcional desde píxeles del mapa a coordenadas reales.
  // El mapa cubre un área aproximada alrededor de Bogotá.
  // Ajusta LAT/LON_MIN/MAX según tu zona de vuelo real.
  // =========================

  const mapaRect =
    mapa.getBoundingClientRect();

  const mapaAncho = mapaRect.width  || 800;
  const mapaAlto  = mapaRect.height || 600;

  // Rango geográfico del mapa (ajústalo a tu escenario real)
  const LAT_MAX =  4.6200; // arriba  (y=0)
  const LAT_MIN =  4.5990; // abajo   (y=mapaAlto)
  const LON_MIN = -74.0950; // izquierda (x=0)
  const LON_MAX = -74.0700; // derecha   (x=mapaAncho)

  const lat =
    LAT_MAX - (dronY / mapaAlto) * (LAT_MAX - LAT_MIN);

  const lon =
    LON_MIN + (dronX / mapaAncho) * (LON_MAX - LON_MIN);

  textoLatitud.textContent =
    lat.toFixed(5);

  textoLongitud.textContent =
    lon.toFixed(5);

  // =========================
  // DISTANCIA
  // FIX: usar la función real de cálculo en vez del índice * 18
  // =========================

  textoDistancia.textContent =
    `${calcularDistanciaRecorrida()} m`;

  // =========================
  // SEÑAL
  // =========================

  let senal =
    estadoDron.battery > 70
      ? 'FUERTE'
      : estadoDron.battery > 40
        ? 'MEDIA'
        : 'BAJA';

  textoSenal.textContent =
    senal;

  // =========================
  // ÁNGULO
  // FIX: mostrar el ángulo real del dron, no el índice de waypoint
  // =========================

  textoAngulo.textContent =
    `${Math.round(estadoDron.angle)}°`;

  indicadorAngulo.style.transform =
    `rotate(${estadoDron.angle}deg)`;

  // =========================
  // BARRA DE BATERÍA
  // =========================

  nivelBateria.style.width =
    estadoDron.battery + '%';

}


// =========================
// CREAR WAYPOINT
// =========================

function crearWaypoint(x, y) {

  waypoints.push({ x, y });

  const marcador =
    document.createElement('div');

  marcador.classList.add(
    'marcador-waypoint'
  );

  marcador.style.left = x + 'px';

  marcador.style.top = y + 'px';

  mapa.appendChild(marcador);

  if (waypoints.length > 1) {

    crearLinea(

      waypoints[
        waypoints.length - 2
      ],

      waypoints[
        waypoints.length - 1
      ]

    );

  }

  agregarLog(
    `Waypoint ${waypoints.length} creado en (${Math.round(x)}, ${Math.round(y)})`
  );

  actualizarTelemetria();

}


// =========================
// CREAR LÍNEA
// =========================

function crearLinea(inicio, fin) {

  const linea =
    document.createElement('div');

  linea.classList.add('linea');

  const dx = fin.x - inicio.x;

  const dy = fin.y - inicio.y;

  const distancia =
    Math.sqrt(dx * dx + dy * dy);

  const angulo =
    Math.atan2(dy, dx) *
    180 / Math.PI;

  linea.style.width =
    distancia + 'px';

  linea.style.left =
    inicio.x + 'px';

  linea.style.top =
    inicio.y + 'px';

  linea.style.transform =
    `rotate(${angulo}deg)`;

  mapa.appendChild(linea);

  lineas.push(linea);

}


// =========================
// CLICK EN EL MAPA
// =========================

mapa.addEventListener(

  'click',

  (e) => {

    if (estadoDron.flying) return;

    const rectangulo =
      mapa.getBoundingClientRect();

    const x =
      e.clientX - rectangulo.left;

    const y =
      e.clientY - rectangulo.top;

    crearWaypoint(x, y);

  }

);


// =========================
// CONECTAR API
// =========================

botonConectar.addEventListener(

  'click',

  async () => {

    agregarLog(
      'Conectando con FastAPI...'
    );

    try {

      const respuesta =
        await fetch(

          URL_API + '/api/health',

          {

            method: 'GET',

            headers: {

              'ngrok-skip-browser-warning':
                'true'

            }

          }

        );

      if (!respuesta.ok) {

        throw new Error(
          `ERROR HTTP ${respuesta.status}`
        );

      }

      establecerConexion();

      conectarWebSocket();

      agregarLog(
        'FastAPI conectado'
      );

    }

    catch (error) {

      console.error(error);

      establecerDesconexion();

      agregarLog(
        'Conexión fallida'
      );

    }

  }

);


// =========================
// INICIAR MISIÓN
// =========================

botonIniciar.addEventListener(

  'click',

  async () => {

    if (waypoints.length < 2) {
      agregarLog('Necesitas al menos 2 waypoints para iniciar');
      return;
    }

    const datosMision = {

      drone_id: 'DRON-01',

      status: 'START',

      speed: estadoDron.speed,

      altitude: estadoDron.altitude,

      route: waypoints

    };

    agregarLog(
      'Enviando misión a FastAPI...'
    );

    try {

      const respuesta =
        await fetch(

          URL_API + '/api/mission',

          {

            method: 'POST',

            headers: {

              'Content-Type':
                'application/json',

              'ngrok-skip-browser-warning':
                'true'

            },

            body: JSON.stringify(
              datosMision
            )

          }

        );

      if (!respuesta.ok) {

        throw new Error(
          `ERROR HTTP ${respuesta.status}`
        );

      }

      const datos =
        await respuesta.json();

      console.log(
        'RESPUESTA DEL SERVIDOR:',
        datos
      );

      agregarLog(
        'Misión aceptada por el servidor'
      );

      estadoDron.flying = true;

      // FIX: marcar que la misión inició para que el WebSocket
      // empiece a renderizar la posición real del dron
      misionIniciada = true;

      // FIX: posicionar el dron visualmente en el primer waypoint
      // en vez de dejarlo en (0,0) hasta el primer frame del WS
      dronX = waypoints[0].x;
      dronY = waypoints[0].y;
      dron.style.left = dronX + 'px';
      dron.style.top  = dronY + 'px';
      dron.style.transform = 'translate(-50%, -50%) rotate(0deg)';

      actualizarTelemetria();

    }

    catch (error) {

      console.error(error);

      establecerDesconexion();

      agregarLog(
        `ERROR JS: ${error.message}`
      );

    }

  }

);


// =========================
// DETENER MISIÓN
// =========================

botonDetener.addEventListener(

  'click',

  () => {

    estadoDron.flying = false;

    misionIniciada = false;

    estadoDron.status = 'INACTIVO';

    agregarLog(
      'Misión detenida'
    );

    actualizarTelemetria();

  }

);


// =========================
// INICIALIZAR
// =========================

establecerDesconexion();

agregarLog(
  'AeroSync inicializado'
);

actualizarTelemetria();


// =========================
// CALCULAR DISTANCIA TOTAL DE LA RUTA
// (distancia geométrica entre todos los waypoints)
// =========================

function calcularDistancia() {

  let total = 0;

  for (let i = 1; i < waypoints.length; i++) {

    const dx =
      waypoints[i].x - waypoints[i - 1].x;

    const dy =
      waypoints[i].y - waypoints[i - 1].y;

    total += Math.sqrt(dx * dx + dy * dy);

  }

  return Math.round(total);

}


// =========================
// CALCULAR DISTANCIA RECORRIDA
// FIX: función nueva — distancia desde el inicio hasta la
// posición actual del dron, no basada en índices de waypoint
// =========================

function calcularDistanciaRecorrida() {

  // Suma de segmentos completados
  let recorrida = 0;

  const wpCompletados =
    Math.min(
      estadoDron.currentWaypoint,
      waypoints.length
    );

  for (let i = 1; i < wpCompletados; i++) {

    const dx =
      waypoints[i].x - waypoints[i - 1].x;

    const dy =
      waypoints[i].y - waypoints[i - 1].y;

    recorrida += Math.sqrt(dx * dx + dy * dy);

  }

  // Segmento parcial: desde el último waypoint hasta posición actual
  if (
    wpCompletados > 0 &&
    wpCompletados < waypoints.length
  ) {

    const ultimo = waypoints[wpCompletados - 1];

    const dx = dronX - ultimo.x;
    const dy = dronY - ultimo.y;

    recorrida += Math.sqrt(dx * dx + dy * dy);

  }

  return Math.round(recorrida);
}