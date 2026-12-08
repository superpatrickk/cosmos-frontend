export const getScheduleRoomCode = (schedule, rooms = []) => {
  const identifier = schedule.roomId ?? schedule.room;
  const room = rooms.find((item) =>
    String(item.id) === String(identifier) || String(item.code) === String(identifier)
  );
  const roomName = schedule.roomName ?? schedule.room;
  const normalizedRoomName = String(roomName ?? "").trim().toLowerCase();
  const roomByName = rooms.find(
    (item) => String(item.name ?? "").trim().toLowerCase() === normalizedRoomName
  );

  return schedule.roomCode || room?.code || roomByName?.code || "";
};
