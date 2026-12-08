import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RoomSection } from "./components/RoomSection";
import { RoomSelector } from "./components/RoomSelector";
import { VoicePanel } from "./components/VoicePanel";
import { Icon } from "./components/Icon";
import { rooms } from "./data/rooms";
import { useArduinoSerial } from "./hooks/useArduinoSerial";

export default function App() {
  const { connect, disconnect, message, pendingDevices, sendState, states, status } = useArduinoSerial();
  const [selectedRoomId, setSelectedRoomId] = useState("vestibulo");
  const [theme, setTheme] = useState<"light" | "dark">(
    () => document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const [recentChange, setRecentChange] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const recentChangeTimeout = useRef<number | undefined>(undefined);
  const previousStates = useRef(states);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;

    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.content = getComputedStyle(root).getPropertyValue("--color-paper").trim();
    }

    try {
      sessionStorage.setItem("residencia-theme", theme);
    } catch {
      // Theme changes still work when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    return () => window.clearTimeout(recentChangeTimeout.current);
  }, []);

  useEffect(() => {
    for (const [deviceId, nextState] of Object.entries(states)) {
      const previousState = previousStates.current[deviceId];
      if (previousState === null || nextState === null || previousState === nextState) continue;

      const room = rooms.find((item) => item.devices.some((device) => device.id === deviceId));
      const device = room?.devices.find((item) => item.id === deviceId);
      if (!room || !device) continue;

      setRecentChange(deviceId);
      window.clearTimeout(recentChangeTimeout.current);
      recentChangeTimeout.current = window.setTimeout(() => setRecentChange(null), 1700);

      const stateName = device.kind === "gate"
        ? nextState ? "abierto" : "cerrado"
        : nextState ? "encendido" : "apagado";
      setAnnouncement(`${room.name}: ${device.name}, ${stateName}.`);
    }

    previousStates.current = states;
  }, [states]);

  const toggleDevice = (deviceId: string) => {
    if (status !== "connected" || states[deviceId] === null) return;
    sendState(deviceId, !states[deviceId]);
  };

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? rooms[0];

  const selectRoom = (roomId: string) => {
    if (roomId === selectedRoom.id) return;
    setSelectedRoomId(roomId);
    window.clearTimeout(recentChangeTimeout.current);
    setRecentChange(null);
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-5 text-ink sm:px-7 sm:py-8 lg:px-12 lg:py-10">
      <div className="home-shell mx-auto max-w-[1120px]">
        <header className="home-header">
          <div className="home-brand">
            <span aria-hidden="true" className="home-mark"><Icon name="home" className="size-5" /></span>
            <div>
              <h1 className="text-[1.7rem] font-bold leading-tight tracking-[-0.04em] text-ink sm:text-3xl">Mi casa</h1>
              <p className="mt-1 text-sm text-ink-soft">Controla cada espacio de tu hogar.</p>
            </div>
          </div>
          <div className="home-header-actions">
            <div aria-live="polite" className="home-status" role="status">
              <span aria-hidden="true" className={`status-dot status-dot--${status}`} />
              <span>
                <strong>
                  {status === "connected" ? "Arduino conectado" :
                    status === "syncing" ? "Sincronizando Arduino" :
                      status === "connecting" ? "Conectando Arduino" :
                        status === "unsupported" ? "Web Serial no disponible" : "Arduino desconectado"}
                </strong>
                <small>
                  {status === "connected" ? "USB - estado sincronizado" :
                    status === "syncing" ? "Esperando estados del controlador" :
                      status === "connecting" ? "Selecciona el puerto USB" :
                        status === "unsupported" ? "Usa Chrome o Edge en HTTPS o localhost" : "Conecta el Arduino por USB"}
                </small>
              </span>
            </div>
            <button
              className="connect-button"
              disabled={status === "unsupported" || status === "connecting" || status === "syncing"}
              onClick={status === "connected" ? () => void disconnect() : () => void connect()}
              type="button"
            >
              {status === "connected" ? "Desconectar" : "Conectar Arduino"}
            </button>
            <button
              aria-label="Modo oscuro"
              aria-pressed={theme === "dark"}
              className="theme-toggle"
              onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
              type="button"
            >
              <Icon className="size-5" name={theme === "dark" ? "sun" : "moon"} />
            </button>
          </div>
        </header>

        {message && <p className="connection-message" role="alert">{message}</p>}

        <div className="house-layout">
          <aside className="room-navigation">
            <div className="section-heading">
              <h2 className="text-base font-bold text-ink">Espacios</h2>
              <span className="section-meta">{rooms.length} habitaciones</span>
            </div>
            <RoomSelector onSelect={selectRoom} rooms={rooms} selectedRoomId={selectedRoom.id} />
          </aside>
          <div className="room-content">
            <div className="room-register-heading section-heading">
              <div>
                <h2 className="text-lg font-bold text-ink" id={`room-${selectedRoom.id}`}>{selectedRoom.name}</h2>
              </div>
              <span className="section-meta">{selectedRoom.devices.length} {selectedRoom.devices.length === 1 ? "control" : "controles"}</span>
            </div>
            <div className="house-register" id="room-panel">
              <RoomSection
                key={selectedRoom.id}
                onToggle={toggleDevice}
                pendingDevices={pendingDevices}
                recentChange={recentChange}
                room={selectedRoom}
                states={states}
                controlsDisabled={status !== "connected"}
              />
            </div>
          </div>
        </div>
        <div className="room-voice"><VoicePanel /></div>
        <p aria-atomic="true" aria-live="polite" className="sr-only">{announcement}</p>
        <footer className="home-footer">
          <span>El estado refleja la última orden registrada por Arduino.</span>
          <span>{rooms.length} espacios · {Object.keys(states).length} controles</span>
        </footer>
      </div>
    </main>
  );
}
