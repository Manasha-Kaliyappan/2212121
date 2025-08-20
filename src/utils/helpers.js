
export function isValidURL(s) {
  try {
const u = new URL(s);
 return u.protocol === "http:" || u.protocol === "https:";
} catch (e) {    return false;
  }
}
export function isAlnumLower(s) {
return /^[a-z0-9]+$/.test(s);
}
export function genCode(len = 6) {
const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
let out = "";
for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random()*chars.length)];
return out;
}
export function now() {
return Date.now();
}
export function minutesToMs(m) {
return m * 60 * 1000;
}
export function fmt(ts) {
  return new Date(ts).toLocaleString();
}
export function coarseLocation() {
try {
return Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown";
  } catch {    return "unknown";
  }
}
