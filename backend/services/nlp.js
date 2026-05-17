const chrono = require('chrono-node');

/**
 * Parse natural language text to extract task details and dates.
 *
 * Example:
 *   Input:  "Study Indian Geography tomorrow from 6pm to 8pm"
 *   Output: {
 *     text: "Study Indian Geography",
 *     startTime: Date(tomorrow 6pm),
 *     endTime: Date(tomorrow 8pm),
 *     isAllDay: false
 *   }
 *
 * @param {string} rawText - Natural language task description
 * @param {Date} [refDate] - Reference date (defaults to now)
 * @param {number} [timezoneOffset] - Client timezone offset in minutes
 * @returns {Object} Parsed task fields
 */
const parseNlpTask = (rawText, refDate = new Date(), timezoneOffset = null) => {
  let adjustedRefDate = refDate;
  let diffMs = 0;

  if (timezoneOffset !== null && !isNaN(timezoneOffset)) {
    const serverOffset = new Date().getTimezoneOffset();
    const totalOffsetDiff = timezoneOffset - serverOffset;
    diffMs = totalOffsetDiff * 60 * 1000;
    
    // Shift refDate forward (since offset is negative for earlier zones) to match client's wall clock strictly
    adjustedRefDate = new Date(refDate.getTime() - diffMs);
  }

  const results = chrono.parse(rawText, adjustedRefDate);

  let startTime = null;
  let endTime = null;
  let isAllDay = false;
  let cleanText = rawText;

  if (results.length > 0) {
    const parsed = results[0];

    // Extract start date
    if (parsed.start) {
      startTime = parsed.start.date();

      // Check if time was explicitly mentioned or just a date
      const hasTime =
        parsed.start.isCertain('hour') || parsed.start.isCertain('minute');
      isAllDay = !hasTime;
    }

    // Extract end date if present
    if (parsed.end) {
      endTime = parsed.end.date();
    }

    // Fix Timezone Drifts:
    // chrono-node evaluates dates in the server's local timezone (UTC in Docker).
    // shift the time backwards so that the browser correctly re-shifts it forwards on render.
    if (diffMs !== 0) {
      if (startTime) {
         startTime = new Date(startTime.getTime() + diffMs);
      }
      if (endTime) {
         endTime = new Date(endTime.getTime() + diffMs);
      }
    }

    // Remove the date/time phrase from the text to get a clean task title
    cleanText = rawText.slice(0, parsed.index).trim();
    const afterPhrase = rawText.slice(parsed.index + parsed.text.length).trim();

    if (afterPhrase) {
      cleanText = cleanText ? `${cleanText} ${afterPhrase}` : afterPhrase;
    }

    // If we stripped everything, fall back to original
    if (!cleanText.trim()) {
      cleanText = rawText;
    }
  }

  return {
    text: cleanText.trim(),
    startTime,
    endTime,
    dueDate: startTime, // Use start time as due date if no explicit due date
    isAllDay,
  };
};

module.exports = { parseNlpTask };
