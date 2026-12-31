/* TESTNA zamjena za public/shim.js: ista sučelja (claude.use db/user/downloads),
   ali baza je lažna i živi samo u ovom pregledniku. Ne dira pravu aplikaciju. */
(function () {
  var KEY = "dpsTestDb-v3", COLS = ["items","lead","log","plans","svclog","config","stock","stockcnt","spare","fin","need"];
  var data = null, subs = {};
  function load() {
    try { var s = localStorage.getItem(KEY); if (s) { data = JSON.parse(s); return; } } catch (e) {}
    data = window.DPS_SEED ? JSON.parse(JSON.stringify(window.DPS_SEED)) : seed();
    COLS.forEach(function (c) { data[c] = data[c] || {}; });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function today(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function seed() {
    var d = {}; COLS.forEach(function (c) { d[c] = {}; });
    function add(prefix, type, n, sizes, extra) {
      for (var i = 1; i <= n; i++) {
        var id = prefix + (i < 10 ? "0" + i : i), o = { type: type, status: "in", size: sizes ? sizes[(i - 1) % sizes.length] : "", dives: (i * 7) % 60, lastSvc: today(-30 * i) };
        if (extra) Object.assign(o, extra(i)); d.items[id] = o;
      }
    }
    add("RE", "RE", 6, null); add("KP", "BCD", 6, ["S","M","L","XL","M","L"]);
    add("ODI", "ODI", 12, ["S","M","M","L","L","L","XL","XL","M","L","S","XXL"]);
    add("CIZ", "CIZ", 10, ["38","39","40","41","42","43","43","44","45","46"]);
    add("MAS", "MAS", 8, null); add("PER", "PER", 8, ["S/M","M/L","L/XL"]);
    d.items.ODI03.rem = "poderana koljena"; d.items.RE02.rem = "bez zaštitnog čepa";
    d.plans.p1 = { trip: "Tečaj OWD (test)", people: [
      { name: "Ivo Horvat", v: { RE: "x", BCD: "L", ODI: "L", CIZ: "43", MAS: "x", PER: "L/XL" } },
      { name: "Ana Kovač", v: { RE: "x", BCD: "S", ODI: "S", CIZ: "38", MAS: "x", PER: "S/M" } },
      { name: "Marko Perić", v: { RE: "x", BCD: "M", ODI: "M", CIZ: "42", MAS: "x", PER: "M/L" } } ] };
    demo(d);
    return d;
  }
  /* izmišljene posudbe, povrati, blagajna i rezervni dijelovi, da se sve može odmah isprobati */
  function demo(d) {
    var DAY = 864e5, now = Date.now(), n = 0;
    function out(name, off, trip, kind, days, due, codes, price, more) {
      var b = now + off * DAY + (++n), o = Object.assign({ ts: b, batch: b, name: name, action: "izdano", codes: codes, lead: "", trip: trip, kind: kind, days: days, due: today(due), price: price, leadObj: null }, more || {});
      d.log["t" + n] = o; return o;
    }
    function active(o) { o.codes.forEach(function (c) { Object.assign(d.items[c], { status: "out", holder: o.name, since: o.ts, trip: o.trip, kind: o.kind, days: o.days, due: o.due, batch: o.batch }); }); }
    function back(o, off, more) { d.log["t" + (++n)] = Object.assign({ ts: now + off * DAY + n, name: o.name, action: "vraćeno", codes: o.codes, lead: "", trip: o.trip, kind: o.kind, days: o.days, batch: o.batch, dmg: [], zaroni: 2 }, more || {}); }
    active(out("Luka Marić", -5, "Vikend Krk (test)", "izlet", 2, -2, ["RE01", "KP03", "ODI05", "CIZ06", "MAS01", "PER03"], 25));
    active(out("Petra Novak", -1, "Čišćenje jezera (test)", "eko", 1, 2, ["ODI02", "CIZ03", "MAS02", "PER01"], 0));
    active(out("Nikola Babić", -1, "Vikend Krk (test)", "izlet", 2, 1, ["RE04", "KP04", "ODI07", "MAS03", "PER06"], 25, { paid: true, paidTs: now - DAY }));
    var a = out("Ivo Horvat", -40, "Izlet Vis (test)", "izlet", 2, -38, ["RE03", "KP04", "ODI06", "CIZ07"], 25, { paid: true, paidTs: now - 38 * DAY }); back(a, -38, { mess: ["nije isprano", "mokro / nije osušeno"], messNote: "odijelo puno pijeska" });
    a = out("Marko Perić", -33, "Izlet Vis (test)", "izlet", 1, -32, ["RE05", "MAS04"], 7); back(a, -32, { dmg: ["MAS04 – puknut remen (servis)"] });
    a = out("Ana Kovač", -20, "Tečaj OWD (test)", "tecaj", 2, -18, ["RE06", "KP01", "ODI01", "CIZ01"], 0); back(a, -18);
    Object.assign(d.items.MAS04, { status: "servis", note: "Šteta: puknut remen (Marko Perić, test)" });
    d.fin.start = { type: "start", amount: 180, date: today(-60), ts: now - 60 * DAY };
    d.fin.demo1 = { type: "expense", cat: "servis", amount: 46.5, date: today(-12), desc: "O-ringovi i silikon (test)", ts: now - 12 * DAY, att: 1 };
    d.fin.demo2 = { type: "income", amount: 50, date: today(-9), desc: "Uplata kluba (test)", ts: now - 9 * DAY };
    d.spare.s1 = { name: "Remen za masku", ok: 4, repair: 0, note: "" }; d.spare.s2 = { name: "Čep za 1. stupanj", ok: 1, repair: 1, note: "" };
  }
  /* primjer priloga: nacrtan "račun" s jasnom oznakom da je izmišljen */
  function demoImg() {
    var c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 600; c.height = 780;
    x.fillStyle = "#fffef8"; x.fillRect(0, 0, 600, 780); x.fillStyle = "#223"; x.font = "bold 40px sans-serif"; x.fillText("PRIMJER RAČUNA", 60, 100);
    x.font = "26px sans-serif"; x.fillStyle = "#a33"; x.fillText("izmišljeno, samo za test", 60, 145); x.fillStyle = "#223";
    [["O-ringovi, set", "28,50 €"], ["Silikonska mast", "18,00 €"]].forEach(function (r, i) { x.fillText(r[0], 60, 250 + i * 60); x.fillText(r[1], 420, 250 + i * 60); });
    x.fillRect(60, 360, 480, 3); x.font = "bold 32px sans-serif"; x.fillText("Ukupno", 60, 420); x.fillText("46,50 €", 405, 420);
    return c.toDataURL("image/jpeg", .85);
  }
  load();
  function snap(col, s) {
    var c = data[col] || {};
    if (s.id) { var v = c[s.id]; return { exists: v !== undefined, id: s.id, data: function () { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); } }; }
    return { docs: Object.keys(c).map(function (id) { var v = c[id]; return { id: id, data: function () { return JSON.parse(JSON.stringify(v)); } }; }) };
  }
  function fire(col) { (subs[col] || []).forEach(function (s) { try { s.cb(snap(col, s)); } catch (e) { console.error(e); } }); }
  function clean(o) { return JSON.parse(JSON.stringify(o == null ? {} : o)); }
  /* način inventure (kao na pravom serveru): dok traje, smije se pisati samo "stock" i "stockcnt" */
  var invOn = false; try { invOn = localStorage.getItem("dpsTestInv") === "1"; } catch (e) {}
  window.dpsInv = invOn;
  window.dpsMode = function (on) { invOn = !!on; window.dpsInv = invOn; try { localStorage.setItem("dpsTestInv", on ? "1" : "0"); } catch (e) {} document.dispatchEvent(new Event("dps-inv")); return Promise.resolve({ ok: true, inv: invOn }); };
  function write(col, op, id, d, merge, cond) {
    return Promise.resolve().then(function () {
      if (invOn && col !== "stock" && col !== "stockcnt") throw Object.assign(new Error("Inventura je u tijeku. Izdavanje, povrat i ostalo su privremeno zaključani."), { code: "inventura" });
      if (COLS.indexOf(col) < 0) throw Object.assign(new Error("col"), { code: "col" });
      data[col] = data[col] || {};
      if (op === "add") id = Date.now().toString(36) + Math.random().toString(16).slice(2, 10);
      if (op === "delete") delete data[col][id];
      else if (op === "update") { if (!data[col][id]) throw Object.assign(new Error("Dokument ne postoji."), { code: "Dokument ne postoji." }); if (cond && cond.ifStatus !== undefined && data[col][id].status !== cond.ifStatus) throw Object.assign(new Error("zauzeto"), { code: "zauzeto" }); Object.assign(data[col][id], clean(d)); }
      else if (op === "set" && merge) data[col][id] = Object.assign({}, data[col][id] || {}, clean(d));
      else data[col][id] = clean(d);
      save(); fire(col); return { id: id };
    });
  }
  function sub(col, id, cb, err) {
    var s = { cb: cb, err: err, id: id }; (subs[col] = subs[col] || []).push(s);
    setTimeout(function () { cb(snap(col, s)); }, 0);
    return function () { subs[col] = subs[col].filter(function (x) { return x !== s; }); };
  }
  function docRef(col, id) {
    return { set: function (d, o) { return write(col, "set", id, d, o && o.merge); }, update: function (d, cond) { return write(col, "update", id, d, false, cond); }, delete: function () { return write(col, "delete", id); }, onSnapshot: function (cb, err) { return sub(col, id, cb, err); } };
  }
  var db = {
    collection: function (col) { return { doc: function (id) { return docRef(col, id); }, add: function (d) { return write(col, "add", null, d); }, onSnapshot: function (cb, err) { return sub(col, null, cb, err); } }; },
    doc: function (p) { var a = p.split("/"); return docRef(a[0], a[1]); }
  };
  var dl = { save: async function (o) {
    try {
      if (window.claude && window.claude.use) {
        var real = await window.claude.use("downloads");
        if (real) return await real.save({ filename: o.filename, data: o.data });
      }
    } catch (e) { if (e && e.code === "declined") return; }
    var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = o.filename; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  } };
  window.dpsAtt = {
    get: function (id) { return Promise.resolve().then(function () { try { var o = JSON.parse(localStorage.getItem("dpsTestAtt") || "{}"); return o[id] || (id === "demo1" ? [demoImg()] : []); } catch (e) { return []; } }); },
    set: function (id, imgs) { return Promise.resolve().then(function () {
      if (invOn) throw Object.assign(new Error("Inventura je u tijeku."), { code: "inventura" });
      var o = {}; try { o = JSON.parse(localStorage.getItem("dpsTestAtt") || "{}"); } catch (e) {}
      if (imgs && imgs.length) o[id] = imgs; else delete o[id];
      try { localStorage.setItem("dpsTestAtt", JSON.stringify(o)); } catch (e) { throw Object.assign(new Error("Nema mjesta u pregledniku za testni prilog."), { code: "mjesto" }); }
      return { ok: true };
    }); }
  };
  var user = { isOwner: function () { return Promise.resolve(true); } };
  window.dpsApi = ({ use: function (n) { return Promise.resolve(n === "db" ? db : n === "user" ? user : n === "downloads" ? dl : null); } });

  /* oznaka TESTNA VERZIJA + resetiranje podataka */
  function banner() {
    var b = document.createElement("div");
    b.style.cssText = "position:relative;z-index:5;background:#b85c00;color:#fff;font:600 12px/1.4 system-ui;padding:5px 8px;text-align:center";
    b.innerHTML = 'TEST · izmišljeni podaci · <a href="#" id="dpsReset" style="color:#fff">vrati na početak</a> · <a href="#" id="dpsDep" style="color:#fff">pogled zamjenika</a>';
    document.body.prepend(b);
    document.getElementById("dpsDep").onclick = function (e) { e.preventDefault(); var c = document.getElementById("simple"); c.checked = !c.checked; c.onchange(); e.target.textContent = c.checked ? "pogled vlasnika" : "pogled zamjenika"; };
    document.getElementById("dpsReset").onclick = function (e) { e.preventDefault(); try { [KEY, "dpsTestAtt", "dpsTestInv", "dpsSimple"].forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {} location.reload(); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
  /* postavke ⚙️ (u pravoj shimi dodaje sigurnosnu kopiju) – ovdje nepotrebno */
})();
