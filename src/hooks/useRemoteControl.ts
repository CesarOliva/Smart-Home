import { useCallback, useEffect, useRef, useState } from "react";
import { initialDeviceStates } from "../data/rooms";

type DeviceStates = Record<string, boolean | null>;
type PendingCommand = { id: string; state: boolean };
export type RemoteStatus = "unconfigured" | "offline" | "online";

const apiUrl = import.meta.env.VITE_CONTROL_API_URL?.replace(/\/$/, "");
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const configured = Boolean(apiUrl && publishableKey);

const unknownStates = (): DeviceStates =>
  Object.fromEntries(Object.keys(initialDeviceStates).map((id) => [id, null]));

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiUrl || !publishableKey) throw new Error("La aplicación todavía no está configurada.");
  const response = await fetch(`${apiUrl}/${path}`, {
    ...init,
    headers: {
      apikey: publishableKey,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "No se pudo contactar el servicio.");
  return body as T;
}

export function useRemoteControl() {
  const [states, setStates] = useState<DeviceStates>(unknownStates);
  const [status, setStatus] = useState<RemoteStatus>(configured ? "offline" : "unconfigured");
  const [pendingDevices, setPendingDevices] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const pendingRef = useRef(new Map<string, PendingCommand>());
  const inFlightRef = useRef(new Set<string>());

  const sendState = useCallback(async (deviceId: string, state: boolean) => {
    if (status !== "online" || pendingRef.current.has(deviceId)) return;
    inFlightRef.current.add(deviceId);
    setPendingDevices([...inFlightRef.current, ...pendingRef.current.keys()]);
    setMessage("");
    try {
      const result = await api<{ commandId: string }>("command", {
        method: "POST",
        body: JSON.stringify({ deviceId, state }),
      });
      pendingRef.current.set(deviceId, { id: result.commandId, state });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setMessage(reason === "bridge_offline"
        ? "El puente está desconectado. No se guardó la orden."
        : reason === "command_pending"
          ? "Ese dispositivo ya tiene una orden pendiente."
          : reason === "rate_limited"
            ? "Espera un momento antes de enviar otra orden."
            : "No se pudo enviar la orden. Intenta de nuevo.");
    } finally {
      inFlightRef.current.delete(deviceId);
      setPendingDevices([...inFlightRef.current, ...pendingRef.current.keys()]);
    }
  }, [status]);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    let timer = 0;

    const refresh = async () => {
      try {
        const snapshot = await api<{
          states: Array<{ device_id: string; state: boolean; updated_at: string }>;
          bridge: { online: boolean };
        }>("state");
        if (!active) return;
        setStates(Object.fromEntries(snapshot.states.map((device) => [device.device_id, device.state])));
        setStatus(snapshot.bridge.online ? "online" : "offline");

        for (const [deviceId, pending] of pendingRef.current) {
          try {
            const command = await api<{ status: string; error: string | null }>(`command?id=${encodeURIComponent(pending.id)}`);
            if (command.status === "confirmed") {
              setStates((current) => ({ ...current, [deviceId]: pending.state }));
              pendingRef.current.delete(deviceId);
            } else if (["failed", "expired"].includes(command.status)) {
              setMessage(command.status === "expired"
                ? "La orden venció antes de llegar al Arduino."
                : "El Arduino no pudo ejecutar la orden.");
              pendingRef.current.delete(deviceId);
            }
          } catch {
            // The next status refresh will retry while the command is pending.
          }
        }
        setPendingDevices([...inFlightRef.current, ...pendingRef.current.keys()]);
      } catch {
        if (!active) return;
        setStatus("offline");
        setMessage("No hay conexión con el servicio remoto.");
      }

      if (active) timer = window.setTimeout(refresh, document.hidden ? 6000 : 2000);
    };

    const refreshOnVisible = () => {
      if (!document.hidden) {
        window.clearTimeout(timer);
        void refresh();
      }
    };

    void refresh();
    document.addEventListener("visibilitychange", refreshOnVisible);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshOnVisible);
    };
  }, []);

  return { message, pendingDevices, sendState, states, status };
}
