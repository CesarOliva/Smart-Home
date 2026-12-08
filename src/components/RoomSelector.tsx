import type { CSSProperties } from "react";
import type { Room } from "../data/rooms";

type RoomSelectorProps = {
  rooms: Room[];
  selectedRoomId: string;
  onSelect: (roomId: string) => void;
};

export function RoomSelector({ rooms, selectedRoomId, onSelect }: RoomSelectorProps) {
  const selectedIndex = rooms.findIndex((room) => room.id === selectedRoomId);
  const markerPosition = {
    "--room-count": rooms.length,
    "--selected-room": selectedIndex,
  } as CSSProperties;

  return (
    <nav aria-label="Habitaciones" className="room-selector">
      <div className="room-selector-options" style={markerPosition}>
        {rooms.map((room) => (
          <button
            aria-controls="room-panel"
            aria-pressed={room.id === selectedRoomId}
            className="room-selector-button"
            key={room.id}
            onClick={() => onSelect(room.id)}
            type="button"
          >
            {room.name}
          </button>
        ))}
        {selectedIndex >= 0 && <span aria-hidden="true" className="room-selector-marker" />}
      </div>
    </nav>
  );
}
