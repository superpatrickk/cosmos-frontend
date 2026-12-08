export const formatScheduleTime = (time) => {
  if (!time) return "--";

  const [rawHour, rawMinute] = String(time).split(":");
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return String(time);

  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};

export const formatScheduleTimeRange = (startTime, endTime) =>
  `${formatScheduleTime(startTime)} - ${formatScheduleTime(endTime)}`;

export const formatProgramYearSection = (schedule) => {
  const program = String(schedule.course || schedule.program || schedule.courseCode || "").trim();
  const yearLevel = String(schedule.yearLevel || "").trim();
  const section = String(schedule.section || "").trim();
  const yearNumber = yearLevel.match(/\d+/)?.[0];
  const sectionNumber = section.match(/\d+/)?.[0];

  if (yearNumber && sectionNumber) {
    return [program, `${yearNumber}-${sectionNumber}`].filter(Boolean).join(" ");
  }

  return [
    program,
    yearNumber ? `${yearNumber} Year` : yearLevel,
    sectionNumber ? `Section ${sectionNumber}` : section,
  ].filter(Boolean).join(" ");
};
