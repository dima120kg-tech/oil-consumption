const $ = id => document.getElementById(id);
const ids = ["actualHours", "actualMinutes", "previousHours", "previousMinutes", "q1", "q2"];
const number = id => {
  const raw = String($(id).value).trim().replace(",", ".");
  return raw === "" ? NaN : Number(raw);
};
const fmt = (n, digits = 8) => Number.isFinite(n) ? n.toFixed(digits) : "—";

function recalc() {
  const ah = number("actualHours"), am = number("actualMinutes");
  const ph = number("previousHours"), pm = number("previousMinutes");
  const actual = ah + am / 60;
  const previous = ph + pm / 60;
  const dtah = actual - previous;

  $("actualFraction").textContent = fmt(am / 60, 8);
  $("previousFraction").textContent = fmt(pm / 60, 8);
  $("tan").textContent = fmt(actual, 2);
  $("tah").textContent = fmt(previous, 2);
  $("dtah").textContent = fmt(dtah, 2);

  [1, 2].forEach(i => {
    const q = number("q" + i);
    const rate = q / dtah;
    const valid = Number.isFinite(rate) && dtah > 0 && q >= 0;
    $("rate" + i).textContent = valid ? fmt(rate, 3) : "—";
    const good = valid && rate < 0.24;
    $("result" + i).className = "result " + (good ? "good" : "bad");
    $("status" + i).textContent = valid ? (good ? "✓ НОРМА" : "! ПРЕДЕЛ") : "ПРОВЕРЬ ВВОД";
  });

  const state = Object.fromEntries(ids.map(id => [id, $(id).value]));
  try { localStorage.setItem("oilCalcState", JSON.stringify(state)); } catch (_) {}
}

ids.forEach(id => $(id).addEventListener("input", recalc));
document.querySelectorAll("[data-step]").forEach(button => button.addEventListener("click", () => {
  const id = button.dataset.step;
  const field = $(id);
  const delta = Number(button.dataset.delta);
  const current = number(id);
  const next = (Number.isFinite(current) ? current : 0) + delta;
  field.value = id.startsWith("q") ? Math.max(0, Math.round(next * 10) / 10) : id.endsWith("Minutes") ? Math.min(59, Math.max(0, next)) : next;
  field.dispatchEvent(new Event("input", { bubbles: true }));
}));

try {
  const saved = localStorage.getItem("oilCalcState");
  if (saved) {
    const state = JSON.parse(saved);
    ids.forEach(id => { if (state[id] !== undefined) $(id).value = state[id]; });
  }
  localStorage.removeItem("oilCalcHistory");
} catch (_) {}
recalc();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
