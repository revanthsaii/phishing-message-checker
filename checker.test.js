const assert = require('node:assert/strict');
const analyze = require('./checker');
const cases = [
  ['Never share your OTP with anyone.', 'Low'],
  ['See you tomorrow at noon', 'Low'],
  ['Notes at https://school.example/notes', 'Low'],
  ['Open the attachment', 'Medium'],
  ['https://bit.ly/example', 'Medium'],
  ['https://192.0.2.1/login', 'Medium'],
  ['URGENT! Account locked. Visit https://bank.example', 'High'],
  ['Send me your verification code', 'High'],
  ['Please provide your pass\u200bword', 'High'],
  ['Claim your prize within 24 hours', 'High'],
  ['Please buy gift cards immediately', 'High']
];
for (const [message,level] of cases) assert.equal(analyze(message).level,level,message);
console.log(cases.length, 'checks passed');
