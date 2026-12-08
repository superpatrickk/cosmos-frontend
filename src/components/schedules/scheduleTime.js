export const MIN_SCHEDULE_TIME = "07:30";
export const MAX_SCHEDULE_TIME = "20:00";

export const isHalfHourTime = (time) =>
  /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(String(time ?? ""));

export const isAllowedScheduleTime = (time) =>
  isHalfHourTime(time) && time >= MIN_SCHEDULE_TIME && time <= MAX_SCHEDULE_TIME;
