// Sends today's WordAPP word as a push notification to every saved subscription.
// Usage: node scripts/send.js [test]
const fs = require("fs");
const webpush = require("web-push");
const PUBLIC = "BAy8h5DnJmmloNt-0Wj-h0RQ5QC-jUQGhXPTK5zqeQvNms-BDbGTir7uownkmbHoZVL3FxBByaP-LZbijzsPsT8";
const priv = process.env.VAPID_PRIVATE_KEY;
if (!priv) { console.error("Missing VAPID_PRIVATE_KEY secret"); process.exit(1); }
webpush.setVapidDetails("https://tonykurian.github.io/wordapp-reminders/", PUBLIC, priv);
const rows = JSON.parse(fs.readFileSync("words.json", "utf8"));
const EPOCH = Math.floor(Date.UTC(2026, 10, 29) / 86400000);
const day = Math.floor((Date.now() + 330 * 60000) / 86400000);
const [w, ipa, pos, def, ex, replaces] = rows[(((day - EPOCH) % rows.length) + rows.length) % rows.length];
const payload = JSON.stringify({
  title: `Word of the day · ${w}`,
  body: `/${ipa}/ · ${pos}\n${def}\nInstead of “${replaces}”, say ${w}.`,
  url: "./#today",
});
const subs = JSON.parse(fs.readFileSync("subscriptions.json", "utf8"));
(async () => {
  let ok = 0;
  for (const code of subs) {
    const sub = JSON.parse(Buffer.from(code, "base64").toString("utf8"));
    try { await webpush.sendNotification(sub, payload, { TTL: 6 * 3600, urgency: "high" }); ok++; }
    catch (e) { console.error("Send failed:", e.statusCode, e.body); }
  }
  console.log(`Sent "${w}" to ${ok} of ${subs.length} device(s)`);
  if (subs.length && !ok) process.exit(1);
})();
