const chrono = require('chrono-node');

// Let's pretend it's 19:30 UTC (Apr 20), which is 01:00 AM IST (Apr 21).
const serverTime = new Date('2026-04-20T19:30:00Z'); 
// Client's offset (IST = +05:30 -> offset is -330)
const clientOffset = -330;

// Shift the server time to represent the client's local time AS IF IT WAS UTC.
// 19:30 UTC + 5.5 hours = 01:00 UTC on Apr 21
const clientLocalTimeAsUtc = new Date(serverTime.getTime() - (clientOffset * 60 * 1000));

console.log("Server Time:", serverTime.toISOString());
console.log("Client Local Time as UTC:", clientLocalTimeAsUtc.toISOString());

// Now parse "today at 5pm" using this shifted refDate
const parsed = chrono.parse("today at 5pm", clientLocalTimeAsUtc)[0];

const parsedStartTime = parsed.start.date();
console.log("Parsed Start (before shift):", parsedStartTime.toISOString()); // Should be 17:00 UTC on Apr 21

// Now the parsed time is intended to be the client's local time, but it's represented as UTC.
// We need to shift it back so the client correctly formats it.
// Shift back: 17:00 UTC - 5.5 hours = 11:30 UTC on Apr 21.
const finalTime = new Date(parsedStartTime.getTime() + (clientOffset * 60 * 1000));

console.log("Final Time (shifted back):", finalTime.toISOString());
// When the browser (IST) sees 11:30 UTC on Apr 21, it will print: "17:00 IST on Apr 21"! Exactly "today at 5pm"!
