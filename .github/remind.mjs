// Sends Orbit's daily reminder. Runs hourly from .github/workflows/remind.yml.
// Secret ORBIT_PUSH holds the code from Orbit's Me → Daily reminder: {"sub":{...},"time":"19:00","tz":"Europe/..."}
// (or an array of them, one per device). It sends when the device's local time is within an hour after "time".
import fs from "node:fs";

const mode = process.argv[2] || "check";
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const raw = (process.env.ORBIT_PUSH || "").trim();
if (!raw) { console.log("No ORBIT_PUSH secret yet: nothing to send."); out("due", "false"); process.exit(0); }

let list = JSON.parse(raw);
if (!Array.isArray(list)) list = [list];
const force = process.env.FORCE === "true";

function localMinutes(tz) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  return +parts.find(p => p.type === "hour").value * 60 + +parts.find(p => p.type === "minute").value;
}
const due = list.filter(c => {
  if (force) return true;
  const [h, m] = String(c.time || "19:00").split(":").map(Number);
  const since = (localMinutes(c.tz || "UTC") - (h * 60 + m) + 1440) % 1440;
  return since < 60;
});

if (mode === "check") { console.log(`${due.length} of ${list.length} device(s) due`); out("due", due.length ? "true" : "false"); process.exit(0); }

const webpush = (await import("web-push")).default;
webpush.setVapidDetails("https://github.com/" + (process.env.GITHUB_REPOSITORY || "orbit"), process.env.VAPID_PUBLIC.trim(), process.env.VAPID_PRIVATE.trim());
let failed = 0;
for (const c of due) {
  try {
    const r = await webpush.sendNotification(c.sub, JSON.stringify({ kind: "daily" }), { TTL: 4 * 3600, urgency: "normal" });
    console.log("Sent, status", r.statusCode);
  } catch (err) {
    failed++;
    console.error("Push failed, status", err.statusCode, err.statusCode === 410 || err.statusCode === 404 ? "(this device's code expired: turn reminders on again in Orbit and send the new code)" : "");
  }
}
process.exit(failed ? 1 : 0);
