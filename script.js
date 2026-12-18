"use strict";
const $ = (id) => document.getElementById(id);
const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?",
};
const AMBIGUOUS = /[0O1lI|`'"]/g;
const WORDS = ("amber anchor apple arrow atlas autumn bamboo banner basil beacon berry birch breeze bridge brook cabin cactus candle canyon cedar chai chalk charm cherry cipher citrus cliff clover cobalt comet copper coral cosmos creek cricket crystal cypress dahlia daisy dawn delta desert dew diamond dolphin domino dune dusk eagle ember emerald falcon fern festival fig fjord flame flint flora forest fossil foxglove frost galaxy garden garnet ginger glacier glade golden granite grape grove harbor harvest hazel heron hibiscus hill honey horizon hyacinth ice iris island ivory jade jasmine juniper karma kettle lagoon lake lantern lark laurel lava leaf lemon lilac lily linen lion lotus lunar mango maple marble marigold meadow melon mercury mesa meteor mint mirage mist monsoon moon moss mountain nectar neem night noble nutmeg oasis ocean olive onyx opal orchard orchid otter owl palace palm papaya pearl pebble pepper petal pine pistachio plum pollen pond poppy prairie quartz quill rain raven reed reef ridge river robin rocket rose rosemary ruby saffron sage sandal sapphire scarlet sea seed sequoia shadow shell shore sienna silk silver sky snow solar sparrow spice spring stone storm stream summer summit sun surf swan tamarind teak temple terra thistle thunder tide tiger timber topaz trail tulip tundra turmeric twilight umber valley vanilla velvet violet vista walnut waterfall wave wheat willow wind winter wren yellow zephyr zenith zinc").split(" ");

let mode = "password";
let separator = "-";
let current = "";
let masked = true;
let history = [];
try { history = JSON.parse(localStorage.getItem("taaladost-history") || "[]"); } catch (e) { history = []; }

function secureRandom(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
  return x % max;
}
const pick = (str) => str[secureRandom(str.length)];

function activeSets() {
  const sets = [];
  if ($("optUpper").checked) sets.push(SETS.upper);
  if ($("optLower").checked) sets.push(SETS.lower);
  if ($("optNumbers").checked) sets.push(SETS.numbers);
  if ($("optSymbols").checked) sets.push(SETS.symbols);
  if ($("optAmbiguous").checked) return sets.map((s) => s.replace(AMBIGUOUS, ""));
  return sets;
}

function makePassword() {
  const sets = activeSets();
  if (!sets.length) return null;
  const len = Number($("length").value);
  const pool = sets.join("");
  const chars = sets.map(pick); // guarantee one from each chosen set
  while (chars.length < len) chars.push(pick(pool));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandom(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return { value: chars.join("").slice(0, len), entropy: len * Math.log2(pool.length) };
}

function makePassphrase() {
  const n = Number($("wordCount").value);
  const words = [];
  for (let i = 0; i < n; i++) {
    let w = WORDS[secureRandom(WORDS.length)];
    if ($("optCap").checked) w = w[0].toUpperCase() + w.slice(1);
    words.push(w);
  }
  let value = words.join(separator);
  let entropy = n * Math.log2(WORDS.length);
  if ($("optNum").checked) { value += separator + secureRandom(100); entropy += Math.log2(100); }
  if ($("optSym").checked) { value += pick("!@#$%&*?"); entropy += 3; }
  return { value, entropy };
}

const generate = () => (mode === "password" ? makePassword() : makePassphrase());

function strengthInfo(bits) {
  if (bits < 35) return ["Kamzor 😬", "var(--bad)", 22];
  if (bits < 55) return ["Theek-thaak 🙂", "var(--ok)", 45];
  if (bits < 80) return ["Achha 👍", "var(--ok)", 65];
  if (bits < 110) return ["Mazboot 💪", "var(--good)", 85];
  return ["Vault-level 🔐", "var(--good)", 100];
}
function crackTime(bits) {
  // Estimate only: assumes 10 billion guesses/sec (fast offline attack).
  const seconds = Math.pow(2, bits - 1) / 1e10;
  const units = [[31557600 * 1e9, "arabon saal"], [31557600 * 1e6, "lakhon saal"], [31557600, "saal"], [86400, "din"], [3600, "ghante"], [60, "minute"], [1, "second"]];
  for (const [size, label] of units) {
    if (seconds >= size) {
      const v = seconds / size;
      return "≈ " + (v >= 100 ? Math.round(v).toLocaleString("en-IN") : v.toFixed(1)) + " " + label;
    }
  }
  return "ek pal se bhi kam";
}

function renderOutput(value) {
  $("output").innerHTML = value.split("").map((c) => {
    const esc = c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (/[0-9]/.test(c)) return '<span class="d">' + esc + "</span>";
    if (/[^A-Za-z0-9 ]/.test(c)) return '<span class="s">' + esc + "</span>";
    return esc;
  }).join("");
}

function scrambleTo(value) {
  const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789#$%&";
  let frame = 0;
  const total = 10;
  const tick = () => {
    frame++;
    const settled = Math.floor((frame / total) * value.length);
    renderOutput(value.slice(0, settled) + value.slice(settled).split("").map(() => pick(glyphs)).join(""));
    if (frame < total) setTimeout(tick, 34);
    else renderOutput(value);
  };
  tick();
}

function refresh(saveToHistory) {
  const result = generate();
  const warn = $("warn");
  if (!result) {
    warn.hidden = false;
    warn.textContent = "⚠️ Kam se kam ek character type chuno — warna taala banega kaise?";
    $("output").textContent = "—";
    current = "";
    return;
  }
  warn.hidden = true;
  current = result.value;
  scrambleTo(current);
  const [label, color, pct] = strengthInfo(result.entropy);
  $("strengthLabel").textContent = label;
  $("strengthLabel").style.color = color;
  $("entropyLabel").textContent = Math.round(result.entropy) + " bits entropy";
  $("meterFill").style.width = pct + "%";
  $("meterFill").style.background = color;
  $("meter").setAttribute("aria-valuenow", pct);
  $("crackLabel").textContent = "Brute-force estimate: " + crackTime(result.entropy) + " (10 arab guesses/sec maan ke — sirf andaaza hai).";
  if (saveToHistory) addHistory(current);
  renderBatch();
}

function renderBatch() {
  const list = $("batchList");
  list.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const r = generate();
    if (!r) break;
    const li = document.createElement("li");
    li.style.animationDelay = i * 0.07 + "s";
    const code = document.createElement("code");
    code.textContent = r.value;
    const btn = document.createElement("button");
    btn.className = "mini";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => copyText(r.value));
    li.append(code, btn);
    list.appendChild(li);
  }
  if (!list.children.length) list.innerHTML = '<li><code>Options chuno, phir options milenge.</code></li>';
}

function addHistory(value) {
  history = [value, ...history.filter((h) => h !== value)].slice(0, 8);
  try { localStorage.setItem("taaladost-history", JSON.stringify(history)); } catch (e) {}
  renderHistory();
}
function renderHistory() {
  const list = $("historyList");
  list.innerHTML = "";
  $("historyEmpty").style.display = history.length ? "none" : "block";
  history.forEach((h, i) => {
    const li = document.createElement("li");
    li.style.animationDelay = i * 0.05 + "s";
    const code = document.createElement("code");
    code.textContent = masked ? "•".repeat(Math.min(h.length, 24)) : h;
    const btn = document.createElement("button");
    btn.className = "mini";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => copyText(h));
    li.append(code, btn);
    list.appendChild(li);
  });
  $("maskBtn").textContent = masked ? "👁 Dikhao" : "🙈 Chhupao";
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copy ho gaya ✓ Jahan chahiye wahan paste karo.");
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast("Copy ho gaya ✓");
  }
}

function setMode(next) {
  mode = next;
  $("tab-password").classList.toggle("active", next === "password");
  $("tab-passphrase").classList.toggle("active", next === "passphrase");
  $("tab-password").setAttribute("aria-selected", next === "password");
  $("tab-passphrase").setAttribute("aria-selected", next === "passphrase");
  $("passwordControls").hidden = next !== "password";
  $("passphraseControls").hidden = next !== "passphrase";
  refresh(false);
}

$("tab-password").addEventListener("click", () => setMode("password"));
$("tab-passphrase").addEventListener("click", () => setMode("passphrase"));
$("regenBtn").addEventListener("click", () => refresh(true));
$("copyBtn").addEventListener("click", () => { if (current) copyText(current); });
$("batchBtn").addEventListener("click", renderBatch);
$("length").addEventListener("input", (e) => { $("lengthVal").textContent = e.target.value; refresh(false); });
$("wordCount").addEventListener("input", (e) => { $("wordCountVal").textContent = e.target.value; refresh(false); });
["optUpper", "optLower", "optNumbers", "optSymbols", "optAmbiguous", "optCap", "optNum", "optSym"]
  .forEach((id) => $(id).addEventListener("change", () => refresh(false)));
$("sepGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  separator = btn.dataset.sep;
  document.querySelectorAll("#sepGroup .chip").forEach((c) => c.classList.toggle("active", c === btn));
  refresh(false);
});
$("maskBtn").addEventListener("click", () => { masked = !masked; renderHistory(); });
$("clearBtn").addEventListener("click", () => {
  history = [];
  try { localStorage.removeItem("taaladost-history"); } catch (e) {}
  renderHistory();
  toast("History saaf ✓");
});
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) refresh(true);
});

refresh(true);
renderHistory();
