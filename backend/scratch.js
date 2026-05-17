const chrono = require('chrono-node');

const text = "study react from 5pm to 6pm tomorrow";

const refDate = new Date(); // pretend UTC
console.log("No options:", chrono.parse(text, refDate)[0].start.date().toISOString());

console.log("Timezone 330:", chrono.parse(text, refDate, { timezone: 330 })[0].start.date().toISOString());

console.log("Timezone -330:", chrono.parse(text, refDate, { timezone: -330 })[0].start.date().toISOString());
