const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Kolkata"); // Set IST

function hasConflict(existingEvent, proposedEvent, bufferMinutes = 15) {
  const buffer = bufferMinutes * 60 * 1000;
  const start1 = dayjs(existingEvent.startTime).valueOf();
  const end1 = dayjs(existingEvent.endTime).valueOf();
  const start2 = dayjs(proposedEvent.startTime).valueOf();
  const end2 = dayjs(proposedEvent.endTime).valueOf();

  return (
    start2 < end1 + buffer &&
    end2 > start1 - buffer &&
    existingEvent.participants.some((p) =>
      proposedEvent.participants.includes(p)
    )
  );
}

function suggestTimes(proposedEvent, existingEvents, bufferMinutes = 15) {
  const suggestions = [];
  const proposedStart = dayjs.tz(proposedEvent.startTime);
  const proposedEnd = dayjs.tz(proposedEvent.endTime);
  const duration = proposedEnd.diff(proposedStart, "minute");

  let currentStart = proposedStart.add(15, "minute");

  while (suggestions.length < 3) {
    const currentEnd = currentStart.add(duration, "minute");

    const tempEvent = {
      ...proposedEvent,
      startTime: currentStart.toISOString(),
      endTime: currentEnd.toISOString(),
    };

    const conflict = existingEvents.some((event) =>
      hasConflict(event, tempEvent, bufferMinutes)
    );

    if (!conflict && isWithinWorkingHours(currentStart, currentEnd)) {
      suggestions.push({
        startTime: currentStart.format("YYYY-MM-DD HH:mm:ss"),
        endTime: currentEnd.format("YYYY-MM-DD HH:mm:ss"),
      });
    }

    currentStart = currentStart.add(30, "minute");
  }

  return suggestions;
}

function isWithinWorkingHours(start, end) {
  const startHour = start.hour();
  const endHour = end.hour();
  return startHour >= 9 && endHour <= 17;
}

module.exports = { hasConflict, suggestTimes };
