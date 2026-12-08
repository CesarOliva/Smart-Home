export type DeviceKind = "light" | "fan" | "gate";

export type Device = {
  id: string;
  name: string;
  kind: DeviceKind;
  initialState: boolean;
};

export type RoomId = "vestibulo" | "sala" | "comedor" | "cocina" | "bano" | "garage";

export type Room = {
  id: RoomId;
  name: string;
  devices: Device[];
};

const off = false;

export const rooms: Room[] = [
  {
    id: "vestibulo",
    name: "Vestíbulo",
    devices: [{ id: "entry-light", name: "LED", kind: "light", initialState: off }],
  },
  {
    id: "sala",
    name: "Sala",
    devices: [
      { id: "living-light", name: "LED", kind: "light", initialState: off },
      { id: "fan", name: "Abanico", kind: "fan", initialState: off },
    ],
  },
  {
    id: "comedor",
    name: "Comedor",
    devices: [{ id: "dining-light", name: "LED", kind: "light", initialState: off }],
  },
  {
    id: "cocina",
    name: "Cocina",
    devices: [{ id: "kitchen-light", name: "LED", kind: "light", initialState: off }],
  },
  {
    id: "bano",
    name: "Baño",
    devices: [{ id: "bathroom-light", name: "LED", kind: "light", initialState: off }],
  },
  {
    id: "garage",
    name: "Garaje",
    devices: [
      { id: "garage-light", name: "LED", kind: "light", initialState: off },
      { id: "garage-gate", name: "Portón", kind: "gate", initialState: off },
    ],
  },
];

export const initialDeviceStates = Object.fromEntries(
  rooms.flatMap((room) => room.devices.map((device) => [device.id, device.initialState])),
) as Record<string, boolean>;
