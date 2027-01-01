// 訪問者カウンター（トップだけ・2027-01-01）。1 台のブラウザにつき 1 日 1 回だけ数える。送るのは「1 つ足して」だけで、読めない時は何も出さない
(function () {
  var box = document.getElementById("visit");
  if (!box || !window.fetch) return;
  var KEY = "miimii-visit", URL_ = "https://wiki-counter.miichan-mimicria.workers.dev/";
  function show(n) {
    var t = String(n), i, num = document.getElementById("visit-n"), s;
    if (!/^\d+$/.test(t)) return;
    while (t.length < 6) t = "0" + t;
    num.textContent = "";
    for (i = 0; i < t.length; i++) { s = document.createElement("span"); s.textContent = t.charAt(i); num.appendChild(s); }
    if (n % 100 === 0 || (n > 99 && /^(\d)\1+$/.test(String(n))) || n === 1234 || n === 12345) {
      var k = document.getElementById("visit-k");
      k.textContent = k.getAttribute("data-hit");
      k.className = "visit-hit";
    }
    box.hidden = false;
  }
  var d = new Date(), day = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), old = null;
  try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (old && old.day === day && old.n > 0) { show(old.n); return; }
  fetch(URL_, { method: "POST", credentials: "omit" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !(j.n > 0)) return;
    show(j.n);
    try { localStorage.setItem(KEY, JSON.stringify({ day: day, n: j.n })); } catch (e) {}
  }).catch(function () {});
})();
