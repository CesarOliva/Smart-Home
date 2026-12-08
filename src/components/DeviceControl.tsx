import { Icon } from "./Icon";
import type { Device } from "../data/rooms";

type DeviceControlProps = {
  roomName: string;
  device: Device;
  active: boolean | null;
  disabled: boolean;
  pending: boolean;
  recentlyChanged: boolean;
  onToggle: (deviceId: string) => void;
};

export function DeviceControl({ roomName, device, active, disabled, pending, recentlyChanged, onToggle }: DeviceControlProps) {
  const isGate = device.kind === "gate";
  const lightJustTurnedOn = device.kind === "light" && active === true && recentlyChanged;
  const stateLabel = pending ? "Enviando..." : active === null ? "Sin sincronizar" : isGate ? (active ? "Abierto" : "Cerrado") : active ? "Encendido" : "Apagado";
  const gateActionLabel = active ? "Cerrar portón" : "Abrir portón";
  const iconName = device.kind === "gate" ? (active ? "doorOpen" : "door") : device.kind;

  return (
    <div className={`device-row ${recentlyChanged ? "device-row--changed" : ""}`}>
      <span className={`device-icon${active ? " device-icon--active" : ""}${lightJustTurnedOn ? " device-icon--light-on" : ""}`}>
        <Icon name={iconName} className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{device.name}</span>
        <span className="mt-0.5 block text-xs text-ink-soft" id={`device-state-${device.id}`}>{stateLabel}</span>
      </span>
      <button
        aria-busy={pending || undefined}
        aria-checked={isGate ? undefined : Boolean(active)}
        aria-describedby={`device-state-${device.id}`}
        aria-label={isGate ? `${roomName}: ${gateActionLabel}` : `${roomName}: ${device.name}`}
        className={isGate ? "gate-action" : `switch ${active ? "switch--on" : ""}`}
        disabled={disabled}
        onClick={() => onToggle(device.id)}
        role={isGate ? undefined : "switch"}
        type="button"
      >
        {isGate ? gateActionLabel : <span aria-hidden="true" className="switch-track"><span className="switch-thumb" /></span>}
      </button>
    </div>
  );
}
