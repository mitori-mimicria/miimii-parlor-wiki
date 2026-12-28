// 会員特典のダウンロード: 暗号化したファイルを、パスワードで開いて保存する（作る側は src/parlor/wiki_gift.mjs）
(function () {
  "use strict";
  var form = document.getElementById("gift");
  if (!form) return;
  var input = form.querySelector("input"), button = form.querySelector("button"), msg = document.getElementById("gift-msg");
  var t = form.dataset, busy = false;
  if (!window.crypto || !crypto.subtle || !window.fetch) { say(t.msgOld, true); button.disabled = true; return; }

  function say(s, bad) { msg.textContent = s; msg.className = bad ? "bad" : ""; }
  // 大文字と小文字・全角と半角・空白とハイフンの違いは同じに扱う
  function norm(s) { return s.normalize("NFKC").toUpperCase().replace(/[\s\-_‐-―ー]/g, ""); }

  async function unseal(buf, pw) {
    var head = new TextDecoder().decode(new Uint8Array(buf, 0, 6));
    if (head !== "MIPG1\n") throw new Error("format");
    var iter = new DataView(buf).getUint32(6), salt = new Uint8Array(buf, 10, 16), iv = new Uint8Array(buf, 26, 12);
    var k = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(pw)), "PBKDF2", false, ["deriveKey"]);
    var key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: iter }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try { return await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, new Uint8Array(buf, 38)); }
    catch (e) { return null; }
  }

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (busy) return;
    if (!norm(input.value)) { say(t.msgEmpty, true); input.focus(); return; }
    busy = true; button.disabled = true; say(t.msgBusy, false);
    try {
      var res = await fetch(t.file);
      if (!res.ok) throw new Error("http " + res.status);
      var plain = await unseal(await res.arrayBuffer(), input.value);
      if (!plain) { say(t.msgWrong, true); input.select(); return; }
      var a = document.createElement("a"), url = URL.createObjectURL(new Blob([plain], { type: "application/zip" }));
      a.href = url; a.download = t.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      say(t.msgDone, false);
    } catch (e) { say(t.msgFail, true); }
    finally { busy = false; button.disabled = false; }
  });
})();
