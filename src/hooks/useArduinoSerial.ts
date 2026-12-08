import { useCallback, useEffect, useRef, useState } from "react";
import { initialDeviceStates } from "../data/rooms";

type SerialPort = {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
};

type WebSerial = {
  requestPort: () => Promise<SerialPort>;
};

export type ConnectionStatus = "unsupported" | "disconnected" | "connecting" | "syncing" | "connected";
type DeviceStates = Record<string, boolean | null>;

const getWebSerial = () => typeof navigator === "undefined"
  ? undefined
  : (navigator as Navigator & { serial?: WebSerial }).serial;

const newUnknownStates = (): DeviceStates =>
  Object.fromEntries(Object.keys(initialDeviceStates).map((id) => [id, null]));

export function useArduinoSerial() {
  const [states, setStates] = useState<DeviceStates>(newUnknownStates);
  const [status, setStatus] = useState<ConnectionStatus>(
    getWebSerial() ? "disconnected" : "unsupported",
  );
  const [pendingDevices, setPendingDevices] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const portRef = useRef<SerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter<Uint8Array> | null>(null);
  const timersRef = useRef(new Map<string, number>());
  const syncTimerRef = useRef<number | undefined>(undefined);
  const receivedStatesRef = useRef(new Set<string>());
  const readyRef = useRef(false);
  const disconnectRef = useRef<() => Promise<void>>(async () => undefined);

  const startSyncTimeout = useCallback(() => {
    if (syncTimerRef.current !== undefined) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      if (!portRef.current || receivedStatesRef.current.size === Object.keys(initialDeviceStates).length) return;
      setMessage("El Arduino no respondió a tiempo. Verifica que tenga el sketch actualizado.");
      void disconnectRef.current();
    }, 5000);
  }, []);

  const clearPending = useCallback((deviceId?: string) => {
    if (deviceId) {
      const timer = timersRef.current.get(deviceId);
      if (timer !== undefined) window.clearTimeout(timer);
      timersRef.current.delete(deviceId);
      setPendingDevices((current) => current.filter((id) => id !== deviceId));
      return;
    }

    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setPendingDevices([]);
  }, []);

  const handleLine = useCallback((line: string) => {
    if (line === "READY") {
      readyRef.current = true;
      receivedStatesRef.current.clear();
      clearPending();
      startSyncTimeout();
      setStates(newUnknownStates());
      setStatus("syncing");
      setMessage("");
      return;
    }

    const stateMatch = /^STATE ([a-z-]+) ([01])$/.exec(line);
    if (stateMatch && readyRef.current && Object.hasOwn(initialDeviceStates, stateMatch[1])) {
      const [, deviceId, value] = stateMatch;
      receivedStatesRef.current.add(deviceId);
      setStates((current) => ({ ...current, [deviceId]: value === "1" }));
      clearPending(deviceId);

      if (receivedStatesRef.current.size === Object.keys(initialDeviceStates).length) {
        if (syncTimerRef.current !== undefined) window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = undefined;
        setStatus("connected");
      }
      return;
    }

    const errorMatch = /^ERR(?: ([a-z-]+))?$/.exec(line);
    if (errorMatch) {
      if (errorMatch[1]) clearPending(errorMatch[1]);
      else clearPending();
      setMessage("El Arduino rechazó la orden. Intenta de nuevo.");
    }
  }, [clearPending, startSyncTimeout]);

  const disconnect = useCallback(async () => {
    const port = portRef.current;
    portRef.current = null;
    setStatus(getWebSerial() ? "disconnected" : "unsupported");
    readyRef.current = false;
    receivedStatesRef.current.clear();
    clearPending();
    if (syncTimerRef.current !== undefined) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = undefined;

    const reader = readerRef.current;
    readerRef.current = null;
    if (reader) {
      await reader.cancel().catch(() => undefined);
      reader.releaseLock();
    }

    const writer = writerRef.current;
    writerRef.current = null;
    writer?.releaseLock();

    if (port) await port.close().catch(() => undefined);
    setStatus(getWebSerial() ? "disconnected" : "unsupported");
  }, [clearPending]);
  disconnectRef.current = disconnect;

  const connect = useCallback(async () => {
    const serial = getWebSerial();
    if (!serial) {
      setStatus("unsupported");
      return;
    }

    setMessage("");
    setStatus("connecting");

    let port: SerialPort | undefined;
    try {
      port = await serial.requestPort();
      await port.open({ baudRate: 115200 });

      if (!port.readable || !port.writable) throw new Error("El puerto serie no está disponible.");

      const reader = port.readable.getReader();
      const writer = port.writable.getWriter();
      portRef.current = port;
      readerRef.current = reader;
      writerRef.current = writer;
      readyRef.current = false;
      receivedStatesRef.current.clear();
      setStates(newUnknownStates());
      setStatus("syncing");
      startSyncTimeout();

      const decoder = new TextDecoder();
      let buffer = "";
      void (async () => {
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            lines.forEach((line) => handleLine(line.replace(/\r$/, "")));
          }
        } catch {
          if (portRef.current === port) setMessage("Se perdió la conexión USB con el Arduino.");
        } finally {
          if (portRef.current === port) void disconnect();
        }
      })();
    } catch (error) {
      if (port) await port.close().catch(() => undefined);
      setStatus("disconnected");
      if (!(error instanceof DOMException && error.name === "NotFoundError")) {
        setMessage("No se pudo conectar. Revisa el cable y vuelve a intentarlo.");
      }
    }
  }, [disconnect, handleLine, startSyncTimeout]);

  const sendState = useCallback((deviceId: string, active: boolean) => {
    const writer = writerRef.current;
    if (status !== "connected" || !writer || !Object.hasOwn(initialDeviceStates, deviceId)) return;

    setMessage("");
    setPendingDevices((current) => current.includes(deviceId) ? current : [...current, deviceId]);
    const timer = window.setTimeout(() => {
      timersRef.current.delete(deviceId);
      setPendingDevices((current) => current.filter((id) => id !== deviceId));
      setMessage("El Arduino no confirmó la orden. Revisa la conexión USB.");
    }, 2000);
    const previousTimer = timersRef.current.get(deviceId);
    if (previousTimer !== undefined) window.clearTimeout(previousTimer);
    timersRef.current.set(deviceId, timer);

    void writer.write(new TextEncoder().encode(`SET ${deviceId} ${active ? 1 : 0}\n`)).catch(() => {
      setMessage("Se perdió la conexión USB con el Arduino.");
      void disconnect();
    });
  }, [disconnect, status]);

  useEffect(() => () => {
    void disconnect();
  }, [disconnect]);

  return { connect, disconnect, message, pendingDevices, sendState, states, status };
}
