import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

const apiUrl = process.env.CONTROL_API_URL?.replace(/\/$/, "");
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const bridgeToken = process.env.BRIDGE_TOKEN;
const serialPath = process.env.SERIAL_PORT;
const baudRate = Number(process.env.SERIAL_BAUD_RATE ?? 115200);
const devices = new Set([
  "entry-light", "living-light", "fan", "dining-light",
  "kitchen-light", "bathroom-light", "garage-light", "garage-gate",
]);

if (!apiUrl || !publishableKey || !bridgeToken || !serialPath) {
  throw new Error("Configura CONTROL_API_URL, SUPABASE_PUBLISHABLE_KEY, BRIDGE_TOKEN y SERIAL_PORT en bridge/.env.");
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const outbox = [];
const snapshot = new Map();
let serialPort = null;
let serialReady = false;
let sawReady = false;
let connectWaiter = null;
let currentCommand = null;
let stopping = false;
let lastHeartbeat = 0;

async function api(path, { method = "GET", body } = {}) {
  const response = await fetch(`${apiUrl}/${path}`, {
    method,
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${bridgeToken}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? `API ${response.status}`);
  return data;
}

function enqueueReport(report) {
  outbox.push(report);
}

async function flushReports() {
  while (outbox.length) {
    await api("report", { method: "POST", body: outbox[0] });
    outbox.shift();
  }
}

function finishCommand({ ok, state, error }) {
  if (!currentCommand) return;
  const command = currentCommand;
  currentCommand = null;
  clearTimeout(command.timer);
  enqueueReport({
    deviceId: command.device_id,
    commandId: command.id,
    ...(typeof state === "boolean" ? { state } : {}),
    ok,
    ...(error ? { error } : {}),
  });
  command.resolve();
}

function onSerialLine(rawLine) {
  const line = rawLine.trim();
  if (line === "READY") {
    if (currentCommand) finishCommand({ ok: false, error: "arduino_restarted" });
    sawReady = true;
    serialReady = false;
    snapshot.clear();
    return;
  }

  const stateMatch = /^STATE ([a-z-]+) ([01])$/.exec(line);
  if (stateMatch && devices.has(stateMatch[1]) && sawReady) {
    const [, deviceId, value] = stateMatch;
    const state = value === "1";
    snapshot.set(deviceId, state);

    if (currentCommand?.device_id === deviceId) {
      const ok = currentCommand.desired_state === state;
      finishCommand({ ok, state, ...(ok ? {} : { error: "state_mismatch" }) });
    } else {
      enqueueReport({ deviceId, state });
    }

    if (snapshot.size === devices.size) {
      serialReady = true;
      connectWaiter?.resolve();
      connectWaiter = null;
    }
    return;
  }

  if (line.startsWith("ERR ") && currentCommand) {
    finishCommand({ ok: false, error: line.slice(4) || "serial_error" });
  }
}

async function openSerial() {
  const port = new SerialPort({ path: serialPath, baudRate, autoOpen: false });
  const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));
  parser.on("data", onSerialLine);
  parser.on("error", (error) => console.error("Serial parser:", error.message));

  serialPort = port;
  sawReady = false;
  serialReady = false;
  snapshot.clear();

  const snapshotPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      connectWaiter = null;
      reject(new Error("El Arduino no envió READY y los ocho estados iniciales."));
    }, 8000);
    connectWaiter = {
      resolve: () => {
        clearTimeout(timer);
        resolve();
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    };
  });

  port.on("close", () => {
    if (serialPort !== port) return;
    serialPort = null;
    serialReady = false;
    sawReady = false;
    snapshot.clear();
    if (currentCommand) finishCommand({ ok: false, error: "serial_disconnected" });
    connectWaiter?.reject?.(new Error("USB disconnected."));
    connectWaiter = null;
  });

  port.on("error", (error) => console.error("Serial port:", error.message));
  const openPromise = new Promise((resolve, reject) => {
    port.open((error) => error ? reject(error) : resolve());
  });
  try {
    await Promise.all([openPromise, snapshotPromise]);
  } catch (error) {
    connectWaiter?.reject?.(error);
    connectWaiter = null;
    if (serialPort === port) serialPort = null;
    if (port.isOpen) await new Promise((resolve) => port.close(() => resolve()));
    throw error;
  }
}

async function closeSerial() {
  const port = serialPort;
  serialPort = null;
  serialReady = false;
  sawReady = false;
  snapshot.clear();
  if (currentCommand) finishCommand({ ok: false, error: "serial_disconnected" });
  if (port?.isOpen) await new Promise((resolve) => port.close(() => resolve()));
}

async function sendCommand(command) {
  if (!serialReady || !serialPort?.isOpen) {
    enqueueReport({ deviceId: command.device_id, commandId: command.id, ok: false, error: "serial_disconnected" });
    return;
  }

  await new Promise((resolve) => {
    const pending = {
      ...command,
      resolve,
      timer: setTimeout(() => finishCommand({ ok: false, error: "serial_timeout" }), 5000),
    };
    currentCommand = pending;
    serialPort.write(`SET ${command.device_id} ${command.desired_state ? 1 : 0}\n`, (error) => {
      if (error && currentCommand === pending) finishCommand({ ok: false, error: "serial_write_failed" });
    });
  });
}

async function postHeartbeat() {
  await api("heartbeat", { method: "POST", body: { serialConnected: serialReady } });
  lastHeartbeat = Date.now();
}

async function run() {
  console.log(`Puente iniciado. Puerto ${serialPath} a ${baudRate} baudios.`);
  while (!stopping) {
    if (!serialReady) {
      try {
        await openSerial();
        console.log("Arduino sincronizado por USB.");
        lastHeartbeat = 0;
      } catch (error) {
        console.error("Arduino no disponible:", error instanceof Error ? error.message : error);
        await closeSerial();
        try { await postHeartbeat(); } catch { /* Retry on the next loop. */ }
        await delay(5000);
        continue;
      }
    }

    try {
      await flushReports();
      if (Date.now() - lastHeartbeat >= 15_000) await postHeartbeat();
      const result = await api("claim", { method: "POST", body: {} });
      if (result.command) {
        if (Date.parse(result.command.expires_at) <= Date.now()) {
          enqueueReport({ deviceId: result.command.device_id, commandId: result.command.id, ok: false, error: "command_expired" });
        } else {
          await sendCommand(result.command);
        }
        await flushReports();
      }
    } catch (error) {
      console.error("Servicio remoto:", error instanceof Error ? error.message : error);
    }

    await delay(2000);
  }
}

process.on("SIGINT", () => { stopping = true; });
process.on("SIGTERM", () => { stopping = true; });

try {
  await run();
} finally {
  try { await api("heartbeat", { method: "POST", body: { serialConnected: false } }); } catch { /* The service may already be offline. */ }
  await closeSerial();
  console.log("Puente detenido.");
}
