
#include <Wire.h>
#include "VoiceRecognitionV3.h"
#include <Adafruit_PWMServoDriver.h>
#include <string.h>

// =====================================
// 1. MODULOS
// ====================================

VR miModulo(2, 3);

Adafruit_PWMServoDriver pca =
  Adafruit_PWMServoDriver(0x40);

// =====================================
// 2. REGISTROS DE VOZ
// =====================================

// ACCIONES
#define CMD_APAGAR       0
#define CMD_ENCENDER     1
#define CMD_ABRIR        2
#define CMD_CERRAR       3

// DISPOSITIVOS
#define CMD_VENTILADOR   5

// HABITACIONES Y DESTINOS
#define CMD_PUERTA       6
#define CMD_BANO_UNO     7
#define CMD_COMEDOR      8
#define CMD_COCINA       9
#define CMD_SALA         10
#define CMD_VESTIBULO    11
#define CMD_COCHERA      12

uint8_t bufferVoz[64];

// Identificadores compartidos con la aplicacion web
const char *const IDS_DISPOSITIVOS[] = {
  "entry-light",
  "living-light",
  "fan",
  "dining-light",
  "kitchen-light",
  "bathroom-light",
  "garage-light",
  "garage-gate"
};

bool estadosDispositivos[8] = { false, false, false, false, false, false, false, false };

// =====================================
// 3. CANALES DEL PCA9685
// =====================================

#define LED_SALA         0
#define LED_BANO         1
#define MOTOR_SALA       2
#define LED_COCINA       4
#define LED_COMEDOR      5
#define LED_COCHERA      6
#define LED_VESTIBULO    7

#define SERVO_PUERTA     15

// =====================================
// 4. PINES DEL TB6612FNG
// =====================================

#define MOTOR_AIN1       4
#define MOTOR_AIN2       5
#define MOTOR_STBY       6

// Velocidad del motor: 0 a 4095
#define VELOCIDAD_MOTOR  3000

// Posiciones del servo
#define ANGULO_ABRIR     260
#define ANGULO_CERRAR    0

// =====================================
// 5. REGISTROS ACTIVOS
// =====================================

// Acciones

uint8_t registrosAcciones[] = {
  CMD_APAGAR,
  CMD_ENCENDER,
  CMD_ABRIR,
  CMD_CERRAR
};

// Dispositivos y habitaciones
// Maximo 7 comandos simultaneos

uint8_t registrosDispositivos[] = {
  CMD_VENTILADOR,
  CMD_BANO_UNO,
  CMD_COMEDOR,
  CMD_COCINA,
  CMD_SALA,
  CMD_VESTIBULO,
  CMD_COCHERA
};

// Registro exclusivo para puerta

uint8_t registrosPuerta[] = {
  CMD_PUERTA
};

// Habitacion del ventilador

uint8_t registrosHabitaciones[] = {
  CMD_SALA
};

// =====================================
// 6. CONTROL DE SECUENCIA
// =====================================

// 0 = Esperando accion
// 1 = Esperando dispositivo o destino
// 2 = Esperando habitacion del ventilador

byte estado = 0;

int accionActual = -1;
int dispositivoActual = -1;

unsigned long tiempoAccion = 0;

const unsigned long TIEMPO_ESPERA = 10000;

// =====================================
// 7. CARGAR REGISTROS
// =====================================

bool cargarRegistros(uint8_t *registros, uint8_t cantidad) {

  int resultadoClear = miModulo.clear();

  if (resultadoClear != 0) {

    Serial.print("ERROR al limpiar registros: ");
    Serial.println(resultadoClear);

    return false;
  }

  delay(100);

  int resultadoCarga = miModulo.load(
    registros,
    cantidad
  );

  if (resultadoCarga < 0) {

    Serial.print("ERROR al cargar registros: ");
    Serial.println(resultadoCarga);

    return false;
  }

  Serial.print("Registros cargados correctamente: ");
  Serial.println(cantidad);

  return true;
}

// =====================================
// 8. VOLVER A ESCUCHAR ACCIONES
// =====================================

void volverAAcciones() {

  estado = 0;
  accionActual = -1;
  dispositivoActual = -1;

  if (cargarRegistros(
    registrosAcciones,
    sizeof(registrosAcciones)
  )) {

    Serial.println("--------------------------------");
    Serial.println("SECUENCIA FINALIZADA.");
    Serial.println("PUEDES DAR OTRA ORDEN.");
  }
  else {

    Serial.println("ERROR: No se pudieron restaurar las acciones.");
  }
}

// =====================================
// 9. CONTROL DE LED
// =====================================

void controlarLED(uint8_t canal, bool encender) {

  if (encender) {

    pca.setPin(canal, 4095);

    Serial.println("LED ENCENDIDO.");
  }
  else {

    pca.setPin(canal, 0);

    Serial.println("LED APAGADO.");
  }

  int dispositivo = -1;

  switch (canal) {
    case LED_VESTIBULO: dispositivo = 0; break;
    case LED_SALA: dispositivo = 1; break;
    case LED_COMEDOR: dispositivo = 3; break;
    case LED_COCINA: dispositivo = 4; break;
    case LED_BANO: dispositivo = 5; break;
    case LED_COCHERA: dispositivo = 6; break;
  }

  if (dispositivo >= 0) {
    estadosDispositivos[dispositivo] = encender;
    Serial.print("STATE ");
    Serial.print(IDS_DISPOSITIVOS[dispositivo]);
    Serial.print(" ");
    Serial.println(encender ? 1 : 0);
  }
}

// =====================================
// 10. CONTROL DEL VENTILADOR DC
// =====================================

void controlarVentilador(bool encender) {

  if (encender) {

    // Habilitar controlador
    digitalWrite(MOTOR_STBY, HIGH);

    // Establecer sentido de giro
    digitalWrite(MOTOR_AIN1, HIGH);
    digitalWrite(MOTOR_AIN2, LOW);

    // Activar PWM desde PCA9685, canal 2
    pca.setPin(MOTOR_SALA, VELOCIDAD_MOTOR);

    Serial.println("VENTILADOR DE SALA ENCENDIDO.");
  }
  else {

    // Detener PWM
    pca.setPin(MOTOR_SALA, 0);

    // Detener motor
    digitalWrite(MOTOR_AIN1, LOW);
    digitalWrite(MOTOR_AIN2, LOW);

    Serial.println("VENTILADOR DE SALA APAGADO.");
  }

  estadosDispositivos[2] = encender;
  Serial.print("STATE ");
  Serial.print(IDS_DISPOSITIVOS[2]);
  Serial.print(" ");
  Serial.println(encender ? 1 : 0);
}

// =====================================
// 11. CONTROL DEL SERVO
// =====================================

void moverServo(uint8_t canal, int angulo) {

  angulo = constrain(angulo, 0, 180);

  int pulsoMicrosegundos = map(
    angulo,
    0,
    180,
    1000,
    2000
  );

  int pulsoTicks = (pulsoMicrosegundos * 4096L) / 20000;

  pca.setPWM(canal, 0, pulsoTicks);
}

void controlarPorton(bool abrir) {
  moverServo(SERVO_PUERTA, abrir ? ANGULO_ABRIR : ANGULO_CERRAR);
  estadosDispositivos[7] = abrir;

  Serial.println(abrir ? "PORTON ABIERTO." : "PORTON CERRADO.");
  Serial.print("STATE ");
  Serial.print(IDS_DISPOSITIVOS[7]);
  Serial.print(" ");
  Serial.println(abrir ? 1 : 0);
}

// La web envia: SET <id-dispositivo> <0|1>, terminado en salto de linea.
char lineaSerial[48];
uint8_t longitudLineaSerial = 0;
bool lineaSerialLarga = false;

int buscarDispositivo(const char *id) {
  for (uint8_t i = 0; i < 8; i++) {
    if (strcmp(id, IDS_DISPOSITIVOS[i]) == 0) return i;
  }

  return -1;
}

void aplicarEstadoWeb(uint8_t dispositivo, bool activar) {
  switch (dispositivo) {
    case 0: controlarLED(LED_VESTIBULO, activar); break;
    case 1: controlarLED(LED_SALA, activar); break;
    case 2: controlarVentilador(activar); break;
    case 3: controlarLED(LED_COMEDOR, activar); break;
    case 4: controlarLED(LED_COCINA, activar); break;
    case 5: controlarLED(LED_BANO, activar); break;
    case 6: controlarLED(LED_COCHERA, activar); break;
    case 7: controlarPorton(activar); break;
  }
}

void procesarLineaSerial() {
  if (lineaSerialLarga) {
    Serial.println("ERR command");
    return;
  }

  char *comando = strtok(lineaSerial, " ");
  char *id = strtok(NULL, " ");
  char *valor = strtok(NULL, " ");
  char *extra = strtok(NULL, " ");

  if (comando == NULL || id == NULL || valor == NULL || extra != NULL ||
      strcmp(comando, "SET") != 0 ||
      (strcmp(valor, "0") != 0 && strcmp(valor, "1") != 0)) {
    Serial.println("ERR command");
    return;
  }

  int dispositivo = buscarDispositivo(id);

  if (dispositivo < 0) {
    Serial.print("ERR ");
    Serial.println(id);
    return;
  }

  aplicarEstadoWeb((uint8_t)dispositivo, strcmp(valor, "1") == 0);
}

void procesarSerial() {
  while (Serial.available() > 0) {
    char caracter = (char)Serial.read();

    if (caracter == '\r') continue;

    if (caracter == '\n') {
      lineaSerial[longitudLineaSerial] = '\0';
      procesarLineaSerial();
      longitudLineaSerial = 0;
      lineaSerialLarga = false;
    }
    else if (!lineaSerialLarga) {
      if (longitudLineaSerial < sizeof(lineaSerial) - 1) {
        lineaSerial[longitudLineaSerial++] = caracter;
      }
      else {
        lineaSerialLarga = true;
      }
    }
  }
}

// =====================================
// 12. EJECUTAR HABITACION
// =====================================

void ejecutarHabitacion(int comando) {

  bool encender = (accionActual == CMD_ENCENDER);

  // CONTROL DE LUCES

  if (dispositivoActual == -1) {

    switch (comando) {

      case CMD_SALA:

        controlarLED(LED_SALA, encender);
        Serial.println("HABITACION: SALA");

        break;

      case CMD_BANO_UNO:

        controlarLED(LED_BANO, encender);
        Serial.println("HABITACION: BANO UNO");

        break;

      case CMD_COCINA:

        controlarLED(LED_COCINA, encender);
        Serial.println("HABITACION: COCINA");

        break;

      case CMD_COMEDOR:

        controlarLED(LED_COMEDOR, encender);
        Serial.println("HABITACION: COMEDOR");

        break;

      case CMD_VESTIBULO:

        controlarLED(LED_VESTIBULO, encender);
        Serial.println("HABITACION: VESTIBULO");

        break;

      case CMD_COCHERA:

        controlarLED(LED_COCHERA, encender);
        Serial.println("HABITACION: COCHERA");

        break;

      default:

        Serial.println("Habitacion no valida para luces.");

        break;
    }
  }

  // CONTROL DEL VENTILADOR

  else if (dispositivoActual == CMD_VENTILADOR) {

    if (comando == CMD_SALA) {

      controlarVentilador(encender);
    }
    else {

      Serial.println("Habitacion no valida para ventilador.");
    }
  }
}

// =====================================
// 13. CONFIGURACION INICIAL
// =====================================

void setup() {

  Serial.begin(115200);

  // Configurar pines TB6612FNG

  pinMode(MOTOR_AIN1, OUTPUT);
  pinMode(MOTOR_AIN2, OUTPUT);
  pinMode(MOTOR_STBY, OUTPUT);

  // Mantener motor detenido al iniciar

  digitalWrite(MOTOR_STBY, LOW);
  digitalWrite(MOTOR_AIN1, LOW);
  digitalWrite(MOTOR_AIN2, LOW);

  // Inicializar PCA9685

  Serial.println("Iniciando PCA9685...");

  pca.begin();

  // Frecuencia de 50 Hz para el servo
  pca.setPWMFreq(50);

  delay(10);

  // Apagar luces

  pca.setPin(LED_SALA, 0);
  pca.setPin(LED_BANO, 0);
  pca.setPin(LED_COCINA, 0);
  pca.setPin(LED_COMEDOR, 0);
  pca.setPin(LED_COCHERA, 0);
  pca.setPin(LED_VESTIBULO, 0);

  // Apagar motor

  pca.setPin(MOTOR_SALA, 0);
  moverServo(SERVO_PUERTA, ANGULO_CERRAR);

  // Habilitar TB6612FNG

  digitalWrite(MOTOR_STBY, HIGH);

  Serial.println("TB6612FNG HABILITADO.");

  // Inicializar Elechouse

  Serial.println("Iniciando Elechouse V3.1...");

  miModulo.begin(9600);

  delay(500);

  // Cargar acciones iniciales

  if (!cargarRegistros(
    registrosAcciones,
    sizeof(registrosAcciones)
  )) {

    Serial.println("ERROR al iniciar reconocedor.");

    while (true);
  }

  Serial.println("--------------------------------");
  Serial.println("CASA INTELIGENTE LISTA");
  Serial.println("--------------------------------");

  Serial.println("DI UNA ACCION:");
  Serial.println("ENCENDER");
  Serial.println("APAGAR");
  Serial.println("ABRIR");
  Serial.println("CERRAR");
  Serial.println("READY");
  for (uint8_t i = 0; i < 8; i++) {
    Serial.print("STATE ");
    Serial.print(IDS_DISPOSITIVOS[i]);
    Serial.print(" ");
    Serial.println(estadosDispositivos[i] ? 1 : 0);
  }
}

// =====================================
// 14. BUCLE PRINCIPAL
// =====================================

void loop() {

  procesarSerial();

  int resultado = miModulo.recognize(
    bufferVoz,
    50
  );

  if (resultado > 0) {

    int comando = bufferVoz[1];

    Serial.print("Comando reconocido: ");
    Serial.println(comando);

    // ESTADO 0: ESPERANDO ACCION

    if (estado == 0) {

      if (comando == CMD_ENCENDER ||
          comando == CMD_APAGAR ||
          comando == CMD_ABRIR ||
          comando == CMD_CERRAR) {

        accionActual = comando;

        tiempoAccion = millis();

        Serial.println("ACCION RECIBIDA.");

        // Si la accion es ABRIR o CERRAR

        if (accionActual == CMD_ABRIR ||
            accionActual == CMD_CERRAR) {

          if (cargarRegistros(
            registrosPuerta,
            sizeof(registrosPuerta)
          )) {

            estado = 1;

            Serial.println("AHORA DI: PUERTA");
          }
          else {

            volverAAcciones();
          }
        }

        // Si la accion es ENCENDER o APAGAR

        else {

          if (cargarRegistros(
            registrosDispositivos,
            sizeof(registrosDispositivos)
          )) {

            estado = 1;

            Serial.println("DI LA HABITACION O VENTILADOR.");
          }
          else {

            volverAAcciones();
          }
        }
      }
    }

    // ESTADO 1: ESPERANDO DESTINO

    else if (estado == 1) {

      // ABRIR O CERRAR PUERTA

      if (accionActual == CMD_ABRIR ||
          accionActual == CMD_CERRAR) {

        if (comando == CMD_PUERTA) {

          if (accionActual == CMD_ABRIR) {

            Serial.println("ABRIENDO PUERTA...");

            controlarPorton(true);
          }
          else {

            Serial.println("CERRANDO PUERTA...");

            controlarPorton(false);
          }
        }
        else {

          Serial.println("DESTINO INCORRECTO.");
        }

        volverAAcciones();
      }

      // VENTILADOR

      else if (comando == CMD_VENTILADOR) {

        dispositivoActual = CMD_VENTILADOR;

        Serial.println("VENTILADOR RECIBIDO.");

        if (cargarRegistros(
          registrosHabitaciones,
          sizeof(registrosHabitaciones)
        )) {

          estado = 2;

          tiempoAccion = millis();

          Serial.println("AHORA DI: SALA");
        }
        else {

          volverAAcciones();
        }
      }

      // LUCES

      else {

        dispositivoActual = -1;

        ejecutarHabitacion(comando);

        volverAAcciones();
      }
    }

    // ESTADO 2: ESPERANDO HABITACION

    else if (estado == 2) {

      if (comando == CMD_SALA) {

        ejecutarHabitacion(comando);
      }
      else {

        Serial.println("HABITACION INCORRECTA.");
      }

      volverAAcciones();
    }
  }

  // CONTROL DE TIEMPO

  if (estado != 0 &&
      millis() - tiempoAccion > TIEMPO_ESPERA) {

    Serial.println("TIEMPO AGOTADO.");

    volverAAcciones();
  }
}
