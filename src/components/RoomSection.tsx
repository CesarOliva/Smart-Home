import type { Device, Room } from "../data/rooms";
import { DeviceControl } from "./DeviceControl";
import { RoomIllustration } from "./RoomIllustration";

type RoomSectionProps = {
  room: Room;
  states: Record<string, boolean | null>;
  recentChange: string | null;
  pendingDevices: string[];
  controlsDisabled: boolean;
  onToggle: (deviceId: string) => void;
};

export function RoomSection({ room, states, recentChange, pendingDevices, controlsDisabled, onToggle }: RoomSectionProps) {
  const lightDevice = room.devices.find((device) => device.kind === "light");

  return (
    <section aria-labelledby={`room-${room.id}`} className="room-section">
      <div className="room-feature">
        <RoomIllustration
          fanRunning={room.devices.some((device) => device.kind === "fan" && states[device.id])}
          gateOpen={room.devices.some((device) => device.kind === "gate" && states[device.id])}
          lightOn={lightDevice ? Boolean(states[lightDevice.id]) : false}
          roomId={room.id}
        />
      </div>
      <div className="room-controls">
        <h3 className="room-controls-title">Dispositivos</h3>
        <div className="room-device-list">
          {room.devices.map((device: Device) => (
            <DeviceControl
              active={states[device.id]}
              device={device}
              disabled={controlsDisabled || pendingDevices.includes(device.id)}
              key={device.id}
              onToggle={onToggle}
              roomName={room.name}
              pending={pendingDevices.includes(device.id)}
              recentlyChanged={recentChange === device.id}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
