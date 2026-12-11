// Bulk-load dealers or property listings from a CSV into Firestore.
//   node scripts/import.mjs dealers data/dealers.csv            (checks only, writes nothing)
//   node scripts/import.mjs dealers data/dealers.csv --commit   (writes to Firestore)
// Needs a service account key file: set GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json (never commit it).
// Running the same file again updates the same records instead of adding duplicates.
import fs from "node:fs";
import crypto from "node:crypto";
import admin from "firebase-admin";

const CATS = ["sand","cement","brick","tiles","iron","paint","sanitary","plumbing","wood","electrical","engineer","architect","interior"];
const AREAS = ["Hyderabad","Kushaiguda","Narsingi","Kokapet","Gachibowli","Manikonda","Wanaparthy"];
const [kind, file, ...flags] = process.argv.slice(2);
const commit = flags.includes("--commit");
if (!["dealers", "listings"].includes(kind) || !file) {
  console.error("Usage: node scripts/import.mjs dealers|listings file.csv [--commit]");
  process.exit(1);
}

function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(c => c.trim())) rows.push(row); row = []; }
    else cell += ch;
  }
  row.push(cell); if (row.some(c => c.trim())) rows.push(row);
  const head = rows.shift().map(h => h.trim().toLowerCase());
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}

const yes = v => /^(y|yes|true|1)$/i.test(v || "");
function dealer(r) {
  const err = [];
  const c = r.category.toLowerCase();
  if (!r.name || r.name.length > 80) err.push("name missing or over 80 characters");
  if (!CATS.includes(c)) err.push("category must be one of: " + CATS.join(", "));
  if (!AREAS.includes(r.area)) err.push("area must be one of: " + AREAS.join(", "));
  if (!/^\d{6}$/.test(r.pincode)) err.push("pincode must be 6 digits");
  const ph = (r.phone || "").replace(/[^\d+]/g, "");
  if (ph.replace(/\D/g, "").length < 10) err.push("phone needs at least 10 digits");
  const o = { n: r.name, c, a: r.area, pin: r.pincode, ph, v: yes(r.verified), owner: "import", ts: Date.now() };
  if (r.upi) { if (/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(r.upi)) o.upi = r.upi; else err.push("upi looks wrong"); }
  return { o, err, id: crypto.createHash("sha1").update([o.n, o.pin, o.ph].join("|").toLowerCase()).digest("hex").slice(0, 20) };
}
function listing(r) {
  const err = [];
  const m = (r.type || "").toLowerCase();
  const p = Number(r.price), s = Number(r.sqft);
  if (!r.title || r.title.length > 120) err.push("title missing or too long");
  if (!AREAS.includes(r.area)) err.push("area must be one of: " + AREAS.join(", "));
  if (!["buy", "rent"].includes(m)) err.push("type must be buy or rent");
  if (!(p > 0)) err.push("price must be a number above 0");
  if (!(s > 0)) err.push("sqft must be a number above 0");
  const o = { a: r.area, t: r.title, m, p, s, v: yes(r.verified), st: "", ph: [], owner: "import", ts: Date.now() };
  return { o, err, id: crypto.createHash("sha1").update([o.t, o.a, o.m, o.p, o.s].join("|").toLowerCase()).digest("hex").slice(0, 20) };
}

const rows = parseCsv(fs.readFileSync(file, "utf8"));
const out = rows.map(kind === "dealers" ? dealer : listing);
let bad = 0;
out.forEach((x, i) => { if (x.err.length) { bad++; console.error(`Row ${i + 2}: ${x.err.join("; ")}`); } });
console.log(`${rows.length} rows read, ${rows.length - bad} valid, ${bad} with problems.`);
if (bad) { console.error("Fix the rows above and run again. Nothing was written."); process.exit(1); }
if (!commit) { console.log("Check only. Add --commit to write to Firestore."); process.exit(0); }

admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
for (let i = 0; i < out.length; i += 400) {
  const batch = db.batch();
  out.slice(i, i + 400).forEach(x => batch.set(db.collection(kind).doc(x.id), x.o, { merge: true }));
  await batch.commit();
}
console.log(`Wrote ${out.length} ${kind}. Records marked verified = no show without the Verified badge until you verify them.`);
